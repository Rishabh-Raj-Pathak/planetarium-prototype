// "What you get back", layout 1 "Hand it over" (Figma section 309:2 > "Layout 1: hand it over", frames 313:2 / 313:218 /
// 312:2 for A price, 315:2 two offers, 315:282 two ads, 316:2 a website). The four studies on the live site
// (askplanetarium.com, Nov 25 2026), all run for Washed (getwashedaway.com). Creatives are Washed's own photos and the
// copy the twins were shown; quotes, numbers, recommendations and "You give it / You get back" lines are the live ones.
// The dashboard is the product's alt look (EXTERNAL 1029:66807 "Key screens: the alt look").
// Anchors (ax, ay) are canvas px in the 1280x900 frame: the point on the creative's edge a comment pins to.

const FACE = (n) => `/home/people/p${n}.webp`

export const TONES = {
  teal: { g: ['#22D3C5', '#22D3C5', '#00D492'], text: '#00D492' },
  purple: { g: ['#7C5CFF', '#7C5CFF', '#A88BFF'], text: '#9E71FF' },
  orange: { g: ['#FF9954', '#FF9954', '#FFB27F'], text: '#FF9954' },
  blue: { g: ['#2E8BFF', '#5EABFF', '#8CC6FF'], text: '#5EABFF' },
  grey: { g: ['#6E6E74', '#9E9EA3', '#C4C4C8'], text: '#B5B5B5', dim: true },
}

const STUDY_TABS = ['Overview', 'Data', 'Follow-ups', 'Write-up']

export const HANDOVER = [
  {
    id: 'price',
    tab: 'A price',
    thumb: '/home/wyb/pack-thumb.webp',
    caption: [
      ['You give it', 'The idea in a sentence, and its price point.'],
      ['They answer in their own words', 'Behavioral twins from 3 audiences say what they would do, and why.'],
      ['You get back a call you can act on', 'Who would buy at that price, who would want it cheaper, and why.'],
    ],
    creative: {
      kind: 'card', x: 472, y: 196, rot: 2,
      photo: '/home/wyb/pack-card.webp', rating: '54 reviews', name: 'Wash Away 4-Pack',
      what: '4 bath tea bags plus 4 mini robe loofahs. Clean ingredients, no microplastics, no glitter.',
      price: '$40', mark: 'orange',
    },
    comments: [
      { ax: 472, ay: 612, side: 'left', face: FACE(3), group: 'Hair styling and self-care', quote: 'It’s super cute for a self-care night, but forty whole dollars for four bath teas is definitely pushing it.' },
      { ax: 808, ay: 300, side: 'right', face: FACE(9), group: 'Mom beauty and self-care routines', quote: 'I would totally grab it if it was priced like a Target run impulse buy under twenty or twenty-five bucks.' },
      { ax: 808, ay: 612, side: 'right', face: FACE(14), group: 'Self-care and relatable humor', quote: 'Forty bucks is definitely a splurge when you’ve got a household to run.' },
    ],
    dash: {
      crumb: 'Wash Away 4-Pack at $40', page: 'Overview', run: 'Run with changes', tabs: STUDY_TABS,
      chips: [['thumb', 'Concept'], ['users', '3 audience groups'], ['doc', '1 question'], ['cal', 'Nov 17']],
      headline: 'Rework the pricing before launching.',
      why: 'Concept appeals for self-care treats, but the $40 price stalls purchases.',
      asked: 'Would you buy the Wash Away 4-Pack at $40?',
      groups: ['All 3 groups', 'within 5 points of each other'],
      segs: [
        { label: 'Would buy', v: '33%', extra: '8% for sure', p: 0.33, tone: 'teal' },
        { label: 'Probably not', v: '41%', extra: 'on the fence', p: 0.41, tone: 'purple' },
        { label: 'Definitely not', v: '26%', p: 0.26, tone: 'orange' },
      ],
      centre: { n: 67, suffix: '%', sub: 'won’t buy at $40' },
      first: { title: 'Ask the 41% on the fence what would make them buy.', sub: '41% said they probably wouldn’t buy at $40', action: 'Ask them' },
      next: { title: 'Test it again at 30% off.', sub: 'With 30% off, 33% to 56% would buy', action: 'Run with changes' },
      peek: ['Who wants it cheaper', 'Most audiences prefer pricing in the twenty-dollar range.'],
    },
  },
  {
    id: 'offers',
    tab: 'Two offers',
    thumb: '/home/wyb/pack-thumb.webp',
    caption: [
      ['You give it', 'The ad as an image, a video or a post link, or just its copy.'],
      ['They answer in their own words', 'Behavioral twins from 3 audiences pick the ad they would tap, and say why.'],
      ['You get back a call you can act on', 'The split for every audience, the simulated comments, and the backlash risk.'],
    ],
    creative: {
      kind: 'posts', photo: '/home/wyb/pack-square.webp',
      posts: [
        { v: 'Version A', rot: -2, copy: ['Wash Away 4-Pack: 4 bath tea bags plus 4 mini robe loofahs, clean ingredients, no microplastics, no glitter. ', { m: '$40.', tone: 'orange' }] },
        { v: 'Version B', rot: 2, badge: 'Black Friday 30% off', copy: ['Black Friday: 30% off. Wash Away 4-Pack: 4 bath tea bags plus 4 mini robe loofahs, no microplastics, no glitter. ', { m: '$28, down from $40.', tone: 'blue' }] },
      ],
    },
    comments: [
      { ax: 352, ay: 566, side: 'left', face: FACE(14), group: 'Self-care and relatable humor', quote: 'Forty bucks is definitely a splurge when you’ve got a household to run.' },
      { ax: 928, ay: 566, side: 'right', face: FACE(9), group: 'Mom beauty and self-care routines', quote: 'With the 30% Black Friday code it feels like a decent little treat-yourself bundle, though almost thirty bucks for four soaks is definitely pushing it.' },
    ],
    dash: {
      crumb: 'Wash Away 4-Pack, full price or Black Friday', page: 'Overview', run: 'Run with changes', tabs: STUDY_TABS,
      chips: [['thumb', 'Ads'], ['users', '3 audience groups'], ['doc', '2 versions'], ['cal', 'Nov 18']],
      headline: 'Version B is likely to get the stronger response.',
      why: 'Favored at first glance, but both versions face pushback on price per use.',
      asked: 'Which ad would you tap to buy?',
      groups: ['3 audience groups', 'favored Version B at first glance'],
      segs: [
        { label: 'Version B', v: '80%', extra: 'at $28', p: 0.8, tone: 'blue' },
        { label: 'Version A', v: '20%', extra: 'at $40', p: 0.2, tone: 'grey' },
      ],
      centre: { n: 80, suffix: '%', sub: 'picked Version B' },
      first: { title: 'Test both versions live.', sub: '80% picked Version B in the study', action: 'Set up a live test' },
      next: { title: 'Ask what price per soak feels fair.', sub: 'Both versions hit pushback on price per use', action: 'Ask them' },
      peek: ['What held them back', 'Both versions face pushback on price per use.'],
    },
  },
  {
    id: 'ads',
    tab: 'Two ads',
    thumb: '/home/wyb/hero-thumb.webp',
    caption: [
      ['You give it', 'The ad as an image, a video or a post link, or just its copy.'],
      ['They answer in their own words', 'Behavioral twins from 3 audiences say which ad stops their scroll, and why.'],
      ['You get back a call you can act on', 'The split for every audience, the simulated comments, and the backlash risk.'],
    ],
    creative: {
      kind: 'posts', photo: '/home/wyb/hero-square.webp',
      posts: [
        { v: 'Version A', rot: -2, copy: [{ m: 'Wash away what’s weighing on you.', tone: 'blue' }, ' A bath ritual made for real life. Blends for sleep, glow, smooth skin, or a fresh reset.'] },
        { v: 'Version B', rot: 2, copy: ['No microplastics, no synthetic fillers, no glitter. ', { m: 'Just a clean soak.', tone: 'blue' }] },
      ],
    },
    comments: [
      { ax: 352, ay: 566, side: 'left', face: FACE(5), group: 'Beauty and home shopping', quote: 'Anything about glowing skin and self care catches my eye for a second, but without someone trying it out it’s easy to just scroll past.' },
      { ax: 928, ay: 566, side: 'right', face: FACE(19), group: 'Beauty routines and fashion', quote: 'I just want to see the routine or the vibes on video first instead of clicking out to a whole random website.' },
    ],
    dash: {
      crumb: 'Washed, 2 ads', page: 'Overview', run: 'Run with changes', tabs: STUDY_TABS,
      chips: [['thumb', 'Ads'], ['users', '3 audience groups'], ['doc', '2 versions'], ['cal', 'Nov 17']],
      headline: 'Version A leans ahead, too close to name a winner.',
      why: 'A version needs 68% or more to be called the winner. Test both live.',
      asked: 'Which ad would make you stop scrolling?',
      groups: ['3 audience groups', 'too close to call a winner'],
      segs: [
        { label: 'Version A', v: '65%', extra: 'needs 68%', p: 0.65, tone: 'blue' },
        { label: 'Version B', v: '35%', p: 0.35, tone: 'grey' },
      ],
      tick: 0.68,
      centre: { n: 65, suffix: '%', sub: 'picked Version A' },
      first: { title: 'Test both versions live.', sub: 'A got 65%, short of the 68% needed to win', action: 'Set up a live test' },
      next: { title: 'Show the ritual on video.', sub: 'They wanted to see someone use it first', action: 'Run with changes' },
      peek: ['What would make them stop', 'Several wanted to see the routine on video first.'],
    },
  },
  {
    id: 'site',
    tab: 'A website',
    thumb: '/home/wyb/site-thumb.webp',
    caption: [
      ['You give it', 'Your site’s URL, who’s visiting, and what you want them to do.'],
      ['They answer in their own words', '20 simulated visitors look around the site and say why they left.'],
      ['You get back a call you can act on', 'A score out of 100, how every visit ended, and what to fix first.'],
    ],
    creative: {
      kind: 'site', x: 352, y: 196, rot: 0, url: 'getwashedaway.com', shot: '/home/wyb/site.webp',
      // where on the page their attention went (page px in the 576x360 shot)
      spots: [{ x: 238, y: 26, w: 334, h: 236, tone: 'purple' }, { x: 6, y: 262, w: 564, h: 26, tone: 'grey' }],
    },
    comments: [
      { ax: 928, ay: 378, side: 'right', face: FACE(12), who: 'Simulated visitor', outcome: ['Might come back', '#7C83FF'], quote: 'I never got a straight answer on whether one tea bag fills a whole tub.' },
      { ax: 352, ay: 502, side: 'left', face: FACE(7), who: 'Simulated visitor', outcome: ['Not for them', '#B5B5B5'], quote: 'I wanted the actual ingredient list to check the clean and zero glitter claims, and I never got a real one.' },
    ],
    dash: {
      crumb: 'getwashedaway.com', page: 'Summary', run: 'Run again', tabs: ['Summary', 'People', 'Replay', 'Fixes'],
      chips: [['thumb', 'Website'], ['users', '20 visitors'], ['doc', '8 pages'], ['cal', 'Nov 21']],
      headline: 'No one bought, and 4 of 20 might come back.',
      why: 'Fix first: unclear sleep benefits and real efficacy. 8 of 20 visitors said so.',
      asked: 'How did each visit end?',
      groups: ['20 visitors', 'looked around 8 pages'],
      segs: [
        { label: 'Might come back', v: '4 of 20', p: 0.2, tone: 'purple' },
        { label: 'Not for them', v: '15 of 20', p: 0.75, tone: 'grey' },
        { label: 'Gave up', v: '1 of 20', p: 0.05, tone: 'orange' },
      ],
      centre: { text: '0 of 20', sub: 'bought' },
      first: { title: 'Say how many tea bags fill one bath.', sub: '8 of 20 found the sleep benefits unclear', action: 'See the fix' },
      next: { title: 'Show the full ingredient list.', sub: 'Visitors wanted to check the clean claims', action: 'Run with changes' },
      peek: ['Where visits ended', '0 of 20 acted and 4 might come back.'],
    },
  },
]
