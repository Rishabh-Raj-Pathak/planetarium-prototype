// "What you get back": the four studies on the live site (askplanetarium.com, Nov 25 2026), laid out as in
// Figma 298:2 (A price), 300:2 (Two offers), 300:318 (Two ads), 300:638 (A website). Quotes are short excerpts
// of the live ones; "You give it" / "You get back" are the live lines word for word.
// field.groups: the people in reading order (row by row). tone = their colour on the matrix and the legend.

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
      scale: '1 square = 1%', unit: '%', cols: 10, cell: 16,
      groups: [
        { n: 8, tone: 'green', label: 'Definitely would buy' },
        { n: 25, tone: 'green-line', label: 'Probably would buy' },
        { n: 41, tone: 'orange-line', label: 'Probably would not buy' },
        { n: 26, tone: 'orange', label: 'Definitely would not buy' },
      ],
      note: ['With 30% off for Black Friday,', '33% to 56% would buy'],
    },
  },
  {
    id: 'offers',
    tab: 'Two offers',
    give: 'The ad as an image, a video or a post link, or just its copy',
    get: 'The split for every audience, the simulated comments, and the backlash risk',
    question: 'Which ad would you tap to buy?',
    meta: [['Asked'], ['3 audiences', 1], ['on'], ['Nov 18, 2026', 1]],
    label: 'Recommended',
    confidence: 'Medium confidence',
    headline: 'Version B is likely to get the stronger response.',
    why: 'Favored at first glance, but both versions face pushback on price per use.',
    voice: { group: 'Mom beauty and self-care routines', tint: '#77dbff', quote: 'Almost thirty bucks for four soaks is definitely pushing it.' },
    field: {
      scale: '1 square = 1%', unit: '%', cols: 10, cell: 16,
      groups: [
        { n: 20, tone: 'muted', label: 'Version A: Full price, $40' },
        { n: 80, tone: 'blue', label: 'Version B: Black Friday, 30% off, $28' },
      ],
    },
  },
  {
    id: 'ads',
    tab: 'Two ads',
    give: 'The ad as an image, a video or a post link, or just its copy',
    get: 'The split for every audience, the simulated comments, and the backlash risk',
    question: 'Which ad would make you stop scrolling?',
    meta: [['Asked'], ['3 audiences', 1], ['on'], ['Nov 17, 2026', 1]],
    label: 'Recommended',
    confidence: 'Low confidence',
    headline: 'Version A leans ahead, too close to name a winner.',
    why: 'A version needs 68% or more to be called the winner. Test both live.',
    voice: { group: 'Beauty routines and fashion', tint: '#77dbff', quote: 'I just want to see the routine or the vibes on video first.' },
    field: {
      scale: '1 square = 1%', unit: '%', cols: 10, cell: 16,
      groups: [
        { n: 65, tone: 'blue', label: 'Version A: Wash away what’s weighing on you' },
        { n: 35, tone: 'muted', label: 'Version B: No microplastics, no synthetic fillers, no glitter' },
      ],
      // the three people Version A needed to reach 68% and be called the winner
      ring: { from: 65, to: 68, v: '68%', label: 'Needed to call a winner' },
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
      scale: '1 square = 1 visitor', unit: '', cols: 5, cell: 38,
      groups: [
        { n: 0, tone: 'green', label: 'Acted' },
        { n: 4, tone: 'indigo', label: 'Might come back' },
        { n: 15, tone: 'grey', label: 'Not for them' },
        { n: 1, tone: 'orange', label: 'Gave up' },
      ],
    },
  },
]
