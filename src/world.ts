import { earth } from './earth'
import { geoGraticule10, geoOrthographic, geoPath, geoDistance, geoContains } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import topology from 'world-atlas/countries-110m.json'
import { broad, type City } from '../shared/library'
import countryCodes from './countryCodes.json'
const numeric: Record<string, string> = countryCodes
const countries = feature(
  topology as any,
  topology.objects.countries as any,
) as unknown as GeoJSON.FeatureCollection
const boundaries = mesh(topology as any, topology.objects.countries as any, (a, b) => a !== b)
const graticule = geoGraticule10()
export function world(el: HTMLElement, pins: City[], select: (p: City) => void, initial?: City) {
  el.innerHTML =
    '<div class="rings" aria-hidden="true"></div><canvas tabindex="0" aria-label="World globe. Drag or use the arrow keys to spin. Tap a country to visit, or use the search field above." width="940" height="940"></canvas>'
  const canvas = el.querySelector('canvas')!,
    g = canvas.getContext('2d')!
  g.scale(2, 2)
  const projection = geoOrthographic().scale(213).translate([235, 235]).clipAngle(90).precision(0.4)
  const path = geoPath(projection, g),
    sphere = { type: 'Sphere' as const }
  let longitude = initial?.lng ?? 20,
    latitude = initial?.lat ?? 6,
    scroll = 0
  const buttons = pins.map((p) => {
    const b = document.createElement('button')
    b.className = 'point'
    b.type = 'button'
    b.setAttribute('aria-label', 'Visit ' + p.name)
    const name = document.createElement('span')
    name.textContent = p.name
    b.appendChild(name)
    b.onclick = () => select(p)
    el.appendChild(b)
    return b
  })
  let render: Awaited<ReturnType<typeof earth>>
  const paintMap = () => {
    g.clearRect(0, 0, 470, 470)
    const gradient = g.createRadialGradient(145, 92, 8, 235, 235, 221)
    gradient.addColorStop(0, '#99e0df')
    gradient.addColorStop(0.7, '#3bbab8')
    gradient.addColorStop(1, '#107c83')
    g.beginPath()
    path(sphere)
    g.fillStyle = gradient
    g.fill()
    g.beginPath()
    path(graticule)
    g.strokeStyle = '#effbfe55'
    g.lineWidth = 0.72
    g.stroke()
    g.save()
    g.translate(0, 3)
    g.beginPath()
    path(countries)
    g.fillStyle = '#0c746f77'
    g.fill()
    g.restore()
    const land = g.createLinearGradient(100, 10, 390, 460)
    land.addColorStop(0, '#ffefb7')
    land.addColorStop(0.39, '#d6df91')
    land.addColorStop(0.8, '#84c493')
    land.addColorStop(1, '#4da398')
    g.beginPath()
    path(countries)
    g.fillStyle = land
    g.fill()
    g.strokeStyle = '#faf5c785'
    g.lineWidth = 0.7
    g.beginPath()
    path(boundaries)
    g.stroke()
    const light = g.createRadialGradient(162, 125, 33, 235, 235, 214)
    light.addColorStop(0, '#fffef436')
    light.addColorStop(0.64, '#fffef400')
    light.addColorStop(0.9, '#003a4415')
    light.addColorStop(1, '#00303849')
    g.beginPath()
    path(sphere)
    g.fillStyle = light
    g.fill()
  }
  const paint = (moving = false) => {
    projection.rotate([-longitude, -latitude, 0])
    if (render) render(longitude, latitude, moving)
    else paintMap()
    const visible: { x: number; y: number; button: HTMLButtonElement; name: string }[] = []
    const width = el.clientWidth
    const scale = width / 470
    if (width === 0) return
    buttons.forEach((button, i) => {
      const p = pins[i]
      const ll: [number, number] = [p.lng, p.lat]
      const coords = projection(ll)!
      const x = coords[0] * scale,
        y = coords[1] * scale
      button.hidden =
        geoDistance([longitude, latitude], ll) > 1.535 ||
        visible.some((pt) => Math.hypot(pt.x - x, pt.y - y) < 26)
      if (button.hidden) return
      button.style.left = coords[0] / 4.7 + '%'
      button.style.top = coords[1] / 4.7 + '%'
      visible.push({ x, y, button, name: p.name })
    })
    // Reserve the touch targets before placing any labels on a narrow globe.
    const labels: { left: number; right: number; y: number }[] = []
    g.font = '800 15px "Nunito Variable",sans-serif'
    for (const pin of visible) {
      const { button, x, y, name } = pin
      const w = Math.min(145, g.measureText(name).width + 26)
      const preferLeft = x > width * 0.69
      let placed = false
      button.classList.toggle('left', preferLeft)
      for (const side of [preferLeft, !preferLeft]) {
        const left = side ? x - 16 - w : x + 16,
          right = left + w
        if (left < -8 || right > width + 8) continue
        if (visible.some((v) => v !== pin && v.x > left - 14 && v.x < right + 14 && Math.abs(v.y - y) < 29))
          continue
        if (labels.some((v) => v.left < right + 4 && v.right > left - 4 && Math.abs(v.y - y) < 35)) continue
        button.classList.toggle('left', side)
        labels.push({ left, right, y })
        placed = true
        break
      }
      button.classList.toggle('small', !placed)
    }
  }
  function turn(x: number, y: number, moving = false) {
    longitude = ((x + 540) % 360) - 180
    latitude = Math.max(-86, Math.min(86, y))
    paint(moving)
  }
  let down: { x: number; y: number; lon: number; lat: number } | null = null
  canvas.onpointerdown = (e) => {
    cancelAnimationFrame(scroll)
    canvas.setPointerCapture(e.pointerId)
    down = { x: e.clientX, y: e.clientY, lon: longitude, lat: latitude }
  }
  canvas.onpointermove = (e) => {
    if (down) {
      const k = 156 / el.clientWidth
      turn(down.lon - (e.clientX - down.x) * k, down.lat + (e.clientY - down.y) * k, true)
    }
  }
  canvas.onpointerup = (e) => {
    if (!down) return
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y)
    down = null
    paint()
    if (moved > 6) return
    const r = canvas.getBoundingClientRect()
    const x = ((e.clientX - r.left) * 470) / r.width,
      y = ((e.clientY - r.top) * 470) / r.height
    if (Math.hypot(x - 235, y - 235) > 213) return
    const position = projection.invert?.([x, y])
    if (!position || countries.type !== 'FeatureCollection') return
    const region = countries.features.find((c) => geoContains(c, position))
    if (!region) return
    const code = numeric[String(region.id).padStart(3, '0')]
    const area = code && broad('country-' + code)
    if (area) select(area)
  }
  canvas.onlostpointercapture = () => {
    if (down) paint()
    down = null
  }
  canvas.onkeydown = (e) => {
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      turn(
        longitude + (e.key === 'ArrowRight' ? 25 : e.key === 'ArrowLeft' ? -25 : 0),
        latitude + (e.key === 'ArrowUp' ? 18 : e.key === 'ArrowDown' ? -18 : 0),
      )
    }
  }
  paint()
  void earth(el, () => paint())
    .then((draw) => {
      if (!draw || !el.isConnected) return
      render = draw
      paint()
      g.clearRect(0, 0, 470, 470)
    })
    .catch(() => {
      el.querySelector('.surface')?.remove()
      render = undefined
      paint()
    })
  const observer = new ResizeObserver(() => {
    if (el.isConnected) paint()
    else observer.disconnect()
  })
  observer.observe(el)
  return (p: City) => {
    cancelAnimationFrame(scroll)
    const lon = longitude,
      lat = latitude,
      delta = ((p.lng - lon + 540) % 360) - 180,
      start = performance.now()
    function frame(now: number) {
      const t = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (now - start) / 580)
      const f = 1 - Math.pow(1 - t, 3)
      turn(lon + f * delta, lat + f * (p.lat - lat), t < 1)
      if (t < 1) scroll = requestAnimationFrame(frame)
    }
    frame(start)
  }
}
