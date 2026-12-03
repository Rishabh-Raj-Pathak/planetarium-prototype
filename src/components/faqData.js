/* "Ask the hard questions first" (Faq.jsx): copy and chart geometry, in the 1440x900 frame's px (Figma 693:177).

   Copy: the 11 questions of askplanetarium.com's home FAQ, word for word. The answers to "Are the people real?",
   "How is this different from asking ChatGPT?", "How accurate is it?" and "Can I cancel or get a refund?" are the
   Figma frames' (697:177); the other seven are the live site's (Dec 3), with the frames' typographic apostrophes.
   Two answers end where their card's link takes over: refunds drop "The terms page has the rest." (Figma 697:953) and
   cost drops "The full prices are on the pricing page." for the live site's own "See pricing" link.

   Geometry: the stars, minor stars and paths are render/faq.py's (faq_layout.json), so the live chart lands where the
   renders put it. */

export const HEADING = 'Ask the hard questions first'
export const SUB = 'Straight answers, including the things Planetarium won’t do.'

const AQUA = [79, 209, 255]
const BLUE = [94, 171, 255]
const TEAL = [34, 211, 197]
export const SILVER = [158, 173, 204]
export const WHITE = [255, 255, 255]

// the three constellations, in the order buyers ask (serial position: trust opens the chart, money closes it)
export const GROUPS = [
  { name: 'Before you trust it', x: 128, c0: AQUA, c1: BLUE, sprite: 'aqua', land: 452 },
  { name: 'Before your first test', x: 600, c0: BLUE, c1: AQUA, sprite: 'blue', land: 600 },
  { name: 'Before you pay', x: 1024, c0: TEAL, c1: AQUA, sprite: 'teal', land: 980 },
]

const LIVE = 'https://askplanetarium.com'

export const QUESTIONS = [
  { g: 0, q: 'Are the people real?', a: 'The people are real. The answers are simulated. Every audience is built from at least 100 public accounts and what they posted, followed and reacted to. A model of that audience answers your questions, and every report labels the answers as estimates.' },
  { g: 0, q: 'Do you use private data?', a: 'No. Audiences come only from public activity: what people chose to post, comment on and engage with in public. No private messages, private accounts, purchased contact lists or anything behind someone else’s login. Every figure you see is a mix across at least 100 people, and no member’s name or handle is ever shown.' },
  { g: 0, q: 'Can it tell me what one person will do?', a: 'No, by construction. Every audience is an aggregate of at least 100 real accounts. Planetarium never models a named person.' },
  { g: 0, q: 'How is this different from asking ChatGPT?', a: 'A chatbot gives you one answer in one voice. Planetarium simulates an audience built from at least 100 real accounts and returns a split with a range. We tested this on 772 real survey questions across seven survey waves. In every wave, Planetarium’s splits were closer to the real results than the same AI model’s were without the audiences.' },
  { g: 0, q: 'How accurate is it?', a: 'On 1,500 news-headline A/B tests that were not used to build or tune Planetarium, each with a clear winner, it named a winner on 44% and was right 87% of the time. It rated the rest too close to call. Images and video have not passed a check on real ad results, so the report names no winner for them.', link: { label: 'See every check', href: `${LIVE}/accuracy` } },
  { g: 1, q: 'Can I test my own website?', a: 'Yes. Enter a public web address, pick who should visit, and choose desktop or phone. Each simulated visitor reports where they got stuck and why, and you can watch every visit as a replay. If the part worth testing is behind a sign-in, you can sign in yourself in the test’s own browser first. Your first website test of 20 visitors is free.' },
  { g: 1, q: 'Can I bring my own audience?', a: 'From your brand’s followers, yes: connect its social accounts and Planetarium builds private audiences from the people who comment on them, visible only to your account. You cannot upload a customer list. You can describe who you want in plain words, and add requirements every answer must respect.' },
  { g: 1, q: 'How long does a study take?', a: 'Half of studies return in about 34 seconds, and most within a minute. Follow-up chats and group discussions keep filling in while you read.' },
  { g: 1, q: 'How do I share a report with a client?', a: 'Make a read-only link to the whole report, or to a single question, and turn it off whenever you like. You can also export the report as a PDF. Website tests share as a read-only link too.' },
  { g: 2, q: 'What does it cost?', a: 'Your first website test or survey is free. After that a study is priced in credits: a 10-question survey on five audiences is 5,000 credits, which works out to about $33 for that one study on the Starter plan. The Starter plan itself is $99 a month, and plan credits roll over one month.', link: { label: 'See pricing', href: `${LIVE}/pricing` } },
  { g: 2, q: 'Can I cancel or get a refund?', a: 'Cancel any time in Settings; it takes effect at the end of the period you paid for. An annual plan is refunded within 30 days of its first purchase if you have used less than 10% of its credits, and unused top-ups within 14 days. Monthly plans are not refunded.', link: { label: 'Read the terms', href: `${LIVE}/legal/terms` } },
]

// each question's star (faq_layout.json): question rows start at y 300, 44 apart; the star sits in the row's 44px lead
export const STARS = [[134, 312], [156, 356], [138, 400], [160, 444], [146, 488], [622, 312], [610, 356], [604, 400], [614, 444], [1032, 312], [1050, 356]]
export const ROW0 = 300
export const PITCH = 44

// minor stars off each constellation: [x, y, joins (a question index, or -1 for the minor before it)]
export const MINOR = [
  [[106, 286, 0], [82, 266, -1]],
  [[576, 418, 7], [556, 462, -1]],
  [[1006, 330, 9], [984, 300, -1]],
]
// the unlit star: "Talk to a person", a question that isn't on the chart yet
export const TALK = [1040, 412]
export const TALK_FROM = 10

// the answer's path, from the picked star down to where it lands on the card's top edge (card x 420..1020, y 560)
export function pathCtrl(i) {
  const [x, y] = STARS[i]
  const g = QUESTIONS[i].g
  if (g === 0) return [[x, y], [40, 520], [240, 552], [452, 560]]
  if (g === 1) return [[x, y], [530, y + 20], [530, 540], [600, 560]]
  return [[x, y], [984, 372], [990, 524], [980, 560]]
}

export const CARD = { x: 420, y: 560, w: 600 }
