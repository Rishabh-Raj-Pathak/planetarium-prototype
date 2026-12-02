/* "What you get back", option 5 (Figma website file 4niVRUV3fHhFLSLKdkE3Nt, frame 486:1575, Dec 1; the four tab
   states in section 571:64).
   Left: four steps on a rail (the live tab name over our question; the open one adds a line on what it does).
   Right: the study as it looks in the product: the Data tab behind, faded and soft (a bake of 491:3 with the
   page-colour fades 491:193/194 as transparency, so the page's stars stay; one bake per state, as only the breadcrumb
   changes), the Overview card lifted in front of it, and what two people said, pinned to the card.
   Each card shows its proof its own way (`proof.kind`): a price ladder (571:409), the two offers side by side (491:2),
   the winning ad in a feed with its stop rates (571:1506), the product page with where people left (571:2055).
   Stage px: the 862x600 stage, whose left edge sits 498 in from the column's left. */

const P = '/home/wyb5/'
export const ASSET = (f) => P + f

// bar fills from the card's export (blue = the winner's share, pink = the one it beat, grey = the rest)
const BLUE = { fill: 'linear-gradient(90deg, rgba(94,171,255,0.5) 0%, rgba(94,171,255,0.92) 50%, #96c9ff 88%, #e8f2ff 100%)', glow: '168,140,255' }
const PINK = { fill: 'linear-gradient(90deg, rgba(237,138,242,0.4) 0%, rgba(237,138,242,0.72) 50%, rgba(242,178,247,0.82) 88%, rgba(252,232,252,0.86) 100%)', glow: '237,138,242' }
const GREY = { fill: 'linear-gradient(90deg, rgba(255,255,255,0.06), rgba(255,255,255,0.16))' }

// the two people who answer in every study (faces from the same crops in each state)
const HUMOR = { x: 514, y: 101, group: 'Self-care and relatable humor', face: 'face-humor.png', one: true }
const MOM = { x: 456, y: 511, w: 229, group: 'Mom beauty and self-care', face: 'face-mom.png' }

export const TABS = [
  {
    id: 'price',
    type: 'A price',
    question: 'Is my price right?',
    desc: 'Ask what people would pay. See where the price stops feeling worth it, and who walks away.',
    stage: {
      dash: 'dash-price',
      card: {
        x: 76, y: 36, w: 452,
        asked: 'What would you pay for the Wash Away 4-Pack?',
        headline: '$32 sells. At $40, most people walk away.',
        // 572:204: one row per price; the sweet spot lit (572:229), your price in pink (572:277)
        proof: {
          kind: 'ladder',
          rows: [
            { price: '$28', v: 82, bar: { w: 174, lit: ['price-lit-28.svg', 166], ...GREY } },
            { price: '$32', sub: 'Sweet spot', win: true, v: 74, bar: { w: 157, lit: ['price-lit-32.svg', 149], ...BLUE } },
            { price: '$36', v: 48, bar: { w: 102, lit: ['price-lit-36.svg', 94], ...GREY } },
            { price: '$40', sub: 'Your price', bright: true, v: 22, bar: { w: 47, lit: ['price-lit-40.svg', 39], ...PINK } },
          ],
          empty: 'price-empty.svg',
          note: 'would buy at this price',
        },
        next: 'Launch at $32, not $40.',
      },
      quotes: [
        { ...HUMOR, w: 196, quote: 'At $40 I’d wait for a sale.' },
        { ...MOM, quote: '$32 feels like a treat I can justify.' },
      ],
    },
  },
  {
    id: 'offers',
    type: 'Two offers',
    question: 'Which offer sells more?',
    desc: 'Send both versions. See which one more people would buy, and why it wins.',
    stage: {
      dash: 'dash', // the Data tab behind the card
      card: {
        x: 76, y: 36, w: 452,
        asked: 'Which ad would you tap to buy?',
        headline: 'The Black Friday ad wins the tap.',
        proof: {
          kind: 'versions',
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
        },
        next: 'Lead with the Black Friday offer.',
      },
      // what people said, pinned to the card: the face on the bubble's lower-left corner (its small radius is the tail)
      quotes: [
        { ...HUMOR, w: 196, quote: 'Forty bucks is a splurge.' },
        { ...MOM, quote: 'Feels like a little treat-yourself bundle.' },
      ],
    },
  },
  {
    id: 'ads',
    type: 'Two ads',
    question: 'Which ad stops the scroll?',
    desc: 'Show both ads in a real feed. See which one people stop on, and what they feel.',
    stage: {
      dash: 'dash-ads',
      card: {
        x: 76, y: 36, w: 452,
        asked: 'Which ad would make you stop scrolling?',
        headline: 'The routine video stops twice as many people.',
        // 573:204: the winning ad as it ran in the feed, and how many stopped on each
        proof: {
          kind: 'feed',
          post: { brand: 'washed.', meta: 'Sponsored', length: '0:15', caption: 'My 30-second Sunday reset' },
          label: 'Stopped to watch',
          rates: [
            { win: true, name: 'Version B', what: 'Routine video', thumb: 'ads-video.webp', v: 68, bar: { w: 143, lit: ['ads-lit-b.svg', 135], ...BLUE } },
            { name: 'Version A', what: 'Product shot', thumb: 'ads-thumb-a.webp', v: 31, bar: { w: 65, lit: ['ads-lit-a.svg', 57], ...PINK } },
          ],
          empty: 'ads-empty.svg',
          note: 'Watched 2.4s on average, vs 0.9s',
        },
        next: 'Run the routine video first.',
      },
      quotes: [
        { ...HUMOR, w: 196, quote: 'It felt like a friend’s post, not an ad.' },
        { ...MOM, quote: 'I scrolled right past the product shot.' },
      ],
    },
  },
  {
    id: 'site',
    type: 'A website',
    question: 'Why don’t visitors buy?',
    desc: 'Send people through your site. See where they hesitate, and what stops the sale.',
    stage: {
      dash: 'dash-site',
      card: {
        x: 76, y: 36, w: 452,
        asked: 'Would you buy the Wash Away 4-Pack here?',
        headline: 'Hidden shipping costs stop the sale.',
        // 574:204: the product page in a browser, pinned where people left
        proof: {
          kind: 'site',
          url: 'washed.com/wash-away-4-pack',
          name: 'Wash Away 4-Pack',
          line: 'Four slow-release bath soaks.',
          price: '$40',
          ship: 'Shipping calculated at checkout',
          cta: 'Add to bag',
          left: ['4 in 5', 'left here'],
        },
        next: 'Show the shipping price up front.',
      },
      quotes: [
        { ...HUMOR, w: 276, quote: 'I won’t buy without knowing the total.' },
        { ...MOM, quote: 'Love the page. Just tell me what shipping costs.' },
      ],
    },
  },
]

export const FIRST = TABS.findIndex((t) => t.stage) // the step that's open when the section arrives

// every picture a stage uses, decoded at idle so no entrance waits on a decode
export const FILES = [
  ...TABS.flatMap((t) => (t.stage?.dash ? [`${t.stage.dash}-sharp.webp`, `${t.stage.dash}-soft.webp`] : [])),
  'ad-photo.webp', 'ads-video.webp', 'ads-thumb-a.webp', 'ads-brand.webp', 'site-product.webp', 'site-pin.webp',
  'face-humor.png', 'face-mom.png', 'chat.svg', 'bulb.svg', 'site-dots.svg',
  'b-empty.svg', 'b-lit.svg', 'a-empty.svg', 'a-lit.svg', 'price-empty.svg', 'ads-empty.svg',
  'price-lit-28.svg', 'price-lit-32.svg', 'price-lit-36.svg', 'price-lit-40.svg', 'ads-lit-b.svg', 'ads-lit-a.svg',
]

// the 11 sky pixels of the old 1280 frame, for phones (the desktop page has its own star sky)
export const SKY = [[40, 316, 0.2], [150, 840, 0.32], [1222, 690, 0.32], [796, 872, 0.2], [1042, 862, 0.2], [566, 880, 0.12], [520, 878, 0.2], [726, 866, 0.5], [354, 876, 0.5], [1190, 854, 0.32], [60, 516, 0.12]]
