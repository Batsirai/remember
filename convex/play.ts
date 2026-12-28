'use node'
import { createStep, createWorkflow } from '@mastra/core/workflows'
import { z } from 'zod'
import { v } from 'convex/values'
import { action } from './_generated/server'
import { ensurePlace } from './validate'
import { cityCards, validLocation } from '../shared/library'
const input = z.object({ city: z.string(), topic: z.string() })
const topic = z.object({
  id: z.string(),
  title: z.string(),
  ask: z.string(),
  play: z.string(),
  art: z.number(),
})
const plan = z.object({ guess: z.string(), activity: z.string(), follow: z.string(), art: z.number() })
const select = createStep({
  id: 'find-a-reviewed-starter',
  inputSchema: input,
  outputSchema: topic,
  execute: async ({ inputData: d }) => {
    if (!validLocation(d.city)) throw Error('Unknown place')
    return topic.parse(cityCards(d.city).find((t) => t.id === d.topic))
  },
})
const adapt = createStep({
  id: 'turn-it-into-a-family-activity',
  inputSchema: topic,
  outputSchema: plan,
  execute: async ({ inputData: t }) => {
    const asks: Record<number, [string, string]> = {
      0: ['How would you get there if you were my age?', 'Where should we ride together?'],
      1: ['Can you guess what I wanted to eat?', 'Who would you share the last bite with?'],
      2: ['Which would win a race, you or a raindrop?', 'Where would the rain carry us?'],
      3: ['What game do you think I played?', 'Who would you ask to play with us?'],
      4: ['How fast would we go together?', 'What would we do to warm up?'],
      7: ['Do you know where these little shoes would take me?', 'What would we do there now?'],
      8: ['What do you think my street sounded like?', 'Can we make that sound together?'],
      9: ['What do you think I would pick first?', 'What shall we put on a plate for two?'],
      10: ['Can you guess what I waited for all year?', 'Where would you like to fly?'],
    }
    const [guess, follow] = asks[t.art] ?? [
      'What were you wondering about me?',
      'What would you like to do together?',
    ]
    return { art: t.art, guess, activity: t.play, follow }
  },
})
const activity = createWorkflow({ id: 'memory-to-a-question', inputSchema: input, outputSchema: plan })
  .then(select)
  .then(adapt)
  .commit()
export const play = action({
  args: { city: v.string(), topic: v.string() },
  returns: v.object({ guess: v.string(), activity: v.string(), follow: v.string(), art: v.number() }),
  handler: async (_ctx, args) => {
    ensurePlace(args.city)
    if (!validLocation(args.city) || !cityCards(args.city).some((t) => t.id === args.topic))
      throw Error('Unknown story starter')
    const run = await activity.createRun()
    const result = await run.start({ inputData: args })
    if (result.status !== 'success') throw Error('Could not prepare this activity')
    return result.result
  },
})
