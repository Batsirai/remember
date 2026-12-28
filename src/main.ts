import { observe } from './signals'
import '@fontsource-variable/nunito'
import '@fontsource-variable/fraunces'
import './style.css'
import { world } from './world'
import * as db from './data'
import {
  artNames,
  cities,
  order,
  cityCards,
  invitation,
  currentYear,
  firstYear,
  validYear,
  parents,
  broad,
  belongs,
  during,
  regionNames,
  matched,
  atlasLink,
  countryName,
  type City,
  type Card,
} from '../shared/library'
const one = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
const input = (q: string) => one<HTMLInputElement>(q)
const app = one('#app'),
  modal = one<HTMLDialogElement>('#modal')
const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const icon = (id: string) => {
  const paths: Record<string, string> = {
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7-7-7 7 7 7',
    close: 'M5 5l14 14M5 19 19 5',
    find: 'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
    book: 'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
    plus: 'M4 12h16M12 4v16',
    share: 'M8 8H4v12h16V8h-4M12 15V2m-4 4 4-4 4 4',
    earth: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2C5 9 6 16 12 22M12 2c7 7 6 14 0 20',
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
    save: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    heart: 'M12 21C-6 9 6-1 12 7c6-8 18 2 0 14Z',
    pin: 'M12 22C9 18 4 14 4 9a8 8 0 0 1 16 0c0 5-5 9-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  }
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[id] +
    '"/></svg>'
  )
}
const btn = (id: string, html: string, cls = 'primary') =>
  '<button type="button" id="' + id + '" class="' + cls + '">' + html + '</button>'
const on = (q: string, fn: () => void) => {
  const el = one(q)
  if (el) el.onclick = () => fn()
}
const art = (index: number, cls = '') =>
  '<div role="img" aria-label="' +
  artNames[index] +
  '" class="art ' +
  cls +
  ' ' +
  (index > 5 ? 'secondary-art' : '') +
  '" style="--x:' +
  (index % 3) * 50 +
  '%;--y:' +
  Math.floor((index % 6) / 3) * 100 +
  '%"></div>'
const rows = (target: string, click: (idx: number) => void) =>
  document.querySelectorAll<HTMLElement>(target).forEach((b, i) => (b.onclick = () => click(i)))
const flag = (c: City) =>
  esc(c.level === 'country' ? c.area : c.level === 'continent' ? 'Continent' : countryName(c.cc))
const named = (city: City) => esc(city.name)
const pill = (t: string) => '<span class="cap">' + t + '</span>'
let timer = 0
function say(s: string) {
  const e = one('#toast')
  e.textContent = s
  e.classList.add('visible')
  clearTimeout(timer)
  timer = window.setTimeout(() => e.classList.remove('visible'), 3800)
}
function popup(html: string) {
  modal.innerHTML = btn('close', icon('close'), 'round closer') + html
  one('#close').setAttribute('aria-label', 'Close')
  on('#close', () => modal.close())
  modal.setAttribute('aria-label', modal.querySelector('h2')?.textContent ?? 'Memory bank')
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close()
  }
})
let additional: City[] = [],
  composingFromHome = false,
  generation = 0
const route = (p?: City) => {
  const url = new URL('/', location.origin)
  if (p && !p.custom) url.searchParams.set('place', p.key)
  return url
}
function start(title: string, inner: string) {
  modal.close()
  generation++
  document.title = title + ' · Do You Remember?'
  app.innerHTML =
    '<header><div class="nav"><button id="brand"><img src="/mark.svg" alt="">Memory Bank</button><nav>' +
    btn('explore', icon('earth') + 'Explore', 'link') +
    btn('saved', icon('heart') + 'My memories', 'ghost') +
    '</nav></div></header><main>' +
    inner +
    '</main><footer><span>Made with ' +
    icon('heart') +
    ' by AlreadyLoved</span>' +
    btn('about', 'Privacy &amp; sources', 'link') +
    '</footer>'
  on('#brand', () => home())
  on('#explore', () => home())
  on('#saved', myMemories)
  on('#about', about)
  window.scrollTo({ top: 0, behavior: 'instant' })
}
function about() {
  popup(
    '<h2>What stays yours</h2><p>Saved memories are visible to anyone using this browser profile. Clearing its data removes your memories, pins and withdrawal receipts. For a shared device, delete personal entries after use.</p><p>Adults can separately offer a memory for review. Only approved entries are visible to others. Choose My memories to withdraw a submission from this browser. Private words and years stay out of invitations and book links.</p><p>City pins are approximate. No device location is needed. Country and continent labels are for browsing. They can’t describe every border or identity.</p><hr><p class="mini">City centres from <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a> via cities.json, rounded and indexed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Regions from countries-list. Map from Natural Earth via World Atlas. Illustrations and example scenes are imagined. Founder memories are paraphrased with permission.</p><small>' +
      statusLine() +
      '</small>',
  )
}
function statusLine() {
  return db.mode === 'connected'
    ? 'Public contributions need review.'
    : db.mode === 'local'
      ? 'Local demo. The review queue resets when the server stops.'
      : 'Preview. You can save memories in this browser. Community submissions are off.'
}
function go(p: City, add = false) {
  if (!p.level) {
    try {
      db.pin(p)
    } catch {
      say('This browser couldn’t save a pin.')
    }
  }
  const destination = route(p)
  if (p.custom || location.pathname + location.search !== destination.pathname + destination.search)
    history.pushState(p.custom ? { custom: p.key } : null, '', destination)
  visit(p)
  if (add) write(p)
}
function searchBox() {
  return (
    '<div class="find">' +
    icon('find') +
    '<input id="find" placeholder="City, country or continent" aria-label="Where did you grow up?" aria-expanded="false" aria-controls="hits" autocomplete="off" maxlength="65">' +
    btn('goFind', icon('arrow'), 'round') +
    '<div id="hits" hidden></div></div>'
  )
}
const desc = (p: City) =>
  p.level
    ? p.level === 'country'
      ? 'Country or territory · ' + p.area
      : 'Continent'
    : [p.area !== p.name ? p.area : '', countryName(p.cc)].filter(Boolean).join(', ')
const result = (p: City) =>
  '<button class="pick">' +
  icon(p.level ? 'earth' : 'pin') +
  '<span><b>' +
  named(p) +
  '</b><small>' +
  esc(desc(p)) +
  '</small></span>' +
  icon('arrow') +
  '</button>'
function setupSearch() {
  const field = input('#find'),
    hits = one('#hits')
  let version = 0
  const hide = () => {
    version++
    hits.hidden = true
    field.setAttribute('aria-expanded', 'false')
  }
  const run = async () => {
    const str = field.value.trim(),
      n = ++version
    field.setAttribute('aria-expanded', 'true')
    hits.hidden = false
    hits.innerHTML = '<div class="note">Looking for that place…</div>'
    try {
      const found = str ? await db.search(str) : Object.keys(regionNames).map((k) => broad('continent-' + k)!)
      if (n !== version) return
      hits.innerHTML =
        found.map(result).join('') +
        (str ? btn('newPlace', icon('plus') + 'Add a place I can’t find', 'pick') : '')
      rows('#hits button.pick:not(#newPlace)', (i) => go(found[i], composingFromHome))
      on('#newPlace', () => {
        hide()
        custom(str)
      })
    } catch {
      hits.innerHTML = '<p class="note">Couldn’t open the directory. Try again.</p>'
    }
  }
  field.oninput = run
  field.onkeydown = async (e) => {
    if (e.key === 'Escape') {
      hide()
      return
    }
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (hits.hidden || !hits.querySelector('button')) await run()
      const hit = hits.querySelector('button')
      if (e.key === 'Enter' && field.value.trim()) hit?.click()
      else hit?.focus()
    }
  }
  one('.find').addEventListener('focusout', (e) => {
    if ((e as FocusEvent).relatedTarget && !one('.find')?.contains((e as FocusEvent).relatedTarget as Node))
      hide()
  })
  one('#goFind').setAttribute('aria-label', 'Find a place')
  on('#goFind', async () => {
    field.focus()
    await run()
    if (field.value.trim()) hits.querySelector('button')?.click()
  })
  const stop = generation
  document.onpointerdown = (e) => {
    if (stop === generation && !one('.find')?.contains(e.target as Node)) hide()
  }
  on('#newMemory', () => {
    composingFromHome = true
    field.focus()
    field.scrollIntoView({ block: 'center' })
    void run()
    one('#locate').textContent = 'Where did this happen?'
  })
}
function custom(value = '') {
  popup(
    '<h2>Add a place</h2><p>Use a town or village name. Choose a nearby city to position its pin approximately. This label stays on this device.</p><label>Place name<input id="custom" maxlength="45" value="' +
      esc(value) +
      '"></label><label>Nearby city or town<input id="near" placeholder="Start typing…" autocomplete="off"></label><div id="nearList"></div>',
  )
  let rev = 0
  input('#near').oninput = async () => {
    const q = input('#near').value.trim(),
      v = ++rev
    const res = await db.search(q, true).catch(() => [])
    if (v !== rev || !one('#nearList')) return
    one('#nearList').innerHTML =
      res.slice(0, 5).map(result).join('') || '<small>Try another nearby place.</small>'
    rows('#nearList button', (i) => {
      const name = input('#custom').value.trim()
      if (!name) return input('#custom').focus()
      const c = {
        ...res[i],
        key: 'mine-' + crypto.randomUUID(),
        name,
        custom: true,
        area: 'Near ' + res[i].name,
      }
      go(c, true)
    })
  }
}
function home(push = true) {
  if (push && (location.search || history.state?.custom)) history.pushState(null, '', route())
  composingFromHome = false
  const places = [...order.map((k) => cities[k]), ...db.pins(), ...additional].filter(
    (c, i, a) => !c.level && a.findIndex((p) => p.key === c.key) === i,
  )
  const tiles = places.slice(0, 5)
  start(
    'Where did you grow up?',
    '<section class="hero"><div class="intro">' +
      pill('Childhood memories from around the world') +
      '<h1>Do you<br><em>remember?</em></h1><p id="locate">Where did you grow up?</p>' +
      searchBox() +
      '<div class="shortcuts"><span>Try</span><button>Harare</button><button>Nigeria</button><button>Asia</button></div></div><div class="planet"><div class="globe" id="world"></div><div class="hint">' +
      icon('earth') +
      ' Drag to spin · Tap a country or city</div></div></section>' +
      '<section class="citylist"><div class="row"><h2>What takes you back?</h2>' +
      btn('newMemory', icon('plus') + ' Add a memory', 'link') +
      '</div><div class="tiles">' +
      tiles
        .map(
          (p, i) =>
            '<button class="tile">' +
            art(i) +
            '<span><strong>' +
            named(p) +
            '</strong><small>' +
            [
              'Bikes to Dairy Queen',
              'The school gate',
              'Paper boats in the rain',
              'One last game',
              'The sledding hill',
            ][i] +
            '</small></span></button>',
        )
        .join('') +
      '</div></section>' +
      '<section class="shelfList"><h3>More places to visit</h3><div class="chips">' +
      places
        .slice(5)
        .map((p) => '<button class="chip">' + named(p) + '</button>')
        .join('') +
      '</div></section>' +
      '<section class="shelfList"><h3>Browse by continent</h3><div class="chips regions">' +
      Object.values(regionNames)
        .map((n) => '<button class="chip">' + n + '</button>')
        .join('') +
      '</div></section>',
  )
  setupSearch()
  const fly = world(one('#world'), places, (p) => go(p))
  rows('.shortcuts button', (i) => go([cities.harare, broad('country-ng')!, broad('continent-as')!][i]))
  rows('.tiles button', (i) => go(tiles[i]))
  rows('.shelfList .chips:not(.regions) button', (i) => go(places[i + 5]))
  rows('.regions button', (i) => go(broad('continent-' + Object.keys(regionNames)[i])!))
  document.querySelectorAll<HTMLElement>('.tile').forEach((el, i) => (el.onmouseenter = () => fly(places[i])))
  if (db.mode !== 'offline') {
    const t = generation
    void db
      .otherCities()
      .then((xs) => {
        if (
          t === generation &&
          JSON.stringify(xs) !== JSON.stringify(additional) &&
          !input('#find').value &&
          one('#hits').hidden &&
          !modal.open &&
          document.activeElement === document.body &&
          scrollY < 20
        ) {
          additional = xs
          home(false)
        }
      })
      .catch(() => {})
  }
}
function bridge(p: City) {
  return (
    '<aside class="bridge">' +
    art(11) +
    '<div><small>Every child deserves to know where they come from.</small><a class="book" rel="noreferrer" target="_blank" href="' +
    esc(atlasLink(p)) +
    '">Create a full book for free featuring your child ' +
    icon('arrow') +
    '</a><small>Opens AlreadyLoved. ' +
    (matched(p) ? 'In ' + named(p) + ', ' : 'Choose a place, then ') +
    'open Menu → Free bedtime book. Your words stay here.</small></div></aside>'
  )
}
function listenLinks() {
  document
    .querySelectorAll<HTMLAnchorElement>('.book')
    .forEach((a) => (a.onclick = () => observe('book_link_opened')))
}
function titleFor(p: City) {
  return p.level === 'continent'
    ? 'Continent'
    : p.level === 'country'
      ? flag(p)
      : flag(p) + (p.custom ? ' · approximate pin' : '')
}
type Item = { p: City; source: string; text: string; year?: number; local?: db.Memory; topic?: Card }
function foundMemories(p: City): Item[] {
  const items: Item[] = []
  for (const key of order) {
    const c = cities[key]
    if (!belongs(c, p.key)) continue
    for (const t of cityCards(key))
      if (t.context) items.push({ p: c, source: t.source, text: t.context, year: t.year, topic: t })
  }
  return items
}
function visit(p: City, initial = 'all', highlight?: string) {
  const lineage = parents(p)
    .slice(0, -1)
    .map((k) => broad(k)!)
  const specific = !p.level
  const card = cityCards(p.key)[0]
  const chips = [
    ...new Map(
      [...order.map((k) => cities[k]), ...db.pins(), ...additional, ...db.memories().map((e) => e.place)]
        .filter((c) => belongs(c, p.key) && p.key !== c.key)
        .map((c) => (c.level === 'continent' ? c : p.level === 'continent' ? broad(parents(c)[1])! : c))
        .map((c) => [c.key, c]),
    ).values(),
  ]
  const years = []
  for (let i = Math.floor(currentYear() / 10) * 10; i >= firstYear; i -= 10) years.push(i + 's')
  const choices = ['all', 'exact', 'undated', ...years]
  const labels = ['All years', 'Exact year', 'No year', ...years]
  start(
    p.name,
    '<div class="bar"><div class="trail">' +
      btn('return', icon('back') + 'World', 'link') +
      lineage.map((c) => '<span>›</span><button class="parent link">' + named(c) + '</button>').join('') +
      '</div>' +
      (specific && !cities[p.key] && db.pins().some((x) => x.key === p.key)
        ? btn('unpin', 'Unpin', 'link')
        : '') +
      '</div>' +
      '<section class="cityhero ' +
      (p.level ? 'broad' : '') +
      '">' +
      art(specific ? card.art : 5) +
      '<div>' +
      pill(titleFor(p)) +
      '<h1>' +
      named(p) +
      '</h1><p>What do you remember?</p></div></section>' +
      '<div class="toolbar">' +
      btn('add', icon('plus') + ' Add a memory') +
      btn('askFriend', icon('share') + ' Ask a friend', 'ghost') +
      '</div>' +
      (chips.length
        ? '<div class="chips children">' +
          chips.map((c) => '<button class="chip">' + named(c) + ' ' + icon('arrow') + '</button>').join('') +
          '</div>'
        : '') +
      '<section class="stream"><div class="row streamTitle"><h2>Memories</h2><div class="filter"><select aria-label="Filter by year" id="when">' +
      choices.map((v, i) => '<option value="' + v + '">' + labels[i] + '</option>').join('') +
      '</select><input inputmode="numeric" maxlength="4" placeholder="1995" aria-label="Exact year" id="exact" hidden></div></div>' +
      '<div id="feed" aria-live="polite"></div><small id="network"></small></section>' +
      '<div id="ideas"><h3>Need a little reminder?</h3><div class="prompts">' +
      cityCards(p.key)
        .filter((t) => !t.context || p.key === 'harare')
        .slice(0, 3)
        .map(
          (t) =>
            '<button class="idea">' +
            art(t.art) +
            '<span>' +
            esc(t.ask) +
            '</span>' +
            icon('arrow') +
            '</button>',
        )
        .join('') +
      '</div></div>' +
      bridge(p),
  )
  observe('place_opened')
  listenLinks()
  on('#return', () => home())
  on('#unpin', () => {
    db.removePin(p.key)
    home()
  })
  rows('.parent', (i) => go(lineage[i]))
  rows('.children button', (i) => go(chips[i]))
  on('#add', () => write(p))
  on('#askFriend', () => pass(p))
  const prompts = cityCards(p.key).filter((t) => !t.context || p.key === 'harare')
  rows('.idea', (i) => promptCard(p, prompts[i]))
  const stamp = generation
  const when = one<HTMLSelectElement>('#when'),
    exact = input('#exact')
  let revision = 0
  const show = (items: Item[], filter: string, waiting: boolean) => {
    one('#feed').innerHTML = items.length
      ? items
          .map(
            (it) =>
              '<article class="entry ' +
              (it.local ? 'mine' : it.topic ? 'example' : 'published') +
              '">' +
              (it.topic ? art(it.topic.art) : '') +
              '<div><div class="meta">' +
              pill(esc(it.source)) +
              (it.year ? '<span class="stamp">' + it.year + '</span>' : '') +
              '</div>' +
              (it.topic ? '<h3>' + esc(it.topic.title) + '</h3>' : '') +
              '<p dir="auto">' +
              esc(it.text) +
              '</p><div class="row end"><button class="place link">' +
              icon('pin') +
              named(it.p) +
              '</button>' +
              '<button class="respond link">' +
              (it.local ? 'Edit' : it.topic ? 'I remember…' : 'Add yours') +
              ' ' +
              icon('arrow') +
              '</button></div></div></article>',
          )
          .join('')
      : waiting
        ? '<small>Looking through the memory bank…</small>'
        : '<div class="empty"><h3>' +
          (filter === 'all' ? 'What do you still remember?' : 'No memories for this time yet.') +
          '</h3><p>' +
          (filter === 'all'
            ? 'Start with a sound, a smell or a game you played.'
            : 'Try all years or add one of your own.') +
          '</p>' +
          btn('first', icon('plus') + ' Add a memory', 'link') +
          (filter !== 'all' ? btn('reset', 'All years', 'link') : '') +
          '</div>'
    rows('#feed .place', (i) => go(items[i].p))
    rows('#feed .respond', (i) => {
      const it = items[i]
      it.topic ? promptCard(it.p, it.topic) : write(it.p, it.local)
    })
    on('#first', () => write(p))
    on('#reset', () => {
      when.value = 'all'
      void refresh()
    })
  }
  async function refresh() {
    const rev = ++revision
    exact.hidden = when.value !== 'exact'
    const filter = exact.hidden ? when.value : exact.value.trim()
    one('#network').textContent = ''
    if (!exact.hidden && (!/^\d{4}$/.test(filter) || !validYear(Number(filter)))) {
      one('#feed').innerHTML =
        '<p class="note">Enter a year from ' + firstYear + ' to ' + currentYear() + '.</p>'
      return
    }
    const own = db
      .memories()
      .filter((m) => belongs(m.place, p.key))
      .map(
        (local) =>
          ({ p: local.place, source: 'On this device', text: local.memory, year: local.year, local }) as Item,
      )
    const seeds = foundMemories(p)
    const select = (all: Item[]) =>
      all
        .filter((it) => during(it.year, filter))
        .sort(
          (a, b) =>
            Number(b.local?.id === highlight && !!highlight) -
              Number(a.local?.id === highlight && !!highlight) ||
            Number(!!b.local) - Number(!!a.local) ||
            Number(a.source === 'Imagined scene') - Number(b.source === 'Imagined scene') ||
            (b.year ?? 0) - (a.year ?? 0),
        )
    const items = select([...own, ...seeds])
    const remote = !p.custom && db.mode !== 'offline'
    show(items, filter, remote)
    if (!remote) return
    try {
      const rows = await db.shelf(p, filter)
      if (stamp !== generation || rev !== revision) return
      const extra: Item[] = rows.map((row) => ({
        p: row.place,
        source: 'Community memory',
        text: row.memory,
        year: row.year,
      }))
      if (extra.length || !items.length) show(select([...own, ...extra, ...seeds]), filter, false)
      if (rows.length === 60)
        one('#network').textContent = 'Showing 60 community memories. Pick a year to narrow the collection.'
    } catch {
      if (stamp === generation && rev === revision) {
        show(items, filter, false)
        one('#network').textContent = 'Community memories are unavailable. You can still save yours here.'
      }
    }
  }
  when.value = initial
  when.onchange = () => {
    observe('filter_used')
    void refresh()
    if (!exact.hidden) exact.focus()
  }
  exact.oninput = () => void refresh()
  void refresh()
}
function promptCard(p: City, t: Card) {
  observe('prompt_opened')
  popup(
    '<div class="visual">' +
      art(t.art) +
      '<div>' +
      pill(named(p)) +
      '<h3>' +
      esc(t.title) +
      '</h3></div></div><h2>' +
      esc(t.ask) +
      '</h2>' +
      btn('remember', icon('plus') + ' Add my memory', 'primary wide') +
      btn('invite', icon('share') + ' Ask someone who was there', 'ghost wide') +
      '<div id="spark"></div>',
  )
  on('#remember', () => write(p, undefined, false, t))
  on('#invite', () => pass(p, t))
  const node = one('#spark')
  if (db.mode !== 'offline' && !p.custom) {
    void db
      .activity(p, t)
      .then((x) => {
        if (node.isConnected)
          node.innerHTML =
            '<div class="note"><b>Ask a child</b><br>' +
            esc(x.guess) +
            '<br><br>' +
            esc(x.activity) +
            ' ' +
            esc(x.follow) +
            '</div>'
      })
      .catch(() => {})
  }
}
function write(p: City, existing?: db.Memory, offer = false, topic?: Card) {
  const review = offer || (!existing && !p.custom && db.mode !== 'offline')
  const hold = offer ? 'Offer a memory' : existing ? 'Edit memory' : 'What do you remember?'
  popup(
    pill(icon('pin') + ' ' + named(p) + (p.level ? '' : ' · ' + flag(p))) +
      '<h2>' +
      hold +
      '</h2>' +
      '<form id="compose" autocomplete="off">' +
      (offer
        ? '<p>Write a separate public version for ' +
          named(p) +
          '. Your saved memory stays on this device.</p>'
        : '') +
      '<textarea aria-label="What do you remember?" id="memory" rows="4" maxlength="420" placeholder="I can still hear…" required dir="auto">' +
      esc(existing?.memory ?? '') +
      '</textarea>' +
      '<label class="year">When was this? <small>Optional</small><input id="year" inputmode="numeric" maxlength="4" placeholder="e.g. 1992" value="' +
      (existing?.year ?? '') +
      '"></label>' +
      '<p class="mini">Leave it blank if you’re unsure.</p>' +
      (review && !offer
        ? '<fieldset><legend>Who can see it?</legend><label class="choice"><input type="radio" name="audience" value="local" checked> Only this browser</label><label class="choice"><input type="radio" name="audience" id="public" value="review"> Offer to the public memory bank</label></fieldset>'
        : '') +
      (review
        ? '<section id="terms" hidden><small>People can see the place, year and words after review. Leave out names, addresses and contact details.</small><label class="check"><input type="checkbox" id="ok">I’m an adult. These are my words and I agree to public display and use as inspiration for families.</label></section>'
        : '') +
      '<p id="warn" role="alert"></p><button class="primary wide" id="commit">Save memory</button><small id="storage"></small></form>' +
      (existing && !p.custom && db.mode !== 'offline'
        ? btn('offer', 'Offer a separate public version', 'ghost wide')
        : '') +
      (existing ? btn('remove', 'Delete this memory', 'link') : ''),
  )
  const field = one<HTMLTextAreaElement>('#memory'),
    year = input('#year'),
    form = one<HTMLFormElement>('#compose'),
    submit = one<HTMLButtonElement>('#commit')
  let sending = false
  const isPublic = () => offer || !!input('#public')?.checked
  const update = () => {
    const pub = isPublic()
    if (review) {
      one('#terms').hidden = !pub
      input('#ok').required = pub
    }
    submit.textContent = pub ? 'Send for review' : existing ? 'Save changes' : 'Save memory'
    one('#storage').textContent = pub
      ? statusLine()
      : 'Saved in this browser. Anyone using this profile can read it.'
    one('#warn').textContent = ''
  }
  update()
  form.onchange = update
  form.oninput = () => {
    one('#warn').textContent = ''
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    const memory = field.value.trim()
    const val = year.value.trim()
    const yr = val ? Number(val) : undefined
    if (!memory) {
      one('#warn').textContent = 'Write a few words to remember.'
      return field.focus()
    }
    if (val && (!/^\d{4}$/.test(val) || !validYear(Number(val)))) {
      one('#warn').textContent =
        'Enter a year from ' + firstYear + ' to ' + currentYear() + ', or leave it blank.'
      return year.focus()
    }
    const pub = isPublic()
    if (pub && (memory.length < 10 || /@|https?:|www\.|[<>]|(?:\d[. ()+-]*){6}/i.test(memory))) {
      one('#warn').textContent = 'Please use at least ten characters and leave out links and contact details.'
      return field.focus()
    }
    submit.disabled = true
    sending = true
    try {
      if (pub) {
        await db.submit(p.key, memory, input('#ok').checked, yr)
        observe('review_requested')
        if (!form.isConnected || !modal.open) return
        popup(
          '<h2>Sent for review</h2><p>Your memory is waiting for review. You can withdraw it under My memories in this browser.</p><small>' +
            statusLine() +
            '</small>' +
            btn('inviteAgain', icon('share') + ' Who else remembers?', 'primary wide') +
            btn('done', 'Back to ' + named(p), 'link wide') +
            bridge(p),
        )
        listenLinks()
        on('#inviteAgain', () => pass(p, topic))
        on('#done', () => modal.close())
        return
      }
      const id = existing?.id ?? crypto.randomUUID()
      db.keep({ id, place: p, memory, year: yr })
      observe('memory_saved')
      if (location.search !== route(p).search || p.custom)
        history.pushState(p.custom ? { custom: p.key } : null, '', route(p))
      visit(p, 'all', id)
      saved(p, memory, yr, topic)
    } catch (err) {
      if (!form.isConnected) return
      submit.disabled = false
      sending = false
      one('#warn').textContent = pub
        ? (err as Error).message
        : 'This browser couldn’t save the memory. Copy your words before leaving.'
    }
  }
  on('#offer', () => write(p, undefined, true))
  on('#remove', () => {
    if (confirm('Delete this memory from this browser?')) {
      db.forget(existing!.id)
      modal.close()
      go(p)
      say('Memory removed.')
    }
  })
}
function saved(p: City, text: string, year?: number, topic?: Card) {
  popup(
    pill(icon('lock') + ' Saved on this device') +
      '<h2>' +
      named(p) +
      (year ? ', ' + year : '') +
      '</h2><p class="kept" dir="auto">' +
      esc(text) +
      '</p>' +
      btn('pass', icon('share') + ' Who else remembers?', 'primary wide') +
      '<small>Send a question. Your own memory stays here.</small>' +
      btn('backToPlace', 'See memories in ' + named(p), 'link wide') +
      bridge(p),
  )
  listenLinks()
  on('#pass', () => pass(p, topic))
  on('#backToPlace', () => modal.close())
}
function pass(p: City, t?: Card) {
  observe('invite_previewed')
  const url = route(p)
  if (t && !p.custom) url.searchParams.set('card', t.id)
  url.searchParams.set('utm_source', 'friend')
  const local = ['127.0.0.1', 'localhost'].includes(url.hostname)
  const msg = invitation(p, t) + (local ? '' : '\n\n' + url.href)
  popup(
    '<h2>Who else remembers?</h2><p>Send this to someone who was there.</p><div class="note preview" id="message">' +
      esc(msg) +
      '</div>' +
      '<small>Your words, year and private pins stay out of this invitation.</small>' +
      btn('copy', icon('share') + ' Copy question' + (local ? '' : ' and link'), 'primary wide') +
      (typeof navigator.share === 'function' ? btn('share', 'Share…', 'link wide') : '') +
      '<small id="copied" role="status"></small>',
  )
  on('#copy', async () => {
    try {
      await navigator.clipboard.writeText(msg)
      observe('invite_copied')
      one('#copied').textContent = 'Copied. Paste it into a conversation.'
    } catch {
      const select = document.getSelection()
      select?.selectAllChildren(one('#message'))
      one('#copied').textContent = 'Select and copy the question above.'
    }
  })
  on('#share', async () => {
    try {
      await navigator.share({ text: msg })
      observe('invite_shared')
    } catch {}
  })
}
function myMemories() {
  const entries = db.memories(),
    receipts = db.receipts()
  popup(
    '<h2>My memories</h2><p>Saved in this browser. Tap a memory to edit it.</p><div id="mine">' +
      (entries.length
        ? entries
            .map(
              (m) =>
                '<button class="pick"><span><b>' +
                named(m.place) +
                (m.year ? ' · ' + m.year : '') +
                '</b><small dir="auto">' +
                esc(m.memory) +
                '</small></span>' +
                icon('arrow') +
                '</button>',
            )
            .join('')
        : '<p class="note">Choose a place and add your first memory.</p>') +
      '</div>' +
      (receipts.length
        ? '<hr><h3>Public submissions</h3><p>Withdraw an offer from review or remove it from the public bank.</p><div id="offers">' +
          receipts
            .map(
              (r, i) =>
                '<div class="row"><span id="rid' +
                i +
                '">Submission ' +
                (receipts.length - i) +
                '</span><button class="link">Withdraw</button></div>',
            )
            .join('') +
          '</div>'
        : '') +
      btn('more', 'Find a place', 'primary wide'),
  )
  rows('#mine button', (i) => write(entries[i].place, entries[i]))
  on('#more', () => home())
  receipts.forEach((r, i) => {
    const cell = one('#rid' + i)
    void db
      .lookup(r.place)
      .then((p) => {
        if (p) cell.textContent = p.name + ' · #' + (receipts.length - i)
      })
      .catch(() => {})
  })
  rows('#offers button', async (i) => {
    if (!confirm('Withdraw this submission?')) return
    try {
      await db.withdraw(receipts[i].receipt)
      myMemories()
    } catch {
      one('#offers').insertAdjacentHTML('beforeend', '<small>Withdrawal failed. Please try again.</small>')
    }
  })
}
async function init() {
  const state = history.state?.custom
  const query = new URLSearchParams(location.search)
  const key = query.get('place') || query.get('city') || ''
  let p = state
    ? [...db.pins(), ...db.memories().map((m) => m.place)].find((c) => c.key === state)
    : await db.lookup(key).catch(() => undefined)
  if (!p) {
    home(false)
    return
  }
  visit(p)
  const selected = cityCards(p.key).find((t) => t.id === query.get('card'))
  if (selected) promptCard(p, selected)
}
window.onpopstate = () => void init()
void init()
