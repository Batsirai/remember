import fs from 'node:fs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const places = require('cities.json')
const { countries, continents } = require('countries-list')
const membership = []
const regions = Object.fromEntries(require('cities.json/admin1').map((r) => [r.code, r.name]))
const norm = (s) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{Mark}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
const codes = {
  'Harare,ZW': 'harare',
  'Lagos,NG': 'lagos',
  'Mumbai,IN': 'mumbai',
  'Manila,PH': 'manila',
  'Toronto,CA': 'toronto',
  'Accra,GH': 'accra',
  'Kingston,JM': 'kingston',
  'Nairobi,KE': 'nairobi',
  'Lisbon,PT': 'lisbon',
  'Seoul,KR': 'seoul',
  'Cape Town,ZA': 'cape-town',
  'Mexico City,MX': 'mexico-city',
  'Rio de Janeiro,BR': 'rio',
  'Sydney,AU': 'sydney',
}
const start = {},
  lookup = {},
  rows = {},
  used = new Set(),
  letters = []
function group(c) {
  return /^[a-z]$/.test(c) ? c : 'other'
}
for (const [idx, p] of places.entries()) {
  const { country: cc, name, lat, lng, admin1 } = p,
    n = norm(name)
  if (!n || !cc || typeof name !== 'string' || !Number.isFinite(+lat) || !Number.isFinite(+lng)) continue
  const a = group(n[0]),
    key = codes[name + ',' + cc] ?? cc.toLowerCase() + '1x' + idx.toString(36)
  membership[idx] = codes[name + ',' + cc] ? '--' : cc.toLowerCase()
  letters[idx] = a === 'other' ? '~' : a
  if (used.has(key)) throw Error('pin collision')
  used.add(key)
  const row = {
    key,
    name,
    cc,
    lng: Math.round(+lng * 100) / 100,
    lat: Math.round(+lat * 100) / 100,
    area: regions[cc + '.' + admin1] || '',
  }
  if (Object.values(codes).includes(key)) start[key] = row
  ;(rows[a] ??= []).push([key, name, cc, row.lng, row.lat, row.area])
  ;(lookup[cc.toLowerCase()] ??= []).push([key, name, row.lng, row.lat, row.area])
}
fs.mkdirSync('public/places', { recursive: true })
const write = (name, x) => fs.writeFileSync(name + '.json', JSON.stringify(x))
for (const [p, list] of Object.entries(rows)) write('public/places/' + p, list)
fs.writeFileSync('public/places/map.txt', letters.join(''))
write('shared/featured', start)
write('shared/countries', Object.keys(lookup).sort())
const regionsByCode = Object.fromEntries(
  [...Object.keys(lookup), 'aq', 'bv', 'hm', 'um']
    .sort()
    .map((c) => [c, countries[c.toUpperCase()].continent.toLowerCase()]),
)
write('shared/regions', {
  continents: Object.fromEntries(Object.entries(continents).map(([cc, n]) => [cc.toLowerCase(), n])),
  regionsByCode,
})
write('convex/membership', {
  pairs: Array.from({ length: places.length }, (_, i) => membership[i] || '--').join(''),
})
console.log(used.size, 'places in', Object.keys(lookup).length, 'country and territory codes')

const iso = require('i18n-iso-countries')
write(
  'src/countryCodes',
  Object.fromEntries(
    Object.keys(regionsByCode)
      .filter((c) => iso.alpha2ToNumeric(c.toUpperCase()))
      .map((c) => [iso.alpha2ToNumeric(c.toUpperCase()), c]),
  ),
)
