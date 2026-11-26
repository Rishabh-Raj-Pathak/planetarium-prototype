/* "What you get back", layout 4 "big questions" (Figma website file 4niVRUV3fHhFLSLKdkE3Nt, section 367:2).
   One entry per tab: the rail copy (live tab names, our questions), what goes on the stage, and the review.
   All four studies were run for Washed (getwashedaway.com); the photos are free-licence stand-ins graded in Figma.
   Positions are stage px (688x600 frame, inside its 1px border), copied from the frames. */

const P = '/home/wyb4/'
export const ASSET = (f) => P + f

// bar colours: [fill gradient stops, glow rgb] from the Figma bar exports (alt overview recipe)
const VIOLET = { c: ['rgba(178,45,255,0.5)', 'rgba(178,45,255,0.92)', '#C96CFF', '#F3DFFF'], g: '201,108,255' }
const ORANGE = { c: ['rgba(240,120,56,0.5)', 'rgba(240,120,56,0.92)', '#FF9E62', '#FFEADC'], g: '255,158,98' }
const TEAL = { c: ['rgba(34,211,197,0.5)', 'rgba(34,211,197,0.92)', '#64E0D6', '#DEF8F6'], g: '100,224,214' }
const GREEN = { c: ['rgba(0,212,146,0.5)', 'rgba(0,212,146,0.92)', '#39FFC1', '#D5FFF2'], g: '57,255,193' }
const BLUE = { c: ['rgba(47,128,255,0.5)', 'rgba(47,128,255,0.92)', '#6DA6FF', '#E0ECFF'], g: '109,166,255' }
const DIM = { c: ['#2C2E36', '#565864'], g: null, lit: 0.6 }

export const TABS = [
  {
    id: 'price',
    type: 'A price',
    question: 'Is my price right?',
    give: 'The idea in a sentence, and its price point',
    get: 'Who would buy at that price, who would want it cheaper, and why',
    creative: { kind: 'ads', cards: [{ x: 0, y: 0, w: 192, photo: 'photo-price.webp', ph: 240, caption: 'Wash Away 4-Pack: 4 bath tea bags plus 4 mini robe loofahs.', price: '$40', shop: true }] },
    card: {
      gap: 16,
      label: 'Recommended', side: 'High confidence',
      headline: 'Rework the pricing before launching.',
      why: 'Concept appeals for self-care treats, but the $40 price stalls purchases.',
      asked: 'Would you buy the Wash Away 4-Pack at $40?',
      chart: {
        kind: 'bars', gap: 8,
        rows: [
          { v: 41, label: 'Probably would not buy', w: 140, ...VIOLET },
          { v: 26, label: 'Definitely would not buy', w: 88, ...ORANGE },
          { v: 25, label: 'Probably would buy', w: 86, ...TEAL },
          { v: 8, label: 'Definitely would buy', w: 28, ...GREEN },
        ],
      },
      insight: { label: 'With 30% off for Black Friday', value: '33% to 56% would buy' },
    },
    review: { x: 25, y: 385, w: 208, corner: 'tl', anchor: 'creative', group: 'Hair styling and self-care', tint: '#77dbff', quote: 'It’s super cute for a self-care night, but forty whole dollars for four bath teas is definitely pushing it.' },
  },
  {
    id: 'offers',
    type: 'Two offers',
    question: 'Which offer sells more?',
    give: 'The ad as an image, a video or a post link, or just its copy',
    get: 'The split for every audience, the simulated comments, and the backlash risk',
    creative: {
      kind: 'ads',
      cards: [
        { x: 16, y: 0, w: 176, photo: 'photo-offers.webp', ph: 220, chip: 'Version A', chipIn: 'header', caption: 'Wash Away 4-Pack: 4 bath tea bags plus 4 mini robe loofahs. $40.', price: '$40', shop: true },
        { x: 0, y: 40, w: 176, photo: 'photo-offers.webp', ph: 220, chip: 'Version B', chipIn: 'image', caption: 'Black Friday: 30% off. Wash Away 4-Pack, $28, down from $40.', price: '$28', was: '$40', shop: true },
      ],
    },
    card: {
      gap: 20,
      label: 'Recommended', side: 'Medium confidence',
      headline: 'Version B is likely to get the stronger response.',
      why: 'Favored at first glance, but both versions face pushback on price per use.',
      asked: 'Which ad would you tap to buy?',
      chart: {
        kind: 'tanks',
        cols: [
          { v: 80, name: 'Version B', sub: 'Black Friday, $28', lead: true, fill: 134, empty: ['tank-b-empty.svg', 30], lit: ['tank-b-lit.svg', 126] },
          { v: 20, name: 'Version A', sub: 'Full price, $40', lead: false, fill: 34, empty: ['tank-a-empty.svg', 130], lit: ['tank-a-lit.svg', 26] },
        ],
      },
    },
    review: { x: 51, y: 445, w: 208, corner: 'br', anchor: 'card', group: 'Self-care and relatable humor', tint: '#77dbff', quote: 'Forty bucks is definitely a splurge when you’ve got a household to run.' },
  },
  {
    id: 'ads',
    type: 'Two ads',
    question: 'Which ad stops the scroll?',
    give: 'The ad as an image, a video or a post link, or just its copy',
    get: 'The split for every audience, the simulated comments, and the backlash risk',
    creative: {
      kind: 'ads',
      cards: [
        { x: 16, y: 0, w: 176, photo: 'photo-ads-b.webp', ph: 220, chip: 'Version B', chipIn: 'header', caption: 'No microplastics, no synthetic fillers, no glitter. Just a clean soak.', url: 'getwashedaway.com' },
        { x: 0, y: 40, w: 176, photo: 'photo-ads-a.webp', ph: 220, chip: 'Version A', chipIn: 'image', caption: 'Wash away what’s weighing on you. A bath ritual made for real life.', url: 'getwashedaway.com' },
      ],
    },
    card: {
      gap: 20,
      label: 'Recommended', side: 'Low confidence',
      headline: 'Version A leans ahead, too close to name a winner.',
      why: 'A version needs 68% or more to be called the winner. Test both live.',
      asked: 'Which ad would make you stop scrolling?',
      chart: {
        kind: 'bars', gap: 12, title: 'The answers', tick: 232, legend: 'A version needs 68% to win',
        rows: [
          { v: 65, label: 'Version A: Wash away what’s weighing on you', w: 222, ...BLUE },
          { v: 35, label: 'Version B: No microplastics, no glitter', w: 118, ...DIM },
        ],
      },
    },
    review: { x: 325, y: 445, w: 240, corner: 'tr', anchor: 'card', group: 'Beauty and home shopping', tint: '#77dbff', quote: 'Anything about glowing skin and self care catches my eye for a second, but without someone trying it out it’s easy to just scroll past.' },
  },
  {
    id: 'site',
    type: 'A website',
    question: 'Why don’t visitors buy?',
    give: 'Your site’s URL, who’s visiting, and what you want them to do',
    get: 'A score out of 100, how every visit ended, and what to fix first',
    creative: { kind: 'site' },
    card: {
      gap: 20,
      label: 'Fix first', side: '8 of 20 visitors said so',
      headline: 'Unclear sleep benefits and real efficacy.',
      why: 'No one bought, and 4 of 20 might come back.',
      asked: 'How did each visit end?',
      chart: {
        kind: 'donut', title: 'How visits ended', centre: '0 of 20', centreSub: 'bought',
        legend: [
          { label: 'Might come back', value: '4 of 20', color: '#9e71ff', sw: 'sw-0.svg' },
          { label: 'Not for them', value: '15 of 20', color: '#b5b5b5', sw: 'sw-1.svg' },
          { label: 'Gave up', value: '1 of 20', color: '#ff9954', sw: 'sw-2.svg' },
        ],
        // baked 2x renders of the three arcs, placed where their SVG boxes sat (196 donut box)
        arcs: [
          { src: 'arc-0.webp', x: 86.31, y: -8.95, w: 113.24, h: 94.98 },
          { src: 'arc-1.webp', x: -9, y: -3.54, w: 214, h: 208.55 },
          { src: 'arc-2.webp', x: 57.94, y: -8.95, w: 51.76, h: 47.05 },
        ],
      },
    },
    review: { x: 25, y: 197, w: 208, corner: 'tl', anchor: 'creative', group: 'Might come back', tint: '#7c83ff', quote: 'I never got a straight answer on whether one tea bag fills a whole tub.' },
  },
]

// the 11 sky pixels of the 1280 frame (x, y, opacity)
export const SKY = [[40, 316, 0.2], [150, 840, 0.32], [1222, 690, 0.32], [796, 872, 0.2], [1042, 862, 0.2], [566, 880, 0.12], [520, 878, 0.2], [726, 866, 0.5], [354, 876, 0.5], [1190, 854, 0.32], [60, 516, 0.12]]
// pixels inside the donut box
export const DONUT_STARS = [[150, 168], [158, 152], [172, 138], [24, 140], [36, 158], [76, 12], [60, 20]]
