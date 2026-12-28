import { validLocation } from '../shared/library'
import { pairs } from './membership.json'
export function ensurePlace(key: string) {
  if (!validLocation(key)) throw Error('Unknown place')
  if (key.slice(2, 4) === '1x') {
    const i = parseInt(key.slice(4), 36)
    if (i.toString(36) !== key.slice(4) || pairs.slice(2 * i, 2 * i + 2) !== key.slice(0, 2))
      throw Error('Unknown town')
  }
}
