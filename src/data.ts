import { ConvexHttpClient } from 'convex/browser'
import { makeFunctionReference } from 'convex/server'
import {
  cities,
  order,
  validLocation,
  broad,
  regionsList,
  validYear,
  type Card,
  type City,
} from '../shared/library'
const endpoint = import.meta.env.VITE_CONVEX_URL
const client = endpoint ? new ConvexHttpClient(endpoint) : null
export const mode = client ? 'connected' : import.meta.env.DEV ? 'local' : 'offline'
async function rpc(call: string, args: Record<string, any> = {}): Promise<any> {
  if (client) {
    if (call === 'bank:places' || call === 'bank:shelf')
      return client.query(makeFunctionReference<'query'>(call), args)
    if (call === 'play:play') return client.action(makeFunctionReference<'action'>(call), args)
    return client.mutation(makeFunctionReference<'mutation'>(call), args)
  }
  if (!import.meta.env.DEV) throw Error('Review unavailable')
  const r = await fetch('/_local', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ call, args }),
  })
  if (!r.ok) throw Error('Unavailable')
  return r.json()
}
export type Activity = { guess: string; activity: string; follow: string; art: number }

export const activity = (place: City, t: Card): Promise<Activity> =>
  rpc('play:play', { city: place.key, topic: t.id })
export type Memory = { id: string; place: City; memory: string; year?: number }
export async function shelf(p: City, when: string): Promise<Memory[]> {
  if (!validLocation(p.key) || (!client && !import.meta.env.DEV)) return []
  const rows = (await rpc('bank:shelf', { place: p.key, when })) as {
    id: string
    place: string
    memory: string
    year?: number
  }[]
  const output = await Promise.all(rows.map(async (r) => ({ ...r, place: await lookup(r.place) })))
  return output.filter((x) => x.place) as Memory[]
}
function storage<T>(key: string, init: T): T {
  try {
    return JSON.parse(localStorage.getItem('dyr-' + key) ?? 'null') ?? init
  } catch {
    return init
  }
}
function persist(key: string, v: unknown) {
  localStorage.setItem('dyr-' + key, JSON.stringify(v))
}
export function pins(): City[] {
  return storage<City[]>('pins', [])
}
export function pin(c: City) {
  if (!order.includes(c.key)) persist('pins', [c, ...pins().filter((p) => p.key !== c.key)].slice(0, 40))
}
export function removePin(key: string) {
  persist(
    'pins',
    pins().filter((p) => p.key !== key),
  )
}

export function memories(): Memory[] {
  return storage<Memory[]>('memories-v2', [])
}
export function keep(entry: Memory) {
  if (
    !entry.memory.trim() ||
    entry.memory.length > 420 ||
    (entry.year !== undefined && !validYear(entry.year))
  )
    throw Error('Invalid memory')
  persist('memories-v2', [entry, ...memories().filter((m) => m.id !== entry.id)])
}
export function forget(id: string) {
  persist(
    'memories-v2',
    memories().filter((m) => m.id !== id),
  )
}
export function receipts(): { place: string; receipt: string }[] {
  return storage('offers-v2', [])
}
export async function submit(place: string, memory: string, terms: boolean, year?: number) {
  if (!terms || !validLocation(place) || (year !== undefined && !validYear(year)))
    throw Error('Check your place, year and permission.')
  const receipt = Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('')
  const item = { place, receipt }
  persist('offers-v2', [item, ...receipts()])
  try {
    await rpc('bank:suggest', {
      ...item,
      memory: memory.trim(),
      ...(year !== undefined ? { year } : {}),
      terms: 'public-memory-v2',
    })
  } catch {
    throw Error(
      'We couldn’t confirm this submission. Check for links or phone numbers. Use My memories to withdraw any pending attempt.',
    )
  }
}
export async function withdraw(receipt: string) {
  await rpc('bank:withdraw', { receipt })
  persist(
    'offers-v2',
    receipts().filter((x) => x.receipt !== receipt),
  )
}
const regionLabels = new Intl.DisplayNames(['en'], { type: 'region' })
const countryLabel = (c: City) => regionLabels.of(c.cc) ?? c.cc
const normalized = (q: string) =>
  q
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
let map: Promise<string>
const buckets = new Map<string, Promise<City[]>>()
function list(letter: string) {
  const group = /^[a-z]$/.test(letter) ? letter : 'other'
  if (!buckets.has(group)) {
    const p = fetch('/places/' + group + '.json').then(async (r) => {
      if (!r.ok) throw Error('No index')
      return ((await r.json()) as [string, string, string, number, number, string][]).map(
        ([key, name, cc, lng, lat, area]) => ({ key, name, cc, lng, lat, area }),
      )
    })
    if (buckets.size >= 4) buckets.delete(buckets.keys().next().value!)
    buckets.set(group, p)
    p.catch(() => buckets.delete(group))
  }
  return buckets.get(group)!
}
export async function lookup(key: string) {
  if (Object.hasOwn(cities, key)) return cities[key]
  if (!validLocation(key)) return undefined
  if (broad(key)) return broad(key)
  const n = Number.parseInt(key.slice(4), 36)
  map ??= fetch('/places/map.txt').then((r) => r.text())
  const group = (await map)[n]
  if (!group) return undefined
  return (await list(group)).find((x) => x.key === key)
}
const regions = regionsList()
const aliases: Record<string, string> = {
  uk: 'country-gb',
  usa: 'country-us',
  us: 'country-us',
  uae: 'country-ae',
  southkorea: 'country-kr',
  ivorycoast: 'country-ci',
  australasia: 'continent-oc',
}
export async function search(q: string, citiesOnly = false) {
  const [first, ...rest] = q.split(',')
  const term = normalized(first),
    extra = normalized(rest.join(''))
  if (!term) return []
  const large =
    citiesOnly || extra
      ? []
      : regions.filter((p) => normalized(p.name).startsWith(term) || aliases[term] === p.key)
  const local = pins().filter((p) => p.custom && normalized(p.name).startsWith(term) && !citiesOnly)
  let small = await list(term[0]).catch((e) => {
    if (large.length) return []
    throw e
  })
  const found = small.filter(
    (p) =>
      normalized(p.name).startsWith(term) &&
      (!extra || [p.area, countryLabel(p), p.cc].some((s) => normalized(s).startsWith(extra))),
  )
  return [...local, ...large, ...found]
    .sort(
      (a, b) =>
        +(normalized(a.name) !== term && a.key !== aliases[term]) -
          +(normalized(b.name) !== term && b.key !== aliases[term]) ||
        +!a.level - +!b.level ||
        +!cities[a.key] - +!cities[b.key] ||
        a.name.length - b.name.length ||
        a.name.localeCompare(b.name),
    )
    .slice(0, 18)
}
export async function otherCities() {
  const keys = (await rpc('bank:places')) as string[]
  const top = keys.filter((k) => validLocation(k) && !broad(k) && !order.includes(k)).slice(0, 8)
  return (await Promise.all(top.map((k) => lookup(k)))).filter(Boolean) as City[]
}
