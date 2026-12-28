import pins from './featured.json'
export type City = {
  key: string
  name: string
  cc: string
  lng: number
  lat: number
  area: string
  custom?: boolean
  level?: 'country' | 'continent'
}
export const cities: Record<string, City> = pins
export const order = [
  'harare',
  'lagos',
  'mumbai',
  'manila',
  'toronto',
  'accra',
  'kingston',
  'nairobi',
  'lisbon',
  'seoul',
  'cape-town',
  'mexico-city',
  'rio',
  'sydney',
]
export const artNames = [
  'A red bicycle under jacaranda trees',
  'Snacks by a yellow bus',
  'A paper boat in the rain',
  'A game drawn in chalk',
  'A red toboggan in the snow',
  'An album by the window',
  'A star inside a camera',
  'Small and big shoes',
  'Wind chimes and a little bird',
  'Cake and ice cream',
  'A golden paper plane',
  'A book by a bedside lamp',
]
export type Card = {
  id: string
  title: string
  ask: string
  play: string
  art: number
  source: string
  context?: string
  year?: number
}
function card(
  id: string,
  title: string,
  ask: string,
  play: string,
  art: number,
  context?: string,
  source = 'Story starter',
): Card {
  return { id, title, ask, play, art, source, ...(context ? { context } : {}) }
}
const bats = 'Founder memory'
const fiction = 'Imagined scene'
const samples: Record<string, Card[]> = {
  harare: [
    card(
      'bikes',
      'Bikes to Dairy Queen',
      'What was worth pedalling all the way across town for?',
      'Pedal in the air. Can you balance a scoop of ice cream on your nose?',
      0,
      'Batsirai remembers riding bikes to Dairy Queen for cake and ice cream.',
      bats,
    ),
    card(
      'first-street',
      'Before the movie',
      'What did you always do before the film began?',
      'Make a ticket from a scrap of paper. What film would you show me?',
      9,
      'Batsirai remembers First Street, Chicken Inn and Creamy Inn before a movie.',
      bats,
    ),
    card(
      'saturday',
      'Saturday rugby',
      'Which Saturday sound would you recognise with your eyes shut?',
      'Try a tiny cheer. Now lead the whole crowd!',
      7,
      'Saturday school rugby was part of growing up in Harare for Batsirai.',
      bats,
    ),
    card(
      'luna',
      'When the rides arrived',
      'Was there something you waited for all year?',
      'Make the sound of a ride going up, up, up. What happens next?',
      10,
      'Batsirai remembers the travelling rides at Luna Park.',
      bats,
    ),
  ],
  lagos: [
    card(
      'gate',
      'At the school gate',
      'School’s out. You can pick one snack. Which would you choose?',
      'Whisper the name of the snack into your hands. Can I guess it from the sound of the first bite?',
      1,
    ),
    card(
      'lolly',
      'A race against the sun',
      'Did your favourite treat ever make it all the way home?',
      'Trace a drop from your hand to your elbow. Who wins the race?',
      1,
      'Imagine racing an orange ice lolly home before the first drip reaches your elbow.',
      fiction,
    ),
    card(
      'bus',
      'The yellow bus',
      'Which sound on the way home would you still recognise?',
      'Tap out the rhythm of the ride. I’ll be the horn.',
      8,
    ),
    card(
      'rain',
      'When the sky opened',
      'Where did everyone gather when the rain began?',
      'Pat your knees for the thunder and tap one finger for a tiny drop.',
      2,
    ),
  ],
  mumbai: [
    card(
      'monsoon',
      'A surprise day off',
      'Did you ever get all the way to school in the rain and find the gate closed?',
      'Show me your face when you found out there was no school.',
      2,
    ),
    card(
      'boats',
      'The paper boat',
      'If the street became a river for an afternoon, what did you float on it?',
      'Make a boat with your hands. Which way should we sail?',
      2,
      'Imagine two paper boats in the rain. The little one gets stuck, so the other waits under a leaf.',
      fiction,
    ),
    card(
      'bell',
      'Who rang the bell?',
      'What sound told you someone had arrived?',
      'Hide your eyes and guess the sound I’m making.',
      8,
    ),
    card(
      'lunch',
      'The lunchbox lid',
      'Which smell would give away your lunch before you opened the box?',
      'Mime opening a lunchbox. Let me guess what’s inside.',
      5,
    ),
  ],
  manila: [
    card(
      'game',
      'One more game',
      'What did you call the game you played in the street?',
      'Show me the first move from a game like piko. I’ll copy your feet.',
      3,
    ),
    card(
      'home',
      'Called in for dinner',
      'How did you know it was time to come home?',
      'Try calling me in your softest voice. Now try it across the room.',
      8,
    ),
    card(
      'rules',
      'The rule we made up',
      'Which rule did the children on your street invent?',
      'Teach me the rule and let me invent one too.',
      3,
      'Imagine a chalk game with a special rule. Land on the last square and you have to make everybody laugh.',
      fiction,
    ),
    card(
      'corner',
      'The little shop',
      'If you could return to one little shop, what would you ask for?',
      'Pretend I run the shop. What should I put in your bag?',
      5,
    ),
  ],
  toronto: [
    card(
      'hill',
      'One more run',
      'Which hill felt enormous when you were small?',
      'Lean left, lean right. Can you steer our imaginary sled?',
      4,
    ),
    card(
      'mitten',
      'The missing mitten',
      'Where did your wet mittens go as soon as you came inside?',
      'Hide one hand. Can you guess where my mitten went?',
      4,
      'Imagine searching the whole sledding hill for a mitten. Then it falls out of your hat.',
      fiction,
    ),
    card(
      'streetcar',
      'A bell on the street',
      'Which sound would bring your childhood street back?',
      'Try making a bell sound. Can we tell which one is yours?',
      8,
    ),
    card(
      'summer',
      'A summer evening',
      'What kept you outside for five more minutes?',
      'Draw a favourite game in the air. Can I name it?',
      3,
    ),
  ],
}
export const anywhere: Card[] = [
  card(
    'door',
    'Just outside the door',
    'When you stepped outside as a child, what did you see first?',
    'Take three steps with me. Where are we going?',
    7,
  ),
  card(
    'music',
    'The sound of home',
    'What sound takes you straight back to being little?',
    'Close your eyes. Can you make the sound for me?',
    8,
  ),
  card(
    'treat',
    'A taste I remember',
    'What would you ask for if you could have one childhood treat again?',
    'Make your best face for sweet, then sour. Can I guess which it was?',
    9,
  ),
  card(
    'play',
    'Before bedtime',
    'What game did you always want to play one more time?',
    'Show me the first move. Can I invent the next one?',
    5,
  ),
]
export const cityCards = (key: string) => samples[key] ?? anywhere
// Example years belong only to the labelled fictional scenes.
const scenes: [string, string, string, number, string, string, string, number][] = [
  [
    'rio',
    'goal',
    'One borrowed sandal',
    1995,
    'We used two sandals for goalposts on the sand. Every time the other team looked away, my cousin moved one a little closer.',
    'What did you use for goalposts?',
    'Set two shoes apart and try to roll a ball between them.',
    7,
  ],
  [
    'sydney',
    'ferry',
    'The best seat',
    2002,
    'On the ferry we sat right at the front. Whoever got splashed first got to pick the seats on the way home.',
    'Which seat did you always race for?',
    'Make a wave with one hand and rock the other like a boat.',
    2,
  ],
  [
    'accra',
    'tower',
    'The lighthouse steps',
    1994,
    'We counted every step up the lighthouse. Coming down we got a different number, so naturally we had to go up again.',
    'Where did you keep losing count?',
    'Count four steps together, then invent a fifth.',
    7,
  ],
  [
    'kingston',
    'scoop',
    'The last spoonful',
    2001,
    'At Devon House we spent the whole queue deciding which ice cream to order. At the front we both asked for what the other one was having.',
    'What flavour would you order now?',
    'Pretend to trade two cones before they melt.',
    9,
  ],
  [
    'nairobi',
    'window',
    'The window seat',
    1989,
    'We kept swapping sides in the car to be first to spot a giraffe. Then one walked right across the road in front of us.',
    'What were you always looking out for?',
    'Show me how tall you can stretch.',
    8,
  ],
  [
    'lisbon',
    'tiles',
    'The walk uphill',
    1997,
    'On the way up the hill we only stepped on the little black paving stones. On the way down, only the white ones.',
    'What game made a long walk go faster?',
    'Show me your longest step.',
    7,
  ],
  [
    'seoul',
    'palace',
    'The secret echo',
    2004,
    'Under the palace gate we whispered to hear the echo. My brother sneezed. That was the sound that came back.',
    'Where did you love to make a noise?',
    'Whisper and let me be your echo.',
    8,
  ],
  [
    'cape-town',
    'table',
    'A cloth for the mountain',
    1986,
    'When the cloud rolled over Table Mountain, we ran to set the table at home. We thought that was the signal for supper.',
    'What told you it was time to eat?',
    'Pretend to spread a tablecloth over a mountain.',
    5,
  ],
  [
    'mexico-city',
    'square',
    'The biggest flag',
    1991,
    'We stood in the square waiting for the flag to stretch all the way out. When the wind finally came it carried off my cap.',
    'What did the wind carry away?',
    'Blow an imaginary hat across the room.',
    10,
  ],
]
for (const [key, id, title, year, context, ask, play, art] of scenes)
  samples[key] = [{ ...card(id, title, ask, play, art, context, fiction), year }, ...anywhere.slice(0, 2)]
for (const [key, year] of Object.entries({ lagos: 1996, mumbai: 2003, manila: 1988, toronto: 1992 })) {
  const item = samples[key].find((t) => t.source === fiction)!
  item.year = year
}
export function validLocation(k: string) {
  if (Object.hasOwn(cities, k)) return true
  if (k.startsWith('country-')) return Object.hasOwn(regions.regionsByCode, k.slice(8))
  if (k.startsWith('continent-')) return Object.hasOwn(regions.continents, k.slice(10))
  return /^[a-z]{2}1x[0-9a-z]{1,5}$/.test(k) && Object.hasOwn(regions.regionsByCode, k.slice(0, 2))
}
import regions from './regions.json'
const regionsByCode: Record<string, string> = regions.regionsByCode
export const regionNames: Record<string, string> = regions.continents
export const countryName = (code: string) =>
  new Intl.DisplayNames(['en'], { type: 'region' }).of(code.toUpperCase()) ?? code
export function areaKeys(key: string, localCountry?: string) {
  if (key.startsWith('continent-')) return { continent: key, country: undefined }
  const cc = (
    localCountry ??
    (Object.hasOwn(cities, key)
      ? cities[key].cc
      : key.startsWith('country-')
        ? key.slice(8)
        : key.slice(0, 2))
  ).toLowerCase()
  return { country: 'country-' + cc, continent: 'continent-' + regionsByCode[cc] }
}
export function parents(p: City) {
  const { country, continent } = areaKeys(p.key, p.cc || undefined)
  return [continent, country, p.key].filter((k, i, arr): k is string => !!k && arr.indexOf(k) === i)
}
export const belongs = (p: City, scope: string) => parents(p).includes(scope)
export function regionsList() {
  return [
    ...Object.keys(regionsByCode).map((cc) => broad('country-' + cc)!),
    ...Object.keys(regionNames).map((co) => broad('continent-' + co)!),
  ]
}
export function broad(key: string): City | undefined {
  if (!validLocation(key)) return
  const base = { key, lat: 0, lng: 0 }
  if (key.startsWith('continent-'))
    return { ...base, level: 'continent', name: regionNames[key.slice(10)], cc: '', area: '' }
  if (key.startsWith('country-')) {
    const cc = key.slice(8).toUpperCase()
    return {
      ...base,
      level: 'country',
      name: countryName(cc),
      cc,
      area: regionNames[regionsByCode[cc.toLowerCase()]],
    }
  }
}
export const currentYear = () => new Date().getUTCFullYear()
export const firstYear = 1800
export const validYear = (year: number) =>
  Number.isInteger(year) && year >= firstYear && year <= currentYear()
export function range(filter: string) {
  if (filter === 'all') return undefined
  if (filter === 'undated') return [0, 0] as const
  const decade = /^\d{3}0s$/.test(filter)
  const year = Number(decade ? filter.slice(0, -1) : filter)
  if ((!decade && !/^\d{4}$/.test(filter)) || !validYear(year)) throw Error('Invalid year')
  return [year, decade ? year + 9 : year] as const
}
export function during(year: number | undefined, filter: string) {
  const r = range(filter)
  return !r || ((year ?? 0) >= r[0] && (year ?? 0) <= r[1])
}
const routes: Record<string, string> = {
  harare: 'p-harare--17828-31053',
  lagos: 'lagos',
  accra: 'accra',
  kingston: 'kingston',
  nairobi: 'nairobi',
  mumbai: 'mumbai',
  lisbon: 'lisbon',
  toronto: 'p-toronto-43653--79384',
  seoul: 'p-seoul-37566-126978',
  'cape-town': 'p-cape-town--33926-18423',
  'mexico-city': 'p-mexico-city-19429--99128',
}
export const matched = (p: City) => !p.custom && Object.hasOwn(routes, p.key)
export function atlasLink(p: City) {
  const link = new URL('https://alreadylovedkids.com/globe/')
  link.search =
    'utm_source=do_you_remember&utm_medium=referral&utm_campaign=memory_bank&utm_content=free_book'
  if (matched(p)) link.hash = 'city/' + routes[p.key] + '/0'
  return link.href
}
export function invitation(p: City, t?: Card) {
  if (p.custom) return 'Do you remember what we used to do after school?'
  const questions: Record<string, string> = {
    'harare/bikes':
      'Do you remember Dairy Queen in Harare? If we rode our bikes there again, what would you order?',
    'harare/first-street': 'Do you remember First Street in Harare? What was our last stop before the movie?',
    'harare/saturday': 'Do you remember Saturday rugby in Harare? What sound takes you straight back?',
    'harare/luna': 'Do you remember Luna Park in Harare? Which ride would you go on first?',
    'lagos/gate':
      'Do you remember the snacks outside the school gate in Lagos? Which one would you buy today?',
    'mumbai/boats': 'Do you remember making paper boats in Mumbai when it rained? How far did yours get?',
    'toronto/hill': 'Do you remember going sledding in Toronto? Which hill felt like a mountain?',
  }
  if (t && questions[p.key + '/' + t.id]) return questions[p.key + '/' + t.id]
  return (
    'Do you remember growing up in ' +
    p.name +
    '? ' +
    (t?.ask ?? 'What’s one thing you can still see, hear or taste?')
  )
}
