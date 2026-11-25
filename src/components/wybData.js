// "What you get back": the four studies on the live site (askplanetarium.com, Nov 25 2026), laid out as in
// Figma 285:2 (A price), 289:2 (Two offers), 289:480 (Two ads), 289:958 (A website). Quotes are short excerpts
// of the live ones; "You give it" / "You get back" are the live lines word for word.

export const STUDIES = [
  {
    id: 'price',
    tab: 'A price',
    give: 'The idea in a sentence, and its price point',
    get: 'Who would buy at that price, who would want it cheaper, and why',
    question: 'Would you buy the Wash Away 4-Pack at $40?',
    meta: [['Asked'], ['3 audiences', 1], ['on'], ['Nov 17, 2026', 1]],
    label: 'Recommended',
    confidence: 'High confidence',
    headline: 'Rework the pricing before launching.',
    why: 'Concept appeals for self-care treats, but the $40 price stalls purchases.',
    voice: { group: 'Hair styling and self-care', tint: '#77dbff', quote: 'Forty whole dollars for four bath teas is definitely pushing it.' },
    field: {
      kind: 'piles', label: 'How they answered', scale: '1 square = 1%', unit: '%',
      cell: 12, step: 16, per: 6, h: 108,
      cols: [
        { label: 'Definitely would buy', n: 8, tone: 'green' },
        { label: 'Probably would buy', n: 25, tone: 'green-line' },
        { label: 'Probably would not buy', n: 41, tone: 'orange-line' },
        { label: 'Definitely would not buy', n: 26, tone: 'orange' },
      ],
      totals: [
        { v: '33%', l: 'would buy at $40', tone: 'green', sub: ['33% to 56%', 'would buy at $28 with 30% off'] },
        { v: '67%', l: 'would not buy at $40', tone: 'orange' },
      ],
    },
  },
  {
    id: 'offers',
    tab: 'Two offers',
    give: 'The ad as an image, a video or a post link, or just its copy',
    get: 'The split for every audience, the simulated comments, and the backlash risk',
    question: 'Which ad would you tap to buy?',
    meta: [['Asked'], ['3 audiences', 1], ['on'], ['Nov 18, 2026', 1]],
    label: 'Recommended',
    confidence: 'Medium confidence',
    headline: 'Version B is likely to get the stronger response.',
    why: 'Favored at first glance, but both versions face pushback on price per use.',
    voice: { group: 'Mom beauty and self-care routines', tint: '#77dbff', quote: 'With the 30% Black Friday code it feels like a decent little treat-yourself bundle.' },
    field: {
      kind: 'versions', label: 'Which ad they picked', scale: '1 square = 1%', unit: '%', win: 68,
      rows: [
        { id: 'A', n: 20, copy: 'Wash Away 4-Pack: 4 bath tea bags plus 4 mini robe loofahs, clean ingredients, no microplastics, no glitter. $40.' },
        { id: 'B', n: 80, lead: true, copy: 'Black Friday: 30% off. Wash Away 4-Pack: 4 bath tea bags plus 4 mini robe loofahs, clean ingredients, no microplastics, no glitter. $28, down from $40.' },
      ],
    },
  },
  {
    id: 'ads',
    tab: 'Two ads',
    give: 'The ad as an image, a video or a post link, or just its copy',
    get: 'The split for every audience, the simulated comments, and the backlash risk',
    question: 'Which ad would make you stop scrolling?',
    meta: [['Asked'], ['3 audiences', 1], ['on'], ['Nov 17, 2026', 1]],
    label: 'Recommended',
    confidence: 'Low confidence',
    headline: 'Version A leans ahead, too close to name a winner.',
    why: 'A version needs 68% or more to be called the winner. Test both live.',
    voice: { group: 'Beauty routines and fashion', tint: '#77dbff', quote: 'I just want to see the routine or the vibes on video first.' },
    field: {
      kind: 'versions', label: 'Which ad they picked', scale: '1 square = 1%', unit: '%', win: 68,
      rows: [
        { id: 'A', n: 65, lead: true, copy: 'Wash away what’s weighing on you. A bath ritual made for real life. Blends for sleep, glow, smooth skin, or a fresh reset.' },
        { id: 'B', n: 35, copy: 'No microplastics, no synthetic fillers, no glitter. Just a clean soak.' },
      ],
    },
  },
  {
    id: 'site',
    tab: 'A website',
    give: 'Your site’s URL, who’s visiting, and what you want them to do',
    get: 'A score out of 100, how every visit ended, and what to fix first',
    question: 'How did each visit end?',
    meta: [['Sent'], ['20 visitors', 1], ['to'], ['getwashedaway.com', 1], ['on'], ['Nov 21, 2026', 1]],
    label: 'Fix first',
    confidence: '8 of 20 visitors said so',
    headline: 'Unclear sleep benefits and real efficacy.',
    why: '0 of 20 acted and 4 might come back.',
    voice: { group: 'Simulated visitor', outcome: ['Might come back', '#7c83ff'], quote: 'I never got a straight answer on whether one tea bag fills a whole tub.' },
    field: {
      kind: 'piles', label: 'How visits ended', scale: '1 square = 1 visitor', unit: 'of 20',
      cell: 20, step: 24, per: 3, h: 116,
      cols: [
        { label: 'Acted', n: 0, tone: 'green' },
        { label: 'Might come back', n: 4, tone: 'indigo' },
        { label: 'Not for them', n: 15, tone: 'grey' },
        { label: 'Gave up', n: 1, tone: 'orange' },
      ],
    },
  },
]
