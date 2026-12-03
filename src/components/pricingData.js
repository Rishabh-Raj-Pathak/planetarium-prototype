/* "Your first test is free" (Pricing.jsx). Copy is Figma's (Desktop - 1 frame 678:177 and the states in 685:177,
   Dec 3); every price, credit and plan detail is the live pricing page's (askplanetarium.com/pricing, Dec 3):
   - Study rate card: "800 per audience, plus 100 per 5 questions, times the level" (10 questions on 5 audiences:
     5,000). Image ads, video ads and surveys are studies; this calculator prices them at the Standard level (1x).
   - Website test: 250 credits per simulated visitor, for 20 to 100 visitors.
   - Plans: credits a month, seats, brands and the plan buttons as listed there.
   - A test's cost on a plan is its share of the plan's monthly price, shown to the nearest 50 cents, which is how
     the live page arrives at $33 on Starter, $26.50 on Pro and $20 on Growth for the 5,000-credit study. */

export const ASSET = (f) => `/home/pricing/${f}`

export const HEADING = 'Your first test is free'
export const SUBHEAD = 'After that, plans start at $99 a month, with no overage and no surprise bill.'
export const TEST_LABEL = 'What do you want to test?'
export const PLANS_LABEL = 'Tests like this a month, by plan'
export const NOTES = 'Credits roll over for a month. Top up at $1.20 per 100 credits. Cancel any time, in Settings.'
export const FREE_TAG = 'Free first test covers it'

export const TYPES = [
  { id: 'website', label: 'Website test' },
  { id: 'image', label: 'Image ad or post' },
  { id: 'video', label: 'Video ad' },
  { id: 'survey', label: 'Survey' },
]

// The calculator opens on the test most teams run (685:832): a survey, 10 questions on 5 audiences.
export const START = { type: 'survey', questions: 10, audiences: 5, visitors: 20 }

// Questions move in the rate card's steps of 5. [NEED: the stepper's range isn't published; 5 to 30 keeps every study
// inside Starter's month.] Audiences: the slider's 10 ticks (Figma 678:345). Visitors: the live range, 20 to 100.
export const QUESTIONS = { min: 5, max: 30, step: 5 }
export const AUDIENCES = { min: 1, max: 10, step: 1, page: 2 }
export const VISITORS = { min: 20, max: 100, step: 1, page: 10 }

const STUDY_PER_AUDIENCE = 800
const PER_5_QUESTIONS = 100
const PER_VISITOR = 250

export function creditsFor({ type, questions, audiences, visitors }) {
  if (type === 'website') return visitors * PER_VISITOR
  return audiences * (STUDY_PER_AUDIENCE + PER_5_QUESTIONS * Math.ceil(questions / 5))
}

// The free first test: "a website test with up to 30 simulated visitors, or any study of up to 10,000 credits"
// (home page). [NEED: the home FAQ says the free website test is 20 visitors; 30 follows the hero and the trip's pill.]
export const FREE = { visitors: 30, credits: 10000 }
export const isFree = (s, credits) => (s.type === 'website' ? s.visitors <= FREE.visitors : credits <= FREE.credits)

export const PLANS = [
  { id: 'starter', name: 'Starter', price: '$99 a month', dollars: 99, credits: 15000, extras: [['15,000', 'credits a month'], ['1', 'seat'], ['1', 'brand']], action: 'Get Starter' },
  { id: 'pro', name: 'Pro', price: '$399 a month', dollars: 399, credits: 75000, extras: [['75,000', 'credits a month'], ['3', 'seats'], ['1', 'brand']], action: 'Get Pro' },
  { id: 'growth', name: 'Growth', price: '$999 a month', dollars: 999, credits: 250000, extras: [['250,000', 'credits a month'], ['5', 'seats'], ['3', 'brands']], action: 'Get Growth' },
  // the live table lists 500,000; the FAQ says Enterprise is "set by contract", hence the readout's second line
  { id: 'enterprise', name: 'Enterprise', price: 'Priced with sales', dollars: null, credits: 500000, extras: [['500,000', 'credits a month'], ['Unlimited', 'seats'], ['3', 'brands']], action: 'Talk to sales' },
]

// how many tests of this size fit in a plan's month (the track shows up to 100, one tick each)
export const testsOn = (plan, credits) => Math.floor(plan.credits / credits)
export const TRACK_TESTS = 100

// one formatter, reused: the counts are rewritten every frame while they glide
const NUM = new Intl.NumberFormat('en-US')
export const testsLabel = (n) => `${NUM.format(n)} ${n === 1 ? 'test' : 'tests'}`

export function eachLabel(plan, credits) {
  if (plan.dollars == null) return 'Set by contract'
  // [NEED: copy for a test bigger than a plan's month. "Needs a top-up" follows the page's "Tests stop until you top
  // up or move up a plan."]
  if (testsOn(plan, credits) < 1) return 'Needs a top-up'
  const half = Math.round(((plan.dollars * credits) / plan.credits) * 2) / 2
  return `$${Number.isInteger(half) ? NUM.format(half) : half.toFixed(2)} each`
}

export const fmt = (n) => NUM.format(Math.round(n))
