// Orthographic relief for the same sphere D3 uses for picking and pin placement.
// The maps stay local to this app. Canvas and WebGL never receive story text.
const maps = ['earth', 'cities', 'clouds']
let images: Promise<HTMLImageElement[]> | undefined
function load() {
  return (images ??= Promise.all(
    maps.map(async (name) => {
      const image = new Image()
      image.src = '/sky/' + name + '.webp'
      await image.decode()
      return image
    }),
  ).catch((error) => {
    images = undefined
    throw error
  }))
}

const vertex = `attribute vec2 position;
varying vec2 screen;
void main() {
  screen = position * (235.0 / 213.0);
  gl_Position = vec4(position, 0., 1.);
}`
const fragment = `precision highp float;
varying vec2 screen;
uniform sampler2D landMap, nightMap, cloudMap;
uniform vec2 rotation;
void main() {
  float rr = dot(screen,screen);
  if(rr > 1.) {gl_FragColor = vec4(0.); return;}
  vec3 n = vec3(screen,sqrt(1. - rr));
  float c = cos(rotation.y), s = sin(rotation.y);
  vec2 uv = vec2(fract(.5 + (atan(n.x,n.z*c-n.y*s)+rotation.x)/6.2831853),
                 .5 - asin(clamp(n.y*c+n.z*s,-1.,1.))/3.14159265);
  vec3 albedo = texture2D(landMap,uv).rgb;
  float ocean = smoothstep(.035,.18,albedo.b-albedo.r);
  float cloud = pow(texture2D(cloudMap,uv).r,1.45);
  vec3 sun = normalize(vec3(-.83,.50,.53));
  float light = dot(n,sun);
  float day = smoothstep(-.24,.36,light);
  float glint = pow(max(dot(n,normalize(sun+vec3(0.,0.,1.))),0.),31.);
  vec3 ground = mix(pow(albedo,vec3(.83))*vec3(1.10,1.05,.90),
                    albedo*vec3(.2,.65,.97)+vec3(.005,.14,.24),ocean);
  vec3 base = ground*mix(vec3(.09,.15,.29),vec3(.82+.37*max(light,0.)),day);
  base += vec3(.008,.021,.054) + ocean*glint*vec3(.66,.56,.34);
  base += texture2D(nightMap,uv).r * (1.-day*.97) * vec3(2.5,1.44,.58);
  base = mix(base,vec3(.99,.99,1.)*(.11+.88*day),cloud*.76);
  float edge = 1.-n.z;
  base += pow(edge,3.)*mix(vec3(.06,.30,.72),vec3(.42,.74,1.),day);
  base += pow(edge,9.)*vec3(.65,.8,1.);
  gl_FragColor = vec4(base,1.-smoothstep(.995,1.,rr));
}`

type Draw = (lng: number, lat: number, dragging: boolean) => void
function webgl(surface: HTMLCanvasElement, textures: HTMLImageElement[]): Draw | undefined {
  const gl = surface.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    powerPreference: 'low-power',
  })
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(...textures.map((i) => i.width))) return
  const program = gl.createProgram()!
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const attr = gl.getAttribLocation(program, 'position')
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(attr)
  textures.forEach((tex, i) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.uniform1i(gl.getUniformLocation(program, ['landMap', 'nightMap', 'cloudMap'][i]), i)
  })
  if (gl.getError() !== gl.NO_ERROR) return
  const rotation = gl.getUniformLocation(program, 'rotation')
  return (lon, lat) => {
    gl.uniform2f(rotation, (lon * Math.PI) / 180, (lat * Math.PI) / 180)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

// Low-power fallback. Reduce sampling only during a drag or a fly-to animation.
function software(surface: HTMLCanvasElement, images: HTMLImageElement[]): Draw {
  const [land, lights, clouds] = images.map((image) => {
    const map = document.createElement('canvas')
    map.width = 2048
    map.height = 1024
    const ctx = map.getContext('2d')!
    ctx.drawImage(image, 0, 0, 2048, 1024)
    return ctx.getImageData(0, 0, 2048, 1024).data
  })
  const ctx = surface.getContext('2d')!
  return (lon, lat, moving) => {
    const size = moving ? 280 : 820
    if (surface.width !== size) surface.width = surface.height = size
    const pixels = ctx.createImageData(size, size),
      data = pixels.data
    const pitch = (lat * Math.PI) / 180,
      c = Math.cos(pitch),
      s = Math.sin(pitch),
      r = (size * 213) / 470
    for (let j = 0; j < size; j++) {
      const y = (size / 2 - j - 0.5) / r
      for (let i = 0; i < size; i++) {
        const x = (i + 0.5 - size / 2) / r,
          rr = x * x + y * y
        if (rr >= 1) continue
        const z = Math.sqrt(1 - rr)
        const u = (1024 + (lon * 2048) / 360 + (Math.atan2(x, z * c - y * s) * 1024) / Math.PI) & 2047
        const v = Math.min(1023, Math.max(0, Math.floor(512 - (Math.asin(y * c + z * s) * 1024) / Math.PI)))
        const a = (u + 2048 * v) * 4,
          k = (j * size + i) * 4
        const light = -0.75 * x + 0.45 * y + 0.48 * z,
          day = Math.min(1, Math.max(0, (light + 0.24) / 0.6))
        const bright = 0.12 + day * (0.71 + 0.34 * Math.max(0, light))
        const sea = land[a + 2] - land[a] > 26,
          cloud = clouds[a] / 398,
          fog = cloud * (34 + 209 * day)
        const glow = lights[a] * (1 - 0.97 * day),
          rim = (1 - z) ** 3,
          shine = sea ? 150 * Math.max(0, -0.44 * x + 0.26 * y + 0.86 * z) ** 30 : 0
        const shade = bright * (1 - cloud)
        data[k] = (sea ? 8 : land[a] * 1.19) * shade + fog + shine + glow * 2.4 + rim * 110
        data[k + 1] = (sea ? 96 : land[a + 1] * 1.16) * shade + fog + shine * 0.87 + glow * 1.48 + rim * 178
        data[k + 2] =
          (sea ? 186 : land[a + 2] * 1.03) * shade + fog + shine * 0.5 + glow * 0.6 + rim * 207 + 10
        data[k + 3] = 255 * Math.min(1, ((1 - rr) * size) / 5)
      }
    }
    ctx.putImageData(pixels, 0, 0)
  }
}

export async function earth(el: HTMLElement, refresh: () => void): Promise<Draw | undefined> {
  const textures = await load()
  if (!el.isConnected) return
  function layer() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 940
    canvas.setAttribute('aria-hidden', 'true')
    canvas.className = 'surface'
    return canvas
  }
  let canvas = layer()
  let draw: Draw | undefined
  try {
    draw = webgl(canvas, textures)
  } catch {
    /* use the software projection */
  }
  if (!draw) {
    canvas = layer()
    draw = software(canvas, textures)
  } else {
    canvas.addEventListener(
      'webglcontextlost',
      () => {
        if (!canvas.isConnected) return
        const fallback = layer()
        draw = software(fallback, textures)
        canvas.replaceWith(fallback)
        refresh()
      },
      { once: true },
    )
  }
  el.append(canvas)
  return (lon, lat, moving) => draw!(lon, lat, moving)
}
