/* "What you get back", option 5 (Figma website file 4niVRUV3fHhFLSLKdkE3Nt, frame 486:1575, Dec 1).
   Left: four steps on a rail (the live tab name over our question; the open one adds a line on what it does).
   Right: the study as it looks in the product: the Data tab behind, faded and soft (a bake of 491:3 with the
   page-colour fades 491:193/194 as transparency, so the page's stars stay), the Overview card lifted in front of it
   (492:32), and what two people said, pinned to the card (495:93, 538:37).
   Only "Two offers" has its stage drawn so far (stage 491:2); the other steps get theirs as their states arrive in
   Figma. A step without a stage can't be opened yet, and the turn timer only steps between steps that have one.
   Stage px: the 862x600 stage of 491:2, whose left edge sits 498 in from the column's left. */

const P = '/home/wyb5/'
export const ASSET = (f) => P + f

// bar fills from the card's export (blue = Version B's share, pink = Version A's)
const BLUE = { fill: 'linear-gradient(90deg, rgba(94,171,255,0.5) 0%, rgba(94,171,255,0.92) 50%, #96c9ff 88%, #e8f2ff 100%)', glow: '168,140,255' }
const PINK = { fill: 'linear-gradient(90deg, rgba(237,138,242,0.4) 0%, rgba(237,138,242,0.72) 50%, rgba(242,178,247,0.82) 88%, rgba(252,232,252,0.86) 100%)', glow: '237,138,242' }

export const TABS = [
  { id: 'price', type: 'A price', question: 'Is my price right?' },
  {
    id: 'offers',
    type: 'Two offers',
    question: 'Which offer sells more?',
    desc: 'Send both versions. See which one more people would buy, and why it wins.',
    stage: {
      dash: true, // the Data tab behind the card
      card: {
        x: 76, y: 36, w: 452,
        asked: 'Which ad would you tap to buy?',
        headline: 'The Black Friday ad wins the tap.',
        versions: [
          {
            id: 'b', win: true, name: 'Version B', what: 'Black Friday discount', v: 80, label: 'would tap to buy',
            ad: { tag: '30% OFF', price: '$28', was: '$40' },
            // 161 track: fill 129, empty dots 18 wide at 135, lit dots 122 wide at 4 (Figma 496:65)
            bar: { w: 129, empty: ['b-empty.svg', 135, 18], lit: ['b-lit.svg', 122], ...BLUE },
          },
          {
            id: 'a', name: 'Version A', what: 'Full price', v: 20, label: 'would tap to buy',
            ad: { price: '$40' },
            bar: { w: 32, empty: ['a-empty.svg', 38, 118], lit: ['a-lit.svg', 22], ...PINK },
            stars: [[172, 12, 'lit'], [136, 28, 'dim'], [184, 60, 'mid']],
          },
        ],
        next: 'Lead with the Black Friday offer.',
      },
      // what people said, pinned to the card: the face on the bubble's lower-left corner (its small radius is the tail)
      quotes: [
        { x: 514, y: 101, w: 196, group: 'Self-care and relatable humor', quote: 'Forty bucks is a splurge.', face: 'face-humor.png', one: true },
        { x: 456, y: 511, w: 229, group: 'Mom beauty and self-care', quote: 'Feels like a little treat-yourself bundle.', face: 'face-mom.png' },
      ],
    },
  },
  { id: 'ads', type: 'Two ads', question: 'Which ad stops the scroll?' },
  { id: 'site', type: 'A website', question: 'Why don’t visitors buy?' },
]

export const FIRST = TABS.findIndex((t) => t.stage) // the step that's open when the section arrives

// the 11 sky pixels of the old 1280 frame, for phones (the desktop page has its own star sky)
export const SKY = [[40, 316, 0.2], [150, 840, 0.32], [1222, 690, 0.32], [796, 872, 0.2], [1042, 862, 0.2], [566, 880, 0.12], [520, 878, 0.2], [726, 866, 0.5], [354, 876, 0.5], [1190, 854, 0.32], [60, 516, 0.12]]
