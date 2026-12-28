import { defineTestApp } from 'convex-test'
import schema from '../convex/schema'
import * as bank from '../convex/bank'
import * as play from '../convex/play'
export const mock = defineTestApp({ schema }).defineModules({ bank, play })
