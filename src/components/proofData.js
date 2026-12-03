/* "Called before the answers came in" (Proof.jsx): copy and places, all from the Figma website file (Desktop - 1
   frame 677:177 and the chapter frames in section 684:177, Dec 3). Every number comes from the live accuracy page by
   way of those frames. Places are 1x frame px in the 1440x900 frame.

   The visuals are the frames' own renders (render/proof_a.py, proof_bc.py), split into the layers the motion moves
   (same seeds, so every dot and strand sits where the Figma fills have it). LAYERS: [left, top, width, height]. */

export const ASSET = (f) => `/home/proof/${f}`

export const HEADING = 'Called before the answers came in'
export const SUBHEAD = 'Scored once, on tests it was never tuned on. The misses are published next to the hits.'
export const CTA = 'See every check'

export const CHAPTERS = [
  {
    id: 'ab',
    label: '1,500 A/B tests',
    w: 102, // the tab's width in the frame (its line's length)
    number: '87 in 100',
    meaning: 'right when it names a winner. A coin flip is right 50 times in 100.',
    source: '1,500 real headline A/B tests from the Upworthy archive, 2013 to 2015, none used to tune it.',
    caption: 'Each dot is one real A/B test, placed by how sure the call was.',
  },
  {
    id: 'amazon',
    label: 'Amazon’s October sale',
    w: 148,
    number: '1.5 points off',
    meaning: 'on average across six measures, forecast before Amazon’s October sale. The same AI prompted directly was 16.0 points off.',
    source: 'Forecast locked October 1 to 2, 2026. Real results from Numerator’s Prime Big Deal Days tracker, October 8.',
    caption: 'Each strand lands off its white mark by how far the forecast missed.',
  },
  {
    id: 'models',
    label: 'Six AI models',
    w: 88,
    number: '15 to 27% less error',
    meaning: 'than each of six AI models prompted directly, predicting the comments on 421 YouTube videos.',
    source: 'Gemini 3.8 Flash runs inside Planetarium. Planetarium had 15% less error than that model on its own.',
    caption: 'Distance from the center is how far off each one was.',
  },
]

// the renders' own region of the frame (each image fill covers it at 2x)
export const ART = { x: 560, y: 160, w: 860, h: 640 }

export const LAYERS = {
  aLine: [982, 216, 36, 508], aHaze: [618, 309, 765, 306],
  bBand: [873, 208, 14, 524], bNode: [597, 438, 59, 64],
  bLanes: [[605, 205, 542, 295], [605, 292, 542, 214], [604, 370, 544, 146], [604, 425, 544, 145], [605, 434, 542, 226], [605, 441, 542, 288]],
  cCore: [897, 385, 168, 170],
  cRings: [[693, 373, 574, 196], [648, 357, 664, 227], [647, 357, 666, 228], [641, 355, 678, 232], [615, 346, 730, 249], [597, 340, 767, 262], [591, 337, 779, 267]],
}

/* ---- A: 1,500 A/B tests (684:178). The axis runs 600 to 1360; the line where it names a winner is at 1000. */
export const A = {
  x0: 600, x1: 1360, line: 1000, cy: 470,
  lineLabel: { text: 'Sure enough to name a winner', x: 916, y: 196 },
  tags: [
    { key: 'held', text: '840 too close, held back', x: 612, y: 220 },
    { key: 'right', text: '575 right', x: 1160, y: 396 },
    { key: 'wrong', text: '85 wrong', x: 1030, y: 536 },
  ],
  less: { text: 'Less sure', x: 600, y: 744 },
  more: { text: 'More sure', right: 1360, y: 744 },
  axis: { x: 669, y: 752, w: 620 },
}

/* ---- B: Amazon's October sale (684:360). Each strand bundle leaves the locked forecast (the node), crosses the
   sale (x 880) and lands at x 1120, off its lane's white mark by (forecast - real) x 4 px. */
export const B = {
  node: [624, 470], sale: 880, land: 1120,
  lanes: [250, 338, 426, 514, 602, 690],
  ends: [248.8, 341.2, 422.0, 518.8, 612.8, 678.8],
  measures: [
    { label: 'Knew about the sale before buying', real: '91%', forecast: '91.3%' },
    { label: 'Placed 2 or more orders', real: '54%', forecast: '53.2%' },
    { label: 'Very or extremely satisfied with the deals', real: '55%', forecast: '56.0%' },
    { label: 'Compared prices at other stores', real: '55%', forecast: '53.8%' },
    { label: 'The sale was the main reason to shop', real: '35%', forecast: '32.3%' },
    { label: 'Bought holiday gifts', real: '20%', forecast: '22.8%' },
  ],
  mark: { x: 1119, y: 242, step: 88 },
  measureAt: { x: 1136, y: 233 },
  times: [
    { key: 'locked', text: 'Forecast locked, Oct 1 to 2', x: 600, y: 440, lit: true },
    { key: 'sale', text: 'The sale, Oct 6 to 7', x: 827, y: 192 },
    { key: 'real', text: 'Real results, Oct 8', x: 1069, y: 192 },
  ],
}

/* ---- C: six AI models (684:542). Rings tilted 0.34 around the sealed comments; radius = error x 12. Planetarium's
   ring is the inner one and the only lit one. `at` is each comet's angle in the still (degrees), `label` its place. */
export const C = {
  cx: 980, cy: 470, tilt: 0.34, perErr: 12,
  core: { text: '31,400 real comments, sealed', x: 898, y: 532 },
  models: [
    { name: 'Planetarium', error: '23.5%', err: 23.5, at: 92, label: [917, 580], me: true },
    { name: 'Gemini 3.1 Pro', error: '27.5%', err: 27.5, at: 208, label: [564, 409] },
    { name: 'Gemini 3.8 Flash', error: '27.6%', err: 27.6, at: 334, label: [1290, 413] },
    { name: 'Claude Opus 5.5', error: '28.1%', err: 28.1, at: 20, label: [1309, 501] },
    { name: 'GPT-5.6 Terra', error: '30.2%', err: 30.2, at: 150, label: [540, 524] },
    { name: 'Grok 4.7', error: '31.8%', err: 31.8, at: 262, label: [887, 312] },
    { name: 'DeepSeek V4 Pro', error: '32.3%', err: 32.3, at: 300, label: [1106, 326] },
  ],
  // the comets' canvas: just the rings' reach and a little glow
  box: { x: 560, y: 300, w: 860, h: 340 },
}

export const CAPTION_AT = { x: 600, y: 776 }

// everything the stage shows, decoded at idle so no entrance waits on a picture
export const FILES = [
  'a-full.webp', 'a-line.webp', 'a-haze.webp', 'b-band.webp', 'b-node.webp',
  ...[0, 1, 2, 3, 4, 5].map((i) => `b-lane${i}.webp`), 'c-core.webp', ...[0, 1, 2, 3, 4, 5, 6].map((i) => `c-ring${i}.webp`),
]
