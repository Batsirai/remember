// Browser events only. No place, year, name, memory, receipt or destination URL.
export type Moment =
  | 'place_opened'
  | 'filter_used'
  | 'prompt_opened'
  | 'memory_saved'
  | 'review_requested'
  | 'invite_previewed'
  | 'invite_copied'
  | 'invite_shared'
  | 'book_link_opened'
const source = new URLSearchParams(location.search).get('utm_source')
const channel = ['friend', 'whatsapp', 'instagram', 'founder', 'buildbreak'].includes(source ?? '')
  ? source
  : 'direct'
export function observe(event: Moment) {
  window.dispatchEvent(new CustomEvent('dyr:milestone', { detail: { version: 2, event, channel } }))
}
