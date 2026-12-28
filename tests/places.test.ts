import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  atlasLink,
  belongs,
  broad,
  cities,
  cityCards,
  currentYear,
  during,
  invitation,
  matched,
  order,
  parents,
  regionsList,
  validYear,
} from '../shared/library'
import { ensurePlace } from '../convex/validate'
import codes from '../shared/countries.json'
test('a hometown is part of a country and a continent, without the reverse', () => {
  expect(parents(cities.harare)).toEqual(['continent-af', 'country-zw', 'harare'])
  expect(parents(broad('country-zw')!)).toEqual(['continent-af', 'country-zw'])
  expect(parents(broad('continent-af')!)).toEqual(['continent-af'])
  expect(belongs(cities.harare, 'country-zw')).toBeTruthy()
  expect(belongs(broad('country-zw')!, 'harare')).toBeFalsy()
  expect(belongs(cities.toronto, 'continent-na')).toBeTruthy()
  expect(belongs(cities.mumbai, 'continent-as')).toBeTruthy()
  expect(belongs(cities.kingston, 'country-jm')).toBeTruthy()
})
test('all indexed cities and their country and continent keys are valid', () => {
  let total = 0
  for (const letter of [...'abcdefghijklmnopqrstuvwxyz', 'other']) {
    for (const [id, _, cc] of JSON.parse(readFileSync('public/places/' + letter + '.json', 'utf8'))) {
      ensurePlace(id)
      if ((cities[id]?.cc.toLowerCase() ?? id.slice(0, 2)) !== cc.toLowerCase())
        throw Error('Country mismatch')
      total++
    }
  }
  expect(total).toBe(172220)
  for (const c of codes) expect(broad('country-' + c)?.area).toBeTruthy()
  expect(regionsList().filter((p) => p.level === 'continent')).toHaveLength(7)
})
test('undated memories stay undated and year filters have exact boundaries', () => {
  expect(during(undefined, 'all')).toBe(true)
  expect(during(undefined, 'undated')).toBe(true)
  expect(during(undefined, '1990s')).toBe(false)
  expect(during(1989, '1990s')).toBe(false)
  expect(during(1990, '1990s')).toBe(true)
  expect(during(1999, '1990s')).toBe(true)
  expect(during(2000, '1990s')).toBe(false)
  expect(during(1998, '1998')).toBe(true)
  expect(during(1998, '1999')).toBe(false)
  expect(validYear(currentYear() + 1)).toBe(false)
  expect(() => during(1990, '1991s')).toThrow()
})
test('real memories have no fabricated year, example dates are explicitly imaginary', () => {
  expect(cityCards('harare').filter((t) => t.source === 'Founder memory')).toHaveLength(4)
  for (const t of order.flatMap(cityCards)) if (t.year) expect(t.source).toBe('Imagined scene')
})
test('external atlas links match known cities and never disclose an unlisted label', () => {
  expect(order.filter((k) => matched(cities[k]))).toHaveLength(11)
  expect(new URL(atlasLink(cities.harare)).hash).toBe('#city/p-harare--17828-31053/0')
  expect(new URL(atlasLink(cities.lagos)).hash).toBe('#city/lagos/0')
  expect(new URL(atlasLink(cities.manila)).hash).toBe('')
  const p = { ...cities.harare, key: 'mine-private', name: 'private', custom: true }
  expect(invitation(p)).not.toContain('private')
  expect(atlasLink(p)).not.toContain('private')
  expect(invitation(cities.harare, cityCards('harare')[0])).not.toContain('Batsirai')
})
test('an invitation can preserve the public cue without quoting the parent', () => {
  const s = invitation(cities.harare, cityCards('harare')[0])
  expect(s).toContain('Dairy Queen in Harare')
  expect(s).not.toContain('Batsirai')
})
test('all six inhabited continents have seed material', () => {
  const scopes = new Set(
    order.filter((k) => cityCards(k).some((t) => t.context)).map((k) => parents(cities[k])[0]),
  )
  expect(scopes.size).toBe(6)
})
