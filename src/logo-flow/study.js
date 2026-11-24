/* The logo study run, as one config object. The stage is a template: swap the logo, the groups or the
   counts here and the stage, the seats, the moons and the levels follow (Figma dev handoff 3827:13952).

   Sample data: the Logo mark study from Figma (Study test page, section 3710:13321).
   Seat order: seat 1 is front left (105°), then clockwise round the ring (Figma "seat 1…12").
   Faces are Person/Face variants (1019:6903), baked to /figma/logo-flow/faces/p<n>.webp. */

const F = '/figma/logo-flow'

export const STUDY = {
  name: 'Logo mark: brand perception and trust',
  // any logo file; it is fitted inside an 80px box on the disc and never cropped
  logo: { src: `${F}/sample-logo.svg`, disc: 'dark' }, // disc: 'light' for a dark logo
  credits: 2804,
  people: 6, // answers per group per question
  groups: [
    // answer = where the group sits on the yes / not sure / no question while it runs
    { name: 'Women 25–34', face: 10, answer: 'unsure' },
    { name: 'Men 45–54', face: 17, answer: 'unsure' },
    { name: 'Women 18–24', face: 8, answer: 'unsure' },
    { name: 'Women 35–44', face: 13, answer: 'unsure' },
    { name: 'Women 55+', face: 3, answer: 'no' },
    { name: 'Men 18–24', face: 16, answer: 'unsure' },
    { name: 'Finance and politics commenters', face: 19, answer: 'yes' },
    { name: 'News and investing readers', face: 5, answer: 'yes' },
    { name: 'Men 25–34', face: 9, answer: 'yes' },
    { name: 'Men 35–44', face: 14, answer: 'yes' },
    { name: 'Women 45–54', face: 4, answer: 'no' },
    { name: 'Men 55+', face: 11, answer: 'no' },
  ],
  questions: [
    { text: 'How does it make you feel?', type: 'words' },
    { text: 'What does it remind you of?', type: 'words' },
    { text: 'What brands come to mind?', type: 'picks' },
    { text: 'What kind of company would use it?', type: 'picks' },
    { text: 'Does it feel trustworthy?', type: 'split' },
    { text: 'Why did you answer that way?', type: 'written' },
  ],
  // yes / not sure / no answers and their live ranges (Figma 3823:13722)
  split: [
    { id: 'yes', label: 'Trust it', value: 36, range: '24 to 48' },
    { id: 'unsure', label: 'Not sure', value: 44, range: '31 to 57' },
    { id: 'no', label: 'Don’t trust it', value: 20, range: '10 to 30' },
  ],
  // brands named so far (Figma 3786:13363); the top 5 become moons, the rest stay in the card
  brands: [
    { name: 'Opera', count: 9, logo: `${F}/brand-opera.svg` },
    { name: 'Coinbase', count: 7, logo: `${F}/brand-coinbase.svg` },
    { name: 'Netflix', count: 5, logo: `${F}/brand-netflix.svg` },
    { name: 'Revolut', count: 4, logo: `${F}/brand-revolut.svg` },
    { name: 'Target', count: 3, logo: `${F}/brand-target.svg` },
  ],
  noBrand: 12,
  headline: 'It reads as a tech app more than a crypto brand.',
}

/* The run, compressed from 3:24 to ~27s. Each beat is one Figma frame:
   0:20 seats fill 3782:13686, 0:50 first feelings 3777:13041, 1:30 brand moons 3786:13363,
   2:20 trust levels 3823:13722, 3:05 writing it up 3791:13824, then Results 3726:16190.
   `answered` = questions each seat has answered (out of 6) once the beat has landed. */
export const RUN = {
  base: 432, // the answer counts below are for 12 groups × 6 questions × 6 people; other studies scale them
  beats: [
    {
      id: 'seats', at: 0, question: 0, title: (n) => `${n} groups are taking a look`, answers: 18, left: '3 min',
      words: [['Neutral', 4], ['Curious', 3]],
      answered: [1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
      quote: { at: 2600, group: 'Men 25–34', text: '“Looks like a tech app.”' },
    },
    {
      id: 'words', at: 5800, question: 0, title: 'First feelings are coming in', answers: 96, left: '2 min',
      words: [['Neutral', 11], ['Curious', 9], ['Uneasy', 7]],
      answered: [3, 2, 2, 1, 1, 1, 2, 1, 2, 3, 2, 3],
      quote: { at: 7200, group: 'Women 35–44', text: '“Curious, but what does it do?”' },
    },
    {
      id: 'brands', at: 10600, question: 2, title: 'A browser comes to mind before crypto', answers: 180, left: '2 min',
      answered: [4, 3, 3, 2, 2, 3, 3, 2, 3, 4, 3, 4],
    },
    {
      id: 'trust', at: 15800, question: 4, title: 'Most aren’t sure they’d trust it yet', answers: 300, left: 'a minute',
      answered: [5, 5, 4, 4, 5, 4, 4, 5, 4, 5, 4, 5],
      quote: { at: 19400, group: 'Women 55+', text: '“Not with my card details.”', pill: 'Trusts it least', place: 'left' },
    },
    { id: 'write', at: 22600, answers: 432, left: '20s', answered: 6 },
  ],
  results: 27600,
  // "If it runs long" (Figma 3793:14534): 420 of 432 in, two groups on their last question
  long: { answers: 420, slow: ['Women 55+', 'Men 45–54'], note: 'On their last question', title: (n) => `${n === 2 ? 'Two' : n} groups are still answering` },
}
