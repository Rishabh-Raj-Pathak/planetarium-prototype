/* "Four reasons: the trip" (Trip.jsx), the landing page's fifth section. Figma website file 4niVRUV3fHhFLSLKdkE3Nt,
   section 437:2 (Dec 2): frames 437:4 (behavior, posts cluster) 437:169 (behavior, audience forms) 437:499 (instant,
   answers land) 437:829 (everyone, team asks) 437:994 (always on, small calls).

   Every position here is the Figma frame's (1280x900). The section pins for 6.4 screens of scroll and the camera moves
   right along one track; P below is the scroll inside the pin, in hundredths of a screen (0 to PIN). Each element sits
   at its Figma spot when the camera is at that frame's camera (c0), and the tracks move it from there: dx, dy (px),
   s (scale), o (opacity), each a list of [P, value, ease into this key].

   The frames' cameras come from their star layer (0.15x): 0, 726, 1326, 2080. (Frame 2's stars sit 4px over from
   frame 1's, a 26px drift; it is left out so the ring in frame 1 and the audience in frame 2 are the same spot.) */

export const ASSET = (f) => `/home/trip/${f}`
export const PIN = 640

export const HEADING = 'Four reasons teams test with Planetarium'
export const WORDS = ['Behavior', 'Instant', 'Everyone', 'Always on']

// the subhead under each word (437:155 / 437:650 / 437:980 / 437:1145)
export const COPY = [
  'Every audience is built from what 100+ real people post and react to, so answers look like the market.',
  'Answers land in about a minute, so you can ask before anything ships.',
  'Anyone on the team can type a question in plain English and pick an audience.',
  'No panel to book and no fieldwork to wait for, so the small calls get tested too.',
]

// which stop the nav shows as current (it changes halfway through each trip between stops)
export const stopOf = (p) => (p < 206 ? 0 : p < 366 ? 1 : p < 516 ? 2 : 3)
// where each stop has settled, in P (the progress nav glides here)
export const STOP_AT = [150, 334, 476, 630]

// the camera, in world px
export const CAM = [[0, 0], [176, 0], [236, 726, 'travel'], [340, 726], [392, 1326, 'travel'], [486, 1326], [546, 2080, 'travel']]
// the word row follows the stops: which word is current, as a fraction between stops
export const WORD_AT = [[176, 0], [236, 1, 'travel'], [340, 1], [392, 2, 'travel'], [486, 2], [546, 3, 'travel']]

// topics 438:2 and the clusters they label: centre, spread, colour (particles), label colour, fill tint
export const TOPICS = [
  { label: 'Recipe requests', x: 584, y: 292, c: [46, 200, 255], text: '#77dbff', cx: 648, cy: 384, sx: 64, sy: 46 },
  { label: 'Cooking techniques', x: 854, y: 224, c: [94, 171, 255], text: '#96c8ff', cx: 912, cy: 300, sx: 74, sy: 42 },
  { label: 'Dish reactions', x: 1074, y: 338, c: [124, 131, 255], text: '#aaaeff', cx: 1124, cy: 420, sx: 66, sy: 44 },
  { label: 'Ingredient substitutions', x: 762, y: 582, c: [178, 45, 255], text: '#cd77ff', cx: 840, cy: 520, sx: 70, sy: 38 },
]
// public posts 438:11
export const POSTS = [
  { quote: 'Made the 20 minute ragu. Keeper.', meta: '2.1k reactions', x: 1004, y: 226 },
  { quote: 'Any swap for buttermilk that still works?', meta: '84 replies', x: 954, y: 560 },
]

// the answer ruler 441:56 (at 560,540): 28 of 30 answers, [x, y, would pay], in the order they land
export const ANSWERS = [[84,84,1],[104,84,1],[124,84,0],[124,70,1],[144,84,0],[144,70,1],[164,84,0],[164,70,1],[164,56,1],[184,84,1],[184,70,0],[184,56,1],[204,84,1],[204,70,0],[204,56,1],[204,42,0],[224,84,1],[224,70,1],[224,56,0],[244,84,1],[244,70,0],[264,84,1],[264,70,0],[284,84,1],[304,84,1],[344,84,0],[384,84,0],[444,84,1]]
export const RULER_TICKS = Array.from({ length: 13 }, (_, i) => ({ x: i * 50, major: i % 3 === 0, label: i % 3 === 0 ? `${Math.floor(i / 12)}:${String((i * 5) % 60).padStart(2, '0')}` : null }))
export const QUESTION = 'Would you pay $12 a month for meal plans?'

// the team 442:39 / 442:46 / 442:51. Sam asks the question Instant just answered.
export const TEAM = [
  { id: 'sam', name: 'Sam', role: 'Founder', tag: '#681f93', ptr: '#B22DFF', x: 634, y: 282, draft: QUESTION, dxr: 646, dyr: 324 },
  { id: 'leo', name: 'Leo', role: 'Design', tag: '#4b4e93', ptr: '#7C83FF', x: 950, y: 368, draft: 'Does this logo feel premium?', dxr: 962, dyr: 410 },
  { id: 'priya', name: 'Priya', role: 'Growth', tag: '#207493', ptr: '#2EC8FF', x: 886, y: 518 },
]
export const PROMPT = 'Which headline makes the offer clearer?'

// a week of small calls 442:71 / 442:106
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => ({ d, x: 618 + i * 96, on: i < 5 }))
export const TESTS = [
  { kind: 'Copy', name: 'Email subject line', note: 'Version B gets more opens', x: 536, y: 548 },
  { kind: 'Copy', name: 'Button label', note: 'Start free wins', x: 664, y: 440 },
  { kind: 'Pricing', name: '$12 a month', note: '61% would pay', x: 756, y: 548 },
  { kind: 'Ads', name: 'Story ad', note: '66% would tap', x: 856, y: 440 },
  { kind: 'Website', name: 'The big launch', note: 'Ready to ship', x: 948, y: 548, launch: true },
]
// last week: [dot x, dot alpha, past test alpha or null]
export const LAST_WEEK = [[138, 0.12, 0.14], [234, 0.17, 0.2], [330, 0.22, null], [426, 0.27, 0.32], [522, 0.32, 0.38]]

/* ---- the choreography
   Entrances decelerate, exits accelerate and are shorter; a stop's copy leaves before the next one writes in, and
   nothing of a stop is left on screen when the camera sets off for the next. */
const day = (i) => 552 + i * 8 // Mon..Fri light up one after another
const leave = (a) => [[a, 1], [a + 12, 0, 'accel']] // a stop's things going as the camera sets off
const rise = (a, b, d = 8) => [[a, d], [b, 0, 'out']]
export const K = {
  // fixed: one subhead per stop
  copy0: { o: [[172, 1], [184, 0, 'accel']], dy: [[172, 0], [184, -6, 'accel']] },
  copy1: { o: [[212, 0], [236, 1, 'fadeIn'], [336, 1], [348, 0, 'accel']], dy: [[212, 8], [236, 0, 'out'], [336, 0], [348, -6, 'accel']] },
  copy2: { o: [[372, 0], [394, 1, 'fadeIn'], [484, 1], [496, 0, 'accel']], dy: [[372, 8], [394, 0, 'out'], [484, 0], [496, -6, 'accel']] },
  copy3: { o: [[526, 0], [548, 1, 'fadeIn']], dy: rise(526, 548) },
  cta: { o: [[592, 0], [606, 1, 'fadeIn']], dy: rise(592, 606, 10) },
  nav: { o: [[-30, 0], [0, 1, 'fadeIn']], dy: rise(-30, 0, 10) },

  // Behavior (frame 1, camera 0): the clusters drift in, their pills fade in one by one, two posts show what's in them
  topic0: { c0: 0, o: [[-40, 0], [-8, 1, 'fadeIn'], [70, 1], [104, 0.32, 'settle'], [124, 0.32], [146, 0, 'accel']] },
  topic1: { c0: 0, o: [[-28, 0], [4, 1, 'fadeIn'], [70, 1], [104, 0.32, 'settle'], [124, 0.32], [146, 0, 'accel']] },
  topic2: { c0: 0, o: [[-16, 0], [16, 1, 'fadeIn'], [70, 1], [104, 0.32, 'settle'], [124, 0.32], [146, 0, 'accel']] },
  topic3: { c0: 0, o: [[-4, 0], [28, 1, 'fadeIn'], [70, 1], [104, 0.32, 'settle'], [124, 0.32], [146, 0, 'accel']] },
  post0: { c0: 0, o: [[18, 0], [38, 1, 'fadeIn'], [62, 1], [76, 0, 'accel']], dy: [[18, 6], [38, 0, 'out'], [62, 0], [76, -6, 'accel']] },
  post1: { c0: 0, o: [[30, 0], [50, 1, 'fadeIn'], [62, 1], [76, 0, 'accel']], dy: [[30, 6], [50, 0, 'out'], [62, 0], [76, -6, 'accel']] },
  wait: { c0: 0, o: [[0, 1], [92, 1], [100, 0, 'accel']] },
  // the audience forms (frame 2): faces pop in as the dots arrive, the card writes in
  halo: { c0: 0, o: [[88, 0], [118, 1, 'fadeIn'], [170, 1], [190, 0, 'settle']] },
  band: { c0: 0, o: [[84, 0], [116, 1, 'fadeIn'], [170, 1], [190, 0, 'settle']] },
  // the node rides the track to Instant (frame 3 has it at 416, camera 726: 146 on), then goes with Instant
  node: { c0: 0, dx: [[176, 0], [236, 146, 'travel']], o: [[90, 1], ...leave(340)] },
  face0: { o: [[94, 0], [100, 1]], s: [[94, 0.4], [104, 1, 'pop']] },
  face1: { o: [[100, 0], [106, 1]], s: [[100, 0.4], [110, 1, 'pop']] },
  face2: { o: [[106, 0], [112, 1]], s: [[106, 0.4], [116, 1, 'pop']] },
  card: { c0: 0, o: [[112, 0], [126, 1, 'fadeIn'], [172, 1], [184, 0, 'accel']], dy: rise(112, 126) },
  cardLine: { o: [[120, 0], [132, 1, 'fadeIn']] },

  // Instant (frame 3, camera 726): the question first, then the answers land as the playhead runs to 0:52; the
  // result shows once six have landed and firms up as the rest come in
  label: { c0: 726, o: [[230, 0], [246, 1, 'fadeIn'], ...leave(340)] },
  ruler: { c0: 726, o: [[226, 0], [244, 1, 'fadeIn'], ...leave(340)], dy: [[340, 0], [352, 6, 'accel']] },
  asked: { c0: 726, o: [[238, 0], [252, 1, 'fadeIn'], ...leave(340)], dy: [...rise(238, 252), [340, 0], [352, -6, 'accel']] },
  timer: { c0: 726, o: [[250, 0], [262, 1, 'fadeIn'], ...leave(340)] },
  result: { c0: 726, o: [[284, 0], [296, 1, 'fadeIn'], ...leave(340)], dy: [...rise(284, 296, 10), [340, 0], [352, -6, 'accel']] },

  // Everyone (frame 4, camera 1326): the box arrives on the track, the team joins one by one, Priya types
  composer: { c0: 1326, dy: rise(376, 400, 16), o: [[376, 0], [396, 1, 'fadeIn'], ...leave(486)] },
  cur_sam: { c0: 1326, dx: [[396, 56], [410, 0, 'travel']], dy: [[396, 40], [410, 0, 'travel']], o: [[396, 0], [402, 1], ...leave(486)] },
  draft_sam: { c0: 1326, s: [[406, 0.94], [416, 1, 'pop']], dy: rise(406, 416, 6), o: [[406, 0], [414, 1, 'fadeIn'], ...leave(486)] },
  cur_leo: { c0: 1326, dx: [[408, 64], [422, 0, 'travel']], dy: [[408, 44], [422, 0, 'travel']], o: [[408, 0], [414, 1], ...leave(486)] },
  draft_leo: { c0: 1326, s: [[418, 0.94], [428, 1, 'pop']], dy: rise(418, 428, 6), o: [[418, 0], [426, 1, 'fadeIn'], ...leave(486)] },
  // Priya's x follows the caret while she types (Trip motion adds it)
  cur_priya: { c0: 1326, dy: [[420, 52], [434, 0, 'travel']], o: [[420, 0], [426, 1], ...leave(486)] },
  pill: { c0: 1326, dy: rise(454, 466), o: [[454, 0], [466, 1, 'fadeIn'], ...leave(486)] },

  // Always on (frame 5, camera 2080): last week is already full, the days light Monday to Friday, a test pops above each
  last: { c0: 2080, o: [[520, 0], [546, 1, 'fadeIn']] },
  days: { c0: 2080, o: [[524, 0], [548, 1, 'fadeIn']] },
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`on${i}`, { c0: 2080, o: [[day(i) - 2, 0], [day(i) + 2, 1, 'fadeIn']] }])),
  ...Object.fromEntries(TESTS.map((t, i) => [`test${i}`, { c0: 2080, s: [[day(i), 0.9], [day(i) + 9, 1, 'pop']], dy: rise(day(i), day(i) + 9, 10), o: [[day(i), 0], [day(i) + 6, 1, 'fadeIn']] }])),
}

// the playhead, in ruler px (0:00 to 0:52 = 0 to 520)
export const PLAY = [[256, 0], [326, 520, 'sway']]

/* the lit thread (438:28 / 441:55 / 442:36 / 442:70): one stretch per stop, a gradient up to its head. World x = a
   frame's x + its camera. */
export const NODE_X = 1040 // the node's centre in frame 2 (996 + 44); it rides on with the node's dx
export const RULER_X = 1286 // the ruler's 0:00 (560 + 726)
export const LITS = [
  // behavior: from the screen's edge to the node, carried with it to Instant
  { o: [[78, 0], [124, 1, 'fadeIn'], [214, 1], [240, 0, 'settle']], g: 'linear-gradient(90deg, rgba(46,200,255,0) 0%, rgba(46,200,255,0.45) 70%, rgba(171,233,255,0.9))', rgb: '171,233,255' },
  // instant: from the node to the playhead
  { o: [[236, 0], [252, 1, 'fadeIn'], [340, 1], [352, 0, 'accel']], g: 'linear-gradient(90deg, rgba(46,200,255,0.2), rgba(94,171,255,0.9))', rgb: '94,171,255' },
  // everyone: to the box's left edge (640 + 1326)
  { o: [[366, 0], [390, 1, 'fadeIn'], [486, 1], [506, 0, 'settle']], head: [[370, 1500], [404, 1966, 'out']], g: 'linear-gradient(90deg, rgba(94,171,255,0), rgba(124,131,255,0.9))', rgb: '124,131,255' },
  // always on: to the day that has just lit (Friday ends at 1005 + 2080)
  { o: [[490, 0], [512, 1, 'fadeIn']], head: [[490, 1966], [day(0), 2701, 'travel'], ...[1, 2, 3, 4].map((i) => [day(i), 2701 + i * 96, 'out'])], g: 'linear-gradient(90deg, rgba(124,131,255,0), rgba(178,45,255,0.9))', rgb: '178,45,255' },
]
// when a light rides the head of the thread (only while it travels)
export const HEAD_ON = [[176, 236], [256, 326], [376, 404], [490, day(4)]]
