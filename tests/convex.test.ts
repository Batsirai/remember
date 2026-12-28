import { test, expect } from 'vitest'
import { mock } from '../tools/harness'
import { currentYear } from '../shared/library'
const { api, internal } = mock
const row = {
  place: 'harare',
  memory: 'We counted the mangoes on the ground after the rain.',
  year: 1993,
  receipt: 'a'.repeat(64),
  terms: 'public-memory-v2',
} as const
test('pending is private, review is explicit, receipt is never returned, withdrawal revokes all scopes', async () => {
  const t = mock.createTest()
  await t.mutation(api.bank.suggest, row)
  await t.mutation(api.bank.suggest, row)
  await expect(t.mutation(api.bank.suggest, { ...row, year: 1990 })).rejects.toThrow()
  const query = (place: string, when = 'all') => t.query(api.bank.shelf, { place, when })
  expect(await query('harare')).toEqual([])
  expect(await query('country-zw')).toEqual([])
  expect(await query('continent-af')).toEqual([])
  expect(await t.query(api.bank.places, {})).toEqual([])
  const entries = await t.query(internal.bank.queue, {})
  expect(entries).toHaveLength(1)
  await t.mutation(internal.bank.review, { id: entries[0].id as any, status: 'published' })
  const visible = await query('harare')
  expect(visible).toEqual([{ id: entries[0].id, place: 'harare', memory: row.memory, year: 1993 }])
  expect(await query('continent-af', '1990s')).toEqual(visible)
  expect(await query('country-zw', '1993')).toEqual(visible)
  expect(await query('country-zw', 'undated')).toEqual([])
  expect(await query('continent-af', '1994')).toEqual([])
  expect(await query('harare', '2000s')).toEqual([])
  expect(await query('lagos')).toEqual([])
  expect(await query('continent-eu')).toEqual([])
  expect(await t.query(api.bank.places, {})).toEqual(['harare'])
  await t.mutation(api.bank.withdraw, { receipt: 'b'.repeat(64) })
  expect(await query('harare')).toHaveLength(1)
  await t.mutation(api.bank.withdraw, { receipt: row.receipt })
  for (const k of ['harare', 'country-zw', 'continent-af']) expect(await query(k)).toEqual([])
})
test('broad entries are never narrowed, undated entries have no fake year', async () => {
  const t = mock.createTest()
  for (const [i, place] of ['country-zw', 'continent-af'].entries()) {
    await t.mutation(api.bank.suggest, { ...row, receipt: String(i).repeat(64), place, year: undefined })
    const [entry] = await t.query(internal.bank.queue, {})
    expect(entry).not.toHaveProperty('year')
    await t.mutation(internal.bank.review, { id: entry.id as any, status: 'published' })
  }
  const query = (place: string, when = 'all') => t.query(api.bank.shelf, { place, when })
  expect(await query('continent-af', 'undated')).toHaveLength(2)
  expect(await query('country-zw')).toHaveLength(1)
  expect(await query('harare')).toHaveLength(0)
  expect(await query('country-ng')).toHaveLength(0)
  expect(await query('continent-af', '1990s')).toHaveLength(0)
})
test('a directory town is discoverable and tied to its real region', async () => {
  const t = mock.createTest()
  await t.mutation(api.bank.suggest, { ...row, place: 'zw1x3oui' })
  const [item] = await t.query(internal.bank.queue, {})
  await t.mutation(internal.bank.review, { id: item.id as any, status: 'published' })
  expect(await t.query(api.bank.shelf, { place: 'country-zw' })).toHaveLength(1)
  expect(await t.query(api.bank.shelf, { place: 'continent-af' })).toHaveLength(1)
  expect(await t.query(api.bank.places, {})).toEqual(['zw1x3oui'])
})
test('declined offers are removed', async () => {
  const t = mock.createTest()
  await t.mutation(api.bank.suggest, row)
  const [item] = await t.query(internal.bank.queue, {})
  await t.mutation(internal.bank.review, { id: item.id as any, status: 'declined' })
  expect(await t.query(internal.bank.queue, {})).toEqual([])
  expect(await t.query(api.bank.shelf, { place: row.place })).toEqual([])
})
test('reject bad year, location spoofing, invalid consent, contact info and empty text', async () => {
  const t = mock.createTest()
  for (const patch of [
    { memory: ' ' },
    { memory: 'x'.repeat(421) },
    { memory: 'Come see me at www.example.com' },
    { memory: 'Call me at (800) 123-4567' },
    { terms: 'private' },
    { place: 'mine-secret' },
    { place: 'country-xx' },
    { place: 'continent-atlantis' },
    { place: 'de1x3oui' },
    { place: 'zw1xzzzzz' },
    { year: 0 },
    { year: 1900.5 },
    { year: currentYear() + 1 },
    { receipt: 'abc' },
  ])
    await expect(t.mutation(api.bank.suggest, { ...row, ...patch } as any)).rejects.toThrow()
  expect(await t.query(internal.bank.queue, {})).toEqual([])
})
test('a real Mastra workflow uses only place + public prompt and returns a child question', async () => {
  const t = mock.createTest()
  const starter = await t.action(api.play.play, { city: 'harare', topic: 'bikes' })
  expect(starter.guess).toMatch(/get there/)
  expect(starter.activity).toMatch(/Pedal/)
  for (const city of ['zw1x3oui', 'country-zw', 'continent-af'])
    expect((await t.action(api.play.play, { city, topic: 'music' })).art).toBe(8)
  await expect(t.action(api.play.play, { city: 'harare', topic: 'unknown' })).rejects.toThrow()
})
