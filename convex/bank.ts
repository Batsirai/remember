import { v } from 'convex/values'
import { query, mutation, internalMutation, internalQuery } from './_generated/server'
import { areaKeys, range, validYear } from '../shared/library'
import { ensurePlace } from './validate'
const visible = v.object({
  id: v.string(),
  place: v.string(),
  memory: v.string(),
  year: v.optional(v.number()),
})
function project(row: { _id: string; place: string; memory: string; year: number }) {
  return {
    id: String(row._id),
    place: row.place,
    memory: row.memory,
    ...(row.year ? { year: row.year } : {}),
  }
}
function checkReceipt(s: string) {
  if (!/^[a-f0-9]{64}$/.test(s)) throw Error('Invalid receipt.')
}
export const suggest = mutation({
  args: {
    place: v.string(),
    memory: v.string(),
    year: v.optional(v.number()),
    receipt: v.string(),
    terms: v.literal('public-memory-v2'),
  },
  returns: v.literal('pending'),
  handler: async (ctx, a) => {
    ensurePlace(a.place)
    checkReceipt(a.receipt)
    const memory = a.memory.trim().replace(/\s+/g, ' ')
    if (memory.length < 10 || memory.length > 420 || /@|https?:|www\.|[<>]|(?:\d[. ()+-]*){6}/i.test(memory))
      throw Error('Use a short memory without names, links or contact details.')
    if (a.year !== undefined && !validYear(a.year)) throw Error('Invalid year')
    const year = a.year ?? 0
    const previous = await ctx.db
      .query('contributions')
      .withIndex('by_receipt', (q) => q.eq('receipt', a.receipt))
      .unique()
    if (previous) {
      if (previous.place !== a.place || previous.memory !== memory || previous.year !== year)
        throw Error('Use a new receipt.')
      return 'pending' as const
    }
    const pending = await ctx.db
      .query('contributions')
      .withIndex('by_status', (q) => q.eq('status', 'pending'))
      .order('desc')
      .take(100)
    const now = Date.now()
    if (pending.length >= 100 || pending.filter((x) => x.joinedAt > now - 60000).length >= 12)
      throw Error('Our review queue is full. Try later.')
    const { country, continent } = areaKeys(a.place)
    await ctx.db.insert('contributions', {
      ...a,
      memory,
      year,
      ...(country ? { country } : {}),
      continent,
      status: 'pending',
      joinedAt: now,
    })
    return 'pending' as const
  },
})
export const shelf = query({
  args: { place: v.string(), when: v.optional(v.string()) },
  returns: v.array(visible),
  handler: async (ctx, { place, when }) => {
    ensurePlace(place)
    const [low, high] = range(when ?? 'all') ?? [0, 9999]
    const data = ctx.db.query('contributions')
    const result = place.startsWith('continent-')
      ? data.withIndex('by_continent', (q) =>
          q.eq('continent', place).eq('status', 'published').gte('year', low).lte('year', high),
        )
      : place.startsWith('country-')
        ? data.withIndex('by_country', (q) =>
            q.eq('country', place).eq('status', 'published').gte('year', low).lte('year', high),
          )
        : data.withIndex('by_place', (q) =>
            q.eq('place', place).eq('status', 'published').gte('year', low).lte('year', high),
          )
    return (await result.order('desc').take(60)).map(project)
  },
})
export const places = query({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) =>
    Array.from(
      new Set(
        (
          await ctx.db
            .query('contributions')
            .withIndex('by_status', (q) => q.eq('status', 'published'))
            .order('desc')
            .take(100)
        ).map((row) => row.place),
      ),
    ),
})
export const queue = internalQuery({
  args: {},
  returns: v.array(visible),
  handler: async (ctx) =>
    (
      await ctx.db
        .query('contributions')
        .withIndex('by_status', (q) => q.eq('status', 'pending'))
        .take(25)
    ).map(project),
})
export const review = internalMutation({
  args: { id: v.id('contributions'), status: v.union(v.literal('published'), v.literal('declined')) },
  returns: v.null(),
  handler: async (ctx, { id, status }) => {
    if (!(await ctx.db.get(id))) throw Error('Contribution unavailable')
    if (status === 'declined') await ctx.db.delete(id)
    else await ctx.db.patch(id, { status })
    return null
  },
})
export const withdraw = mutation({
  args: { receipt: v.string() },
  returns: v.null(),
  handler: async (ctx, { receipt }) => {
    checkReceipt(receipt)
    const row = await ctx.db
      .query('contributions')
      .withIndex('by_receipt', (q) => q.eq('receipt', receipt))
      .unique()
    if (row) await ctx.db.delete(row._id)
    return null
  },
})
