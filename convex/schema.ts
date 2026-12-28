import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'
export default defineSchema({
  contributions: defineTable({
    place: v.string(),
    country: v.optional(v.string()),
    continent: v.string(),
    memory: v.string(),
    year: v.number(), // 0 represents an undated memory, never returned as a date
    status: v.union(v.literal('pending'), v.literal('published')),
    receipt: v.string(),
    terms: v.literal('public-memory-v2'),
    joinedAt: v.number(),
  })
    .index('by_place', ['place', 'status', 'year'])
    .index('by_country', ['country', 'status', 'year'])
    .index('by_continent', ['continent', 'status', 'year'])
    .index('by_status', ['status'])
    .index('by_receipt', ['receipt']),
})
