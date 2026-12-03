/* "Four reasons teams test with Planetarium" (Trip.jsx): copy, positions and motion, from the Figma website file,
   section 437:2 "Why teams test: the trip on the horizon (rework, Dec 3)", frames 437:4, 437:169, 437:499, 437:829,
   437:994 (1440x900). Positions are the frames' own, in stage px. The motion follows the frames' notes and
   animation.md: the planet turns 360px per reason, and each reason plays once its frame has settled. */

import PATHS from './tripPaths.json'
import { arcU, seeded, typeTimes } from './tripEase.js'

export const ASSET = (f) => `/home/trip/${f}`

export const HEADING = 'Four reasons teams test with Planetarium'

/* ---- the horizon: one circle (radius 7200) whose top is the frames' rim, y = 640 + (x - 720)^2 / 14400 */
export const R = 7200
export const RIM0 = 640
export const CY = RIM0 + R
export const LIGHT_X = 960
/* the stations' world x: Behavior, Instant, Everyone, Always on (the light sits on the current one) */
export const STATIONS = [
  { name: 'Behavior', x: 960, w: 58 },
  { name: 'Instant', x: 1320, w: 46 },
  { name: 'Everyone', x: 1680, w: 60 },
  { name: 'Always on', x: 2040, w: 66 },
]

/* ---- the five frames ("beats"). The camera turns 360px per reason; the light marks the current station. */
export const CAM = [0, 0, 360, 720, 1080]
export const HERE = [0, 0, 1, 2, 3]
/* where each beat starts in the pin (P, hundredths of a screen), and the pin's length. A beat plays once it has
   held the reading line for 140 ms (animation.md 6.8); scrolling back goes back. */
export const AT = [-40, 70, 170, 270, 370]
export const PIN = 450
export const DWELL = 140
/* a station label takes the reader to its beat */
export const STATION_BEAT = [0, 2, 3, 4]

export const COPY = [
  {
    heading: 'Built on what people actually do',
    sub: 'Surveys and digital twins copy what people say. Behavioral twins start from what they posted and engaged with in public.',
    w: 644,
  },
  {
    heading: 'Answers in about a minute',
    sub: 'Ask while the work can still change. Then change it and run it again, as many times as it takes.',
    w: 536,
  },
  {
    heading: 'Your whole team can ask',
    sub: 'Type the question the way you’d say it in the meeting, then pick who should answer.',
    w: 520,
  },
  {
    heading: 'Fast enough for the small calls',
    sub: 'Test the subject line and the button copy, not only the launch. There’s no panel to book and no fieldwork to wait for.',
    w: 618,
  },
]
/* which copy block each beat shows (frames 1 and 2 share the first) */
export const COPY_OF = [0, 0, 1, 2, 3]

export const STATS = {
  comments: { value: '735M', count: 735, suffix: 'M', meaning: 'public comments recorded across the catalog' },
  speed: { value: '34 s', meaning: 'median run, and most finish within a minute' },
  audiences: { value: '19,032', meaning: 'audiences ready to answer' },
  cost: { value: '$33', count: 33, prefix: '$', meaning: 'for a 10-question study on five audiences, on Starter' },
}

export const SAID_LABEL = 'What people tell a survey'
export const SAID = [
  { quote: '“I’d definitely buy that.”', w: 166 },
  { quote: '“Price doesn’t matter to me.”', w: 198 },
  { quote: '“I always read the label.”', w: 174 },
]
export const CAPTION = 'Illustration. Each dot stands for a public comment, grouped by topic.'

/* the topic clusters: stage box of each sprite (x, y, w, h), and its sparks */
export const CLUSTERS = [
  { id: 'recipe', box: [476, 138, 500, 412], sparks: [604, 256, 190, 204] },
  { id: 'technique', box: [558, 66, 786, 316], sparks: [922, 170, 328, 116] },
  { id: 'reaction', box: [1070, 166, 366, 394], sparks: [1138, 264, 150, 216] },
  { id: 'swap', box: [616, 358, 614, 262], sparks: [868, 450, 170, 174] },
]
export const LINKS = [724, 226, 532, 258]
export const DUST = { x: -480, y: 628, w: 3480, h: 632 }
/* the pills' colours: aqua, blue, teal (fill tint, text) */
export const TINT = {
  aqua: { c: '46,200,255', text: '#77dbff' },
  blue: { c: '94,171,255', text: '#96c8ff' },
  teal: { c: '34,211,197', text: '#6ee7d6' },
}
export const TOPICS = [
  { label: 'Recipe requests', x: 664, y: 232, w: 112, tint: 'aqua' },
  { label: 'Cooking techniques', x: 938, y: 136, w: 132, tint: 'blue' },
  { label: 'Dish reactions', x: 1200, y: 270, w: 102, tint: 'teal' },
  { label: 'Ingredient substitutions', x: 868, y: 560, w: 154, tint: 'blue' },
]

/* frame 2: one audience forms where the topics pour together */
export const NODE = [960, 622]
export const AUDIENCE = { name: 'Home cooking and recipes', count: '40,857 people' }

/* frame 3: the question goes out, the answer comes back */
export const QUESTION = 'Would this change what you buy?'
export const ANSWER = {
  value: '36%',
  meaning: 'said maybe, if it really tastes the same',
  split: [
    { label: 'maybe, if it really tastes the same', pct: 36, w: 102, fill: '#4fd1ff' },
    { label: 'yes, I’d switch', pct: 24, w: 70, fill: 'rgba(255,255,255,0.32)' },
    { label: 'no, I’d keep buying', pct: 23, w: 66, fill: 'rgba(255,255,255,0.22)' },
    { label: 'I don’t believe the claim', pct: 17, w: 48, fill: 'rgba(255,255,255,0.14)' },
  ],
  confidence: 'Medium confidence',
  recommendation: 'Publish it as is.',
}
export const TIMER = { seconds: 34 }

/* frame 4: the team, each arriving as a comet with the question they'd bring */
export const TEAM = [
  { id: 'brand', name: 'Brand and marketing', x: 680, y: 296, ptr: '#4fd1ff', tag: '#0b6a8a', tw: 134, q: 'Which of our two ads makes people stop scrolling?', qx: 692, qy: 340, qw: 332 },
  { id: 'product', name: 'Product and growth', x: 1040, y: 190, ptr: '#5eabff', tag: '#1f5fb8', tw: 128, q: 'What is the most they would pay?', qx: 1052, qy: 234, qw: 230 },
  { id: 'research', name: 'Research and insights', x: 1050, y: 356, ptr: '#22d3c5', tag: '#0d7068', tw: 142, q: 'Which of our results is still too close to call?', qx: 1062, qy: 400, qw: 290 },
]
export const AGENCY = { name: 'Agencies', x: 1076, y: 500, ptr: '#e6e6e6', stroke: '#0e0e0e', tag: '#2c3038', tw: 68 }
export const PROMPT = 'Which of three concepts wins every one of the client’s audiences?'
export const COMPOSER = { x: 690, y: 476, w: 540, h: 126, test: 'Concepts', groups: '12 audience groups', status: 'ready to answer', pick: 'Pick audience' }

/* frame 5: tests rise all week, big and small */
export const TESTS = [
  { label: 'Subject line', x: 636, y: 430, w: 88, tint: 'aqua' },
  { label: 'The big launch', x: 882, y: 302, w: 102, tint: 'blue' },
  { label: 'Button copy', x: 1150, y: 422, w: 88, tint: 'teal' },
]
export const CTA = 'Start your free test'

/* ---- motion: each keyed element (data-k) is visible on some beats, with an entrance when it appears and a change
   when it stays. Times in ms from the beat's start (anchored elements wait for the planet to turn first).
   o opacity, x/y px, s scale, sx scaleX. c0: the camera at which the element sits at its frame spot (it rides the
   planet as it turns); copy has none. Curves are animation.md's (tripMotion.js EASE). */
const pop = (at, s = 0.9, dur = 300) => ({ at, dur, e: 'popSoft', s, od: 160 })
const rise = (at, y = 8, dur = 500) => ({ at, dur, e: 'out', y, od: Math.min(dur, 400) })
const fade = (at, dur = 400) => ({ at, dur, e: 'fadeIn' })

const K = {}
// copy: the eyebrow stays; each heading reveals up through its line (--ease-reveal 800 ms), the sub follows
K.eyebrow = { on: { 0: { in: rise(0, 8, 600) }, 1: {}, 2: {}, 3: {}, 4: {} } }
COPY.forEach((_, i) => {
  const beats = COPY_OF.map((c, b) => (c === i ? b : -1)).filter((b) => b >= 0)
  K[`h${i}`] = { on: Object.fromEntries(beats.map((b) => [b, { in: { at: 80, dur: 800, e: 'reveal', y: 58, od: 300 } }])), out: { dur: 240, y: -10 } }
  K[`sub${i}`] = { on: Object.fromEntries(beats.map((b) => [b, { in: rise(260, 8, 600) }])), out: { dur: 200 } }
})
K.said = { on: { 0: { in: rise(420) } }, out: { dur: 240 } }
SAID.forEach((_, i) => { K[`said${i}`] = { on: { 0: { in: rise(500 + i * 80) } } } })
// pen strikes: --ease-pen, 0.42 s + width / 1600, 140 ms apart
SAID.forEach((s, i) => { K[`strike${i}`] = { on: { 0: { in: { at: 1000 + i * 140, dur: Math.round(420 + (s.w - 24) / 1.6), e: 'pen', sx: 0, od: 1 } } } } })
K.comments = { on: { 1: { in: rise(300) } }, out: { dur: 240 }, life: 1700 }
K.speed = { on: { 2: { in: rise(300) } }, out: { dur: 240 } }
K.audiences = { on: { 3: { in: rise(300) } }, out: { dur: 240 } }
K.cost = { on: { 4: { in: rise(300) } }, out: { dur: 240 }, life: 1300 }
K.cta = { on: { 4: { in: rise(700) } }, out: { dur: 200 } }
K.caption = { on: { 0: { in: fade(1400, 600) }, 1: {} }, out: { dur: 240 } }

// frame 1: the topics gather, then their names pop in
CLUSTERS.forEach((c, i) => {
  K[`cl${i}`] = { c0: 0, on: { 0: { in: { at: i * 120, dur: 1100, e: 'out', s: 0.96, od: 900 } }, 1: { o: 0.45, chg: { dur: 1400, e: 'flight' } } }, out: { dur: 360 } }
})
K.links = { c0: 0, on: { 0: { in: fade(700, 700) }, 1: { o: 0.13, chg: { dur: 600 } } }, out: { dur: 300 } }
TOPICS.forEach((_, i) => { K[`topic${i}`] = { c0: 0, on: { 0: { in: pop(600 + i * 80) } }, out: { dur: 220 } } })

// frame 2: the pour (canvas), then the faces pop where it lands and the card rises under them
K.pour = { c0: 0, on: { 1: { in: { at: 0, dur: 1, od: 1 } } }, out: { dur: 360 }, life: 2400 }
K.nodeGlow = { c0: 0, on: { 1: { in: fade(1250, 400) }, 2: {} }, out: { dur: 300 } }
K.ripple = { c0: 0, on: { 1: { in: { at: 1250, dur: 1, od: 1 } } }, out: { dur: 300 }, life: 1500 }
;[0, 1, 2].forEach((i) => { K[`face${i}`] = { c0: 0, on: { 1: { in: { at: 1200 + i * 60, dur: 360, e: 'back', s: 0.6, od: 160 } }, 2: { in: { at: i * 60, dur: 360, e: 'back', s: 0.6, od: 160 } } }, out: { dur: 260 } } })
K.card = { c0: 0, on: { 1: { in: rise(1420) } }, out: { dur: 220 } }

// frame 3: typed question, the dive, a beat of stillness, the answer's comet, then the card
const DIVE = { type: 300, dive: 1290, still: 1890, back: 2010, land: 3210 }
export const T3 = DIVE
K.nodeLabel = { c0: 360, on: { 2: { in: fade(120, 400) } }, out: { dur: 220 } }
K.asked = { c0: 360, on: { 2: { in: rise(0, 6, 400) } }, out: { dur: 240 }, life: 1400 }
K.ask = { c0: 360, on: { 2: { in: { at: 0, dur: 1, od: 1 } } }, out: { dur: 320 }, life: DIVE.land + 900 }
K.timer = { c0: 360, on: { 2: { in: rise(DIVE.back, 6, 300) } }, out: { dur: 220 }, life: DIVE.land - DIVE.back + 400 }
K.timerDone = { lead: true, on: { 2: { in: fade(DIVE.land, 240) } } }
K.answer = { c0: 360, on: { 2: { in: pop(DIVE.land, 0.96, 320) } }, out: { dur: 240 } }
K.split = { lead: true, on: { 2: { in: { at: DIVE.land + 140, dur: 600, e: 'out', sx: 0, od: 1 } } } }
K.rec = { lead: true, on: { 2: { in: fade(DIVE.land + 440, 300) } } }

// when each typed line appears, from its element's start (data-type)
export const TYPE = {
  asked: { at: DIVE.type, times: typeTimes(QUESTION, 31) },
  composer: { at: 240, times: typeTimes(PROMPT, 37) },
}
TEAM.forEach((m, i) => { TYPE[`q_${m.id}`] = { at: 140, times: typeTimes(m.q, 41 + i) } })
const typed = (key) => TYPE[key].at + TYPE[key].times[TYPE[key].times.length - 1]

// frame 4: the box, then the team arrives one comet at a time; each types its question, then sends it down
export const T4 = { first: 260, gap: 300, travel: 900, typeLag: 260, agency: 3300 }
K.composer = { c0: 720, on: { 3: { in: rise(0, 8, 500) } }, out: { dur: 260 }, life: T4.agency + 2400 }
K.teams = { c0: 720, on: { 3: { in: { at: 0, dur: 1, od: 1 } } }, out: { dur: 320 }, life: 5200 }
TEAM.forEach((m, i) => {
  const arrive = T4.first + i * T4.gap + T4.travel
  K[`cur_${m.id}`] = { c0: 720, on: { 3: { in: pop(arrive - 40, 0.8, 240) } }, out: { dur: 220 } }
  K[`q_${m.id}`] = { c0: 720, on: { 3: { in: { at: arrive + 120, dur: 300, e: 'out', s: 0.96, od: 200 } } }, out: { dur: 220 }, life: 2000 }
})
K.cur_agency = { c0: 720, on: { 3: { in: pop(T4.agency, 0.8, 240) } }, out: { dur: 220 } }
TYPE.composer.at = T4.agency + 240
/* when each team's question has been typed and goes down into the box (canvas), from the beat's start */
export const SENT = TEAM.map((m, i) => T4.first + i * T4.gap + T4.travel + 120 + typed(`q_${m.id}`))

// frame 5: the week's tests rise along the horizon; the named ones pop their pill at the top of their arc
export const T5 = { first: 120, gap: 64, named: [1500, 1800, 2100] }
/* the week's tests (Figma frame 5's seed): x0, x1, height, colour, brightness, how far it got (running ones stop) */
const rj = seeded(512)
export const ARCS = PATHS.arcs.map(([x0, x1, h, c, I, frac], i) => ({
  x0, x1, h, c, I, frac, st: Math.round(T5.first + i * T5.gap + (rj() - 0.5) * 40), dur: Math.round(700 + 700 * Math.min(1, (x1 - x0) / 150)),
})).concat(PATHS.labelled.map(([x0, x1, h], j) => ({ x0, x1, h, c: 4, I: 1.1, frac: 1, st: T5.named[j], dur: 1300, named: j })))
/* the running tests' heads, where they stopped (a slow pulse, CSS) */
const rimY = (x) => RIM0 + (x - 720) ** 2 / 14400
export const RUNNING = ARCS.filter((a) => a.frac < 1).map((a) => {
  const p = a.frac, x = a.x0 + (a.x1 - a.x0) * p
  const y = rimY(a.x0) + (rimY(a.x1) - rimY(a.x0)) * p - 4 * a.h * p * (1 - p)
  return { x, y, c: a.c, at: Math.round(a.st + a.dur * arcU(p)) }
})
K.arcs = { c0: 1080, on: { 4: { in: { at: 0, dur: 1, od: 1 } } }, out: { dur: 320 }, life: 4800 }
TESTS.forEach((_, i) => { K[`test${i}`] = { c0: 1080, on: { 4: { in: pop(T5.named[i] + 620) } }, out: { dur: 220 } } })
RUNNING.forEach((h, i) => { K[`run${i}`] = { c0: 1080, on: { 4: { in: fade(h.at, 240) } }, out: { dur: 200 } } })

// the station labels ride the rim; frame 2's card takes the place of Behavior's
STATIONS.forEach((_, i) => { K[`st${i}`] = { station: i, on: Object.fromEntries([0, 1, 2, 3, 4].filter((b) => !(i === 0 && b === 1)).map((b) => [b, { in: fade(i === 0 && b === 2 ? 0 : 200, 500) }])), out: { dur: 240 } } })

export { K }
