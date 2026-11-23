import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SquareCheck } from './Checks.jsx'
import './followups.css'

/* Follow-ups tab of the study report: chat column + Ask groups / Discussion panel.
   Figma (Results, Running a study): Ask everyone 3087:56341, Hover a suggestion 3087:57145, Ask 2 groups 3087:56611,
   Answers coming in 3087:57415, Group discussion 3087:56881, Discussion answers coming in 3087:57722.
   Renders only what sits under the tab bar; the parent gives a `flex-1 min-h-0 flex` container. */

export const FOLLOWUP_DEMOS = [
  { id: 'ask-everyone', label: 'Ask everyone' },
  { id: 'hover-suggestion', label: 'Hover a suggestion' },
  { id: 'ask-two', label: 'Ask 2 groups' },
  { id: 'answers-coming', label: 'Answers coming in' },
  { id: 'discussion', label: 'Group discussion' },
  { id: 'discussion-coming', label: 'Discussion answers coming in' },
]

const A = '/figma/followups/'
const PANEL_W = 328 // Figma "who answers" 3087:56526
const THREAD_W = 654 // Figma "thread" 3087:56474
const MAX_SEATS = 6
const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Person/Face 1019:6903 (Open Peeps, CC0): character circle + bust layers, insets copied from Figma ---------- */
const BG = { 1: 'c9ca8', 9: 'c9ca8', 2: '89342', 10: '89342', 3: 'c73b0', 11: 'c73b0', 4: '6e420', 12: '6e420', 5: '9bb58', 13: '9bb58', 6: '513e8', 14: '513e8', 7: '451c0', 8: '8baad' }
const BODY = {
  1: ['39.47% 15.37% 10.36% 13.07%', '22cd3'], 9: ['39.47% 15.37% 10.36% 13.07%', '5ee53'],
  2: ['40.64% 15.98% 12.62% 14.99%', '99474'], 3: ['40.64% 15.98% 12.62% 14.99%', '99474'],
  4: ['39.6% 15.69% 11.07% 11.98%', '765c3'], 5: ['39.59% 16.48% 12.27% 14.58%', '47f48'], 8: ['39.59% 16.48% 12.27% 14.58%', '5d173'],
  6: ['38.94% 16.1% 10.59% 16.15%', 'e2eaa'], 7: ['39.65% 16.03% 12% 15.99%', 'e8014'], 10: ['39.65% 16.03% 12% 15.99%', 'e8014'],
  11: ['39.63% 15.28% 10.58% 15%', '61fa7'], 14: ['39.63% 15.28% 10.58% 15%', 'd2f41'],
  12: ['39.13% 15.25% 11.43% 15.27%', '47fb5'], 13: ['37.31% 7.59% 12.84% 15.63%', 'd7ee2'],
}
const HEAD = {
  1: ['15.63% 17.75% 50.92% 29.04%', '979bf'], 2: ['12.88% 21.51% 54.7% 27.27%', 'fe42c'], 3: ['12.12% 29.11% 54.78% 30.54%', '98729'],
  4: ['9% 18.78% 52.7% 23.04%', 'f7d72'], 5: ['12.5% 29.46% 55.35% 32.2%', '3e8c2'], 6: ['9% 18.78% 52.7% 23.04%', 'c92df'],
  7: ['15.96% 29.64% 55.46% 36.66%', 'f36be'], 8: ['13.21% 28.95% 50.47% 28.41%', '3f8ad'], 9: ['5.42% 28.12% 55.17% 23.93%', '122a1'],
  10: ['15.49% 29.04% 54.89% 32.97%', '307fa'], 11: ['15.36% 29.56% 55.34% 30.97%', '5a7e1'], 12: ['10.9% 30.09% 55.43% 36.31%', '5da3e'],
  13: ['5.42% 28.12% 55.17% 23.94%', 'bf127'], 14: ['15.05% 29.79% 54.55% 31.41%', '9f628'],
}
const FACE_DEFAULT = ['27.23% 32.44% 60.25% 51.36%', '25c73']
const FACE = {
  7: ['26.19% 31.28% 60.64% 49.86%', '487cd'], 8: ['27.69% 32.57% 60.8% 51.45%', '08be9'], 12: ['25.61% 33.75% 58.83% 51.08%', 'ba638'],
  13: ['27.83% 33.46% 60.23% 56.56%', '39fb8'], 14: ['28.08% 31.71% 58.48% 51.1%', '43959'],
}
const EXTRA = {
  1: [['32.81% 31.84% 54.11% 43.33%', '6933a']], 2: [['33.95% 29.08% 61.75% 51.97%', '764cd']], 3: [['27.97% 27.54% 64.37% 38.09%', '59e03']],
  5: [['35.11% 30.4% 60.37% 52.67%', 'dd521']], 7: [['33.78% 31.93% 54.12% 43.53%', 'c719a']], 9: [['33.78% 31.93% 54.12% 43.53%', 'c719a']],
  11: [['35.51% 30.71% 60.6% 53.74%', '2895a'], ['28.01% 27.55% 64.15% 35.75%', 'ae609']],
  14: [['33.78% 31.93% 54.12% 43.53%', 'c719a'], ['28.07% 25.97% 63.85% 36.72%', '97493']],
}
function Face({ p, size }) {
  const layers = [BODY[p], HEAD[p], FACE[p] || FACE_DEFAULT, ...(EXTRA[p] || [])]
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size }} aria-hidden>
      <img alt="" src={`${A}${BG[p]}.svg`} className="absolute inset-0 block size-full max-w-none" draggable={false} />
      <span className="absolute overflow-hidden" style={{ inset: '-3.13% -11.51% -62.18% -10.94%' }}>
        {layers.map(([inset, f], i) => (
          // a replaced element ignores opposing insets, so each layer is a box with the image filling it
          <span key={i} className="absolute block" style={{ inset }}>
            <img alt="" src={`${A}${f}.svg`} className="block size-full max-w-none" draggable={false} />
          </span>
        ))}
      </span>
    </span>
  )
}

/* ---------- groups (14 audience groups of the study) ---------- */
// score = Q5 sign-up score, nope = share that won't sign up (Discussion seating table)
const G = {
  m18: { label: 'Men 18–24', age: '18–24', p: 1, score: 36, nope: 41 },
  m25: { label: 'Men 25–34', age: '25–34', p: 10, score: 29, nope: 48 },
  m35: { label: 'Men 35–44', age: '35–44', p: 3, score: 27, nope: 53 },
  m45: { label: 'Men 45–54', age: '45–54', p: 4, score: 25, nope: 58 },
  m55: { label: 'Men 55+', age: '55+', p: 5, score: 23, nope: 62 },
  w18: { label: 'Women 18–24', age: '18–24', p: 6, score: 21, nope: 67 },
  w25: { label: 'Women 25–34', age: '25–34', p: 2, score: 20, nope: 70 },
  w35: { label: 'Women 35–44', age: '35–44', p: 8, score: 19, nope: 72 },
  w45: { label: 'Women 45–54', age: '45–54', p: 9, score: 18, nope: 75 },
  w55: { label: 'Women 55+', age: '55+', p: 7, score: 16, nope: 80 },
  fin: { label: 'Finance and politics commenters', p: 11, score: 26, nope: 55, interest: true },
  news: { label: 'News and investing readers', p: 12, score: 28, nope: 50, interest: true },
  crypto: { label: 'Crypto app users', p: 13, score: 52, nope: 22, interest: true },
  brand: { label: 'Brand and design followers', p: 14, score: 33, nope: 45, interest: true },
}
const MEN = ['m18', 'm25', 'm35', 'm45', 'm55']
const WOMEN = ['w18', 'w25', 'w35', 'w45', 'w55']
const INTEREST = ['fin', 'news', 'crypto', 'brand']
const ALL = [...MEN, ...WOMEN, ...INTEREST]
const DEFAULT_SEATS = ['m25', 'm35', 'fin', 'w18', 'w45', 'w55'] // Figma 3087:56881
const SPEAK_ORDER = ['m25', 'w18', 'w55', 'fin', 'm35', 'w45', 'm18', 'm45', 'm55', 'w25', 'w35', 'news', 'crypto', 'brand']

const SUGGESTIONS = [
  'What specific text or label would make you stop scrolling past this mark?',
  'Which visual elements would make a crypto or finance logo feel trustworthy',
  'Does pairing this symbol with a full company name change how it reads',
]
const Q5 = 'On Q5 (“Would you sign up for a crypto platform that uses this logo?”), why did your audience group answer differently from most people?'
const OPENING = 'What do you make of this?'

/* answers, in each group's voice (about the logo: a red shape, no name, crypto trust) */
const ANSWERS = {
  label: {
    m18: 'The name, big enough to read on a phone. If I can’t tell who it is in a second, I’m gone.',
    m25: 'Something that says what it does, like ‘trade crypto’ right next to it. Right now it’s a red shape and I’ve already scrolled on.',
    m35: 'A name and one line on who regulates them. Without that it looks like every other coin project I ignore.',
    m45: 'Who’s behind it. A company name I can search. A shape on its own tells me nothing.',
    m55: 'A proper name, written out. I don’t hand money to a symbol, I hand it to a company.',
    w18: 'Honestly just the name. The red is fine, but I need to know who I’m trusting.',
    w25: 'A short line that says what it is. Red with no words feels like a warning, not a brand.',
    w35: 'A real company name, maybe how long they’ve been around. Something that tells me they’ll still be there next year.',
    w45: 'The name of the company and that it’s regulated. Then I’d read on. Without it I assume it’s a scam.',
    w55: 'A plain company name under it, in words I can read. If I can look it up and find real people behind it, I’d stop and read.',
    fin: 'A regulator or a bank partner named next to it. In finance, that’s the label people actually check.',
    news: 'The full name and who runs it. I read about crypto collapses every week, so I want names.',
    crypto: 'The app name. People in crypto know names, not shapes. Give me something to search for.',
    brand: 'A wordmark beside the symbol. The shape is strong, but on its own it doesn’t carry a name yet.',
  },
  visual: {
    m18: 'Simple and clean is fine, but it needs a name. The red shape looks more like a gaming brand than money.',
    m25: 'Something that looks like the bank apps I already use. Clean, a name, calmer colours. Red feels like an alert.',
    m35: 'Steady shapes and a name in a serious font. This one looks a bit sharp for where I’d keep money.',
    m45: 'Muted colours and a wordmark. Bright red with no text reads like a warning light to me.',
    m55: 'Something that looks established. A name, a plain font, no loud colours. This looks too new.',
    w18: 'I like bold, but bold plus a name. Without it, it’s just a red thing in my feed.',
    w25: 'Softer colours, or at least a name next to it. The red feels like an error message.',
    w35: 'A name and a calmer colour. I want it to feel like a bank, not a sale banner.',
    w45: 'Blue or green and a clear name. Red with nothing else makes me think something went wrong.',
    w55: 'Calm colours and a name written out. Red makes me think of losses, not somewhere safe for my savings.',
    fin: 'Colours people link to stability, plus a name. In finance, red usually means the market dropped.',
    news: 'A wordmark and colours that don’t shout. Every crypto story I read has a logo like this on a falling chart.',
    crypto: 'Red is fine for crypto, we’re used to bold. It still needs the name so I can find the app.',
    brand: 'The shape is good. Pair it with a wordmark and a calmer second colour and it starts to feel trustworthy.',
  },
  open: {
    m25: 'Honestly it looks like a warning sign. A red shape and no name, I’d scroll right past it.',
    w18: 'The red doesn’t bother me. The missing name does. Who am I trusting with my money?',
    w55: 'Same here. I wouldn’t put savings anywhere I can’t put a name to. It has to tell me who they are.',
    fin: 'In finance, red means losses. Add no name to that and you’ve lost me before the pitch starts.',
    m35: 'I’m less bothered. It’s clean. But I’d still want a name before I signed up for anything.',
    w45: 'It’s not ugly, it’s anonymous. That’s already the problem with crypto, and this doesn’t fix it.',
    m18: 'It looks like a gaming brand. Fine for that, odd for money.',
    m45: 'It’s sharp, I’ll give it that. Sharp isn’t what I want from where I keep money.',
    m55: 'I don’t trust what I can’t name. Simple as that.',
    w25: 'It reads like an error icon to me. Add a name and maybe it becomes a brand.',
    w35: 'I’d want to know they’ll be around next year. A shape doesn’t tell me that.',
    news: 'Every crypto collapse I’ve read about had a logo like this. A name would help.',
    crypto: 'Crypto people won’t mind the red. They’ll mind not finding the app.',
    brand: 'The mark has potential. It just isn’t doing the job of a name yet.',
  },
}
const PREV_ANSWERS = {
  w55: 'I wouldn’t put my money anywhere that shows me a red shape with no name and no explanation. Crypto already feels risky to me, so I need something real to trust, not a pretty symbol.',
  m25: 'I didn’t say yes, I was more on the fence. The logo says nothing to me either way, so it’s not a reason to sign up or to run.',
}

/* ---------- thread items ---------- */
let uid = 0
const nextId = () => `fu${++uid}`
const you = (text, time, live = false) => ({ type: 'you', id: nextId(), text, time, live })
const askAnswers = (groups, angle, opts = {}) => ({
  type: 'answers', kind: 'ask', id: nextId(), date: 'Now', live: false, frozen: false, k: 0,
  rows: groups.map((g) => ({ g, meta: `scored ${G[g].score} of 100`, text: (opts.texts || ANSWERS[angle])[g] })),
  ...opts,
})
const talk = (speakers, firstMeta, texts, opts = {}) => ({
  type: 'answers', kind: 'talk', id: nextId(), date: 'Now', live: false, frozen: false, k: 0,
  rows: speakers.map((g, i) => ({ g, meta: i === 0 ? firstMeta : `replying to ${G[speakers[i - 1]].label}`, text: texts[g] })),
  ...opts,
})
const bySpeakOrder = (ids) => [...ids].sort((a, b) => SPEAK_ORDER.indexOf(a) - SPEAK_ORDER.indexOf(b))
const byNope = (ids) => [...ids].sort((a, b) => G[a].nope - G[b].nope)
const busy = (items) => items.some((it) => it.type === 'answers' && it.k < it.rows.length)

function initialState(demo) {
  const askItems = [
    you(Q5, 'Oct 22'),
    askAnswers(['w55', 'm25'], null, { texts: PREV_ANSWERS, date: 'Oct 22', k: 2 }),
  ]
  if (demo === 'answers-coming') askItems.push(you(SUGGESTIONS[0], 'Now'), askAnswers(['w55', 'm25'], 'label', { frozen: true }))
  const discItems = [{ type: 'seat', id: nextId(), seated: null }]
  if (demo === 'discussion-coming') {
    discItems[0].seated = byNope(DEFAULT_SEATS)
    discItems.push(you(OPENING, 'Now'), talk(bySpeakOrder(DEFAULT_SEATS), 'opened', ANSWERS.open, { k: 2, frozen: true }))
  }
  return {
    mode: demo === 'discussion' || demo === 'discussion-coming' ? 'disc' : 'ask',
    askSel: demo === 'ask-two' || demo === 'answers-coming' ? ['w55', 'm25'] : [],
    discSel: DEFAULT_SEATS,
    askItems,
    discItems,
    askValue: demo === 'ask-two' ? SUGGESTIONS[0] : '',
    discValue: demo === 'discussion-coming' ? '' : OPENING,
    hover: demo === 'hover-suggestion' ? 0 : null,
    used: demo === 'answers-coming' ? [SUGGESTIONS[0]] : [],
  }
}

/* ---------- thread scrolling: stick to the bottom while new content arrives, smooth unless reduced motion ---------- */
function useThread() {
  const scroller = useRef(null)
  const content = useRef(null)
  const fade = useRef(null)
  const pinned = useRef(true)
  const auto = useRef(false)
  useLayoutEffect(() => {
    const s = scroller.current
    const c = content.current
    s.scrollTop = s.scrollHeight
    const gap = () => s.scrollHeight - s.scrollTop - s.clientHeight
    const onScroll = () => {
      if (auto.current) { if (gap() < 2) auto.current = false }
      else pinned.current = gap() < 48
      fade.current?.classList.toggle('is-on', s.scrollTop > 2)
    }
    const userMove = () => { auto.current = false }
    onScroll()
    let last = c.offsetHeight
    const ro = new ResizeObserver(() => {
      const h = c.offsetHeight
      if (h > last && pinned.current && gap() > 1) {
        auto.current = true
        s.scrollTo({ top: s.scrollHeight, behavior: still() ? 'auto' : 'smooth' })
      }
      last = h
    })
    ro.observe(c)
    s.addEventListener('scroll', onScroll, { passive: true })
    s.addEventListener('wheel', userMove, { passive: true })
    s.addEventListener('touchmove', userMove, { passive: true })
    return () => {
      ro.disconnect()
      s.removeEventListener('scroll', onScroll)
      s.removeEventListener('wheel', userMove)
      s.removeEventListener('touchmove', userMove)
    }
  }, [])
  const pin = () => { pinned.current = true }
  return { scroller, content, fade, pin }
}

/* ---------- pieces ---------- */
function Sender({ date }) {
  return (
    <div className="flex items-center gap-[8px]">
      <div className="flex items-center gap-[6px]">
        <img alt="" src={`${A}9aed6.svg`} className="block size-[20px] shrink-0" />
        <span className="whitespace-nowrap text-[12px] font-medium leading-[16px] text-white/85">Planetarium</span>
      </div>
      <span className="whitespace-nowrap text-[12px] leading-[16px] text-white/40">{date}</span>
    </div>
  )
}

function YouMessage({ item }) {
  return (
    <div className={`flex w-full flex-col items-end gap-[8px] ${item.live ? 'fu-in' : ''}`}>
      <div className="flex items-center gap-[8px] whitespace-nowrap text-[12px] leading-[16px]">
        <span className="font-medium text-white/85">You</span>
        <span className="text-white/40">{item.time}</span>
      </div>
      <div className="rounded-[16px] rounded-tr-[4px] bg-white/[0.04] px-[16px] py-[12px]" style={{ width: 'min(552px, 100%)' }}>
        <p className="text-[14px] leading-[20px] text-white">{item.text}</p>
      </div>
    </div>
  )
}

/* an answer streams in word by word, written straight to the DOM (no React render per word) */
function Quote({ text, stream }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const full = `“${text}”`
    if (!stream || still()) { el.textContent = full; return }
    const words = full.split(' ')
    let i = 0
    el.textContent = ''
    const t = setInterval(() => {
      i += 1
      el.textContent = words.slice(0, i).join(' ')
      if (i >= words.length) clearInterval(t)
    }, 34)
    return () => clearInterval(t)
  }, [text, stream])
  return <p ref={ref} className="w-full text-[14px] leading-[20px] text-white/85" />
}

function AnswerRow({ row, state, live, animateIn }) {
  const meta = state === 'done' ? row.meta : state === 'writing' ? 'writing an answer' : 'waiting'
  return (
    <div className={`flex w-full items-start gap-[12px] ${animateIn ? 'fu-in' : ''}`}>
      <div className="shrink-0 pt-[8px]"><Face p={G[row.g].p} size={24} /></div>
      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <div className="flex items-baseline gap-[8px] whitespace-nowrap text-[12px] leading-[16px]">
          <span className="font-medium text-white">{G[row.g].label}</span>
          <span key={meta} className={`text-[#9e9e9e] ${live ? 'fu-fade' : ''}`}>{meta}</span>
        </div>
        {state === 'done' ? (
          <Quote text={row.text} stream={live} />
        ) : (
          <div className="flex w-full flex-col gap-[8px] py-[6px]">
            <div className={`fu-line ${state === 'writing' ? 'is-live' : 'is-wait'}`} style={{ width: 472 }} />
            <div className={`fu-line ${state === 'writing' ? 'is-live' : 'is-wait'}`} style={{ width: 296 }} />
          </div>
        )}
      </div>
    </div>
  )
}

function StatusLine({ item }) {
  const n = item.rows.length
  const done = item.k >= n
  if (done) {
    const label = item.kind === 'talk' ? `All ${n} groups have spoken` : `${n} ${n === 1 ? 'group' : 'groups'} answered`
    const note = item.kind === 'talk' ? null
      : n === 1 ? 'The answer is specific to Studio Maydit' : n === 2 ? 'Both answers are specific to Studio Maydit' : `All ${n} answers are specific to Studio Maydit`
    return (
      <div key="done" className={`flex items-center gap-[8px] ${item.live ? 'fu-fade' : ''}`}>
        <div className="flex items-center gap-[4px]">
          <img alt="" src={`${A}93eb4.svg`} className="block size-[14px] shrink-0" />
          <span className="whitespace-nowrap text-[12px] font-medium leading-[16px] text-[#00d492]">{label}</span>
        </div>
        {note && <span className="truncate text-[12px] leading-[16px] text-[#9e9e9e]">{note}</span>}
      </div>
    )
  }
  const title = item.kind === 'talk' ? 'Groups are talking' : `Asking ${n} ${n === 1 ? 'group' : 'groups'}`
  const count = item.kind === 'talk' ? `${item.k} of ${n} have spoken` : `${item.k} of ${n} answered`
  return (
    <div key="busy" className="flex items-center gap-[8px]">
      <img alt="" src={`${A}d77c6.svg`} className="fu-spin block size-[24px] shrink-0" />
      <span className="whitespace-nowrap text-[12px] font-medium leading-[16px] text-white/85">{title}</span>
      <span key={item.k} className={`whitespace-nowrap text-[12px] leading-[16px] text-[#9e9e9e] ${item.live || item.frozen ? 'fu-fade' : ''}`}>{count}</span>
    </div>
  )
}

function ReadInFull({ onClick, live }) {
  return (
    <button type="button" onClick={onClick} className={`fu-btn pl-btn flex items-center gap-[6px] py-[5px] pl-[9px] pr-[7px] ${live ? 'fu-in' : ''}`}>
      <span className="whitespace-nowrap text-[12px] font-medium leading-[16px] text-white">Read them in full</span>
      <img alt="" src={`${A}b4249.svg`} className="block size-[12px] shrink-0" />
    </button>
  )
}

function AnswersMessage({ item, onReadInFull }) {
  const n = item.rows.length
  const done = item.k >= n
  // a discussion shows who has spoken plus the one writing now; an ask lists every group from the start
  const rows = item.kind === 'talk' ? item.rows.slice(0, Math.min(n, item.k + 1)) : item.rows
  const d = (ms) => (item.live ? { animationDelay: `${ms}ms` } : undefined)
  return (
    <div className="flex w-full flex-col items-start gap-[8px]">
      <div className={item.live ? 'fu-in' : ''} style={d(120)}><Sender date={item.date} /></div>
      <div className="flex w-full flex-col items-start gap-[12px]">
        <div className={item.live ? 'fu-in' : ''} style={d(170)}><StatusLine item={item} /></div>
        <div className="flex w-full flex-col items-start gap-[8px]">
          <div className={`flex w-[560px] max-w-full flex-col gap-[16px] rounded-[12px] border border-white/[0.08] bg-white/[0.04] p-[15px] ${item.live ? 'fu-in' : ''}`} style={d(220)}>
            {rows.map((row, i) => (
              <AnswerRow
                key={row.g}
                row={row}
                state={i < item.k ? 'done' : i === item.k ? 'writing' : 'waiting'}
                live={item.live}
                animateIn={item.kind === 'talk' && item.live && i > 0}
              />
            ))}
          </div>
          {done && item.kind === 'ask' && <ReadInFull live={item.live} onClick={onReadInFull} />}
        </div>
      </div>
    </div>
  )
}

function SeatMessage({ item, sel, animateRows }) {
  const seated = item.seated || byNope(sel)
  const pcts = seated.map((g) => G[g].nope)
  return (
    <div className="flex w-full flex-col items-start gap-[8px]">
      <Sender date="Now" />
      <div className="flex w-full flex-col items-start gap-[12px]">
        <p className="w-[560px] max-w-full text-[14px] leading-[20px] text-white">
          I seated the 6 groups that answered most unlike each other on signing up. Swap anyone on the right, then open with a question.
        </p>
        <div className="flex w-[560px] max-w-full flex-col gap-[12px] rounded-[12px] border border-white/[0.08] bg-white/[0.04] p-[15px]">
          <div className="flex items-center justify-between whitespace-nowrap text-[12px] leading-[16px]">
            <span className="font-medium text-white">Seated now</span>
            <span className="text-[#9e9e9e]">won’t sign up</span>
          </div>
          <div className="flex w-full flex-col gap-[8px]">
            {seated.map((g) => (
              <div key={g} className={`flex w-full items-center gap-[8px] ${animateRows ? 'fu-in' : ''}`}>
                <Face p={G[g].p} size={20} />
                <span className="min-w-0 flex-1 truncate text-[14px] leading-[18px] text-white/85">{G[g].label}</span>
                <span className="tabular whitespace-nowrap text-[14px] font-medium leading-[18px] text-white">{G[g].nope}%</span>
              </div>
            ))}
          </div>
          {seated.length > 1 && (
            <p className="text-[12px] leading-[16px] text-[#9e9e9e]">
              From {Math.min(...pcts)}% to {Math.max(...pcts)}% so the talk opens on real disagreement.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function ForwardIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="block shrink-0">
      <path d="M8.45833 9.91667L11.375 7L8.45833 4.08333M11.375 7L5.54167 7C4.56944 7 2.625 7.58333 2.625 9.91667" strokeWidth="0.875" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Composer({ value, onChange, placeholder, preview, onSend, canSend, label, inputRef }) {
  const showPreview = preview && !value
  return (
    <div className={`flex w-full flex-col items-start ${label ? 'gap-[8px]' : ''}`}>
      {label && <div className="pl-[16px] text-[12px] font-medium leading-[16px] text-white/85">{label}</div>}
      <div className="fu-input flex w-full items-center gap-[12px] py-[7px] pl-[15px] pr-[7px]">
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputRef}
            className="fu-field"
            value={value}
            placeholder={showPreview ? '' : placeholder}
            aria-label={placeholder || label}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend() } }}
          />
          {showPreview && <span key={preview} className="fu-preview fu-fade">{preview}</span>}
        </div>
        <button type="button" aria-label="Send" className={`fu-go pl-send ${canSend ? 'pl-send-ready' : ''}`} onClick={onSend} aria-disabled={!canSend}>
          <img alt="" src={`${A}3cd6f.svg`} className="relative block size-[14px]" />
        </button>
      </div>
    </div>
  )
}

/* chat column: scrolling thread capped at the Figma thread width, composer pinned below at the same width */
function ChatView({ on, items, renderItem, footer, threadRef }) {
  const { scroller, content, fade } = threadRef
  return (
    <div className={`fu-view flex h-full min-h-0 flex-col gap-[16px] py-[20px] ${on ? 'is-on' : ''}`} inert={!on} data-off={on ? undefined : ''}>
      <div className="relative min-h-0 flex-1">
        <div ref={fade} className="fu-fade-top" />
        <div ref={scroller} className="pl-scroll h-full overflow-y-auto pl-[28px] pr-[32px]">
          <div ref={content} className="mx-auto flex w-full flex-col gap-[32px]" style={{ maxWidth: THREAD_W }}>
            {items.map(renderItem)}
          </div>
        </div>
      </div>
      <div className="shrink-0 pl-[28px] pr-[32px]">
        <div className="mx-auto w-full" style={{ maxWidth: THREAD_W }}>{footer}</div>
      </div>
    </div>
  )
}

function GroupRow({ id, checked, disabled, dim, onToggle }) {
  const g = G[id]
  const color = checked || !dim ? '#fff' : g.interest ? '#808080' : 'rgba(255,255,255,0.85)'
  const toggle = () => { if (!disabled) onToggle(id) }
  return (
    <div
      role="checkbox"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      aria-label={g.label}
      tabIndex={disabled ? -1 : 0}
      className="pl-row fu-row flex w-full items-center gap-[8px] rounded-[6px] px-[8px] py-[4px]"
      onClick={toggle}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle() } }}
    >
      <SquareCheck on={checked} />
      <Face p={g.p} size={20} />
      <span className="fu-row-label min-w-0 flex-1 truncate text-[14px] leading-[18px]" style={{ color }}>{g.interest ? g.label : g.age}</span>
    </div>
  )
}

function Chunk({ label, ids, children }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[8px]">
      <div className="pl-[8px] text-[12px] leading-[16px] text-[#9e9e9e]">{label}</div>
      <div className="flex w-full flex-col gap-[4px]">{ids.map(children)}</div>
    </div>
  )
}

function GroupPanel({ on, title, count, helper, helperOn, sel, limit, onToggle, onClear }) {
  const set = new Set(sel)
  const full = limit != null && set.size >= limit
  const row = (id) => (
    <GroupRow key={id} id={id} checked={set.has(id)} disabled={full && !set.has(id)} dim={set.size > 0} onToggle={onToggle} />
  )
  // Figma drops the helper once groups are picked (3087:56611), so the rows move up 24px.
  // FLIP: the rows jump in layout, then glide from where they were (transform only).
  const rowsRef = useRef(null)
  const lastTop = useRef(null)
  useLayoutEffect(() => {
    const el = rowsRef.current
    const top = el.offsetTop
    const dy = lastTop.current == null ? 0 : lastTop.current - top
    lastTop.current = top
    if (!dy || still() || !on) return
    el.style.transition = 'none'
    el.style.transform = `translate3d(0, ${dy}px, 0)`
    void el.offsetHeight
    el.style.transition = 'transform 260ms var(--ease-out)'
    el.style.transform = ''
  }, [helperOn]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`fu-view pl-scroll flex flex-col gap-[20px] overflow-y-auto ${on ? 'is-on' : ''}`} inert={!on}>
      <div className="flex w-full flex-col gap-[8px]">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-[6px] whitespace-nowrap rounded-[8px] bg-[rgba(0,212,146,0.14)] px-[8px] py-[4px] text-[14px] leading-[20px] text-[#00d492]">
            <span className="font-medium">{title}</span>
            <span key={count} className="pl-count opacity-70">{count}</span>
          </div>
          {onClear && (
            <button type="button" className={`fu-clear ${set.size ? '' : 'is-off'}`} onClick={onClear} tabIndex={set.size ? 0 : -1}>Clear</button>
          )}
        </div>
        {helperOn && <p className="fu-helper fu-fade text-[12px] leading-[16px] text-[#9e9e9e]">{helper}</p>}
      </div>
      <div ref={rowsRef} className="flex w-full flex-col gap-[20px]">
        <div className="flex w-full items-start gap-[8px]">
          <Chunk label="Men" ids={MEN}>{row}</Chunk>
          <Chunk label="Women" ids={WOMEN}>{row}</Chunk>
        </div>
        <Chunk label="Interest groups" ids={INTEREST}>{row}</Chunk>
      </div>
    </div>
  )
}

function ModeSwitch({ mode, onChange }) {
  return (
    <div className={`fu-switch w-full ${mode === 'disc' ? 'is-disc' : ''}`} role="tablist" aria-label="How groups answer">
      <span className="fu-switch-pill" aria-hidden />
      <button type="button" role="tab" aria-selected={mode === 'ask'} className={`fu-opt ${mode === 'ask' ? 'is-on' : ''}`} onClick={() => onChange('ask')}>
        <img alt="" src={`${A}3bda8.svg`} className="block size-[14px]" />Ask groups
      </button>
      <button type="button" role="tab" aria-selected={mode === 'disc'} className={`fu-opt ${mode === 'disc' ? 'is-on' : ''}`} onClick={() => onChange('disc')}>
        <img alt="" src={`${A}a2d34.svg`} className="block size-[14px]" />Discussion
      </button>
    </div>
  )
}

/* ---------- the tab ---------- */
function FollowUpsInner({ demo, onReadInFull }) {
  const [s, setS] = useState(() => initialState(demo))
  const set = (patch) => setS((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }))
  const askThread = useThread()
  const discThread = useThread()
  const askInput = useRef(null)
  const timers = useRef(new Map())
  const mounted = useRef(false)
  useEffect(() => { mounted.current = true }, [])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // answers arrive one by one: one timer per (message, answer) so unrelated renders never restart the wait
  useEffect(() => {
    for (const key of ['askItems', 'discItems']) {
      for (const it of s[key]) {
        if (it.type !== 'answers' || it.frozen || it.k >= it.rows.length) continue
        const tk = `${it.id}:${it.k}`
        if (timers.current.has(tk)) continue
        const n = it.rows.length
        const delay = it.kind === 'talk' ? (it.k === 0 ? 1400 : 1800) : it.k === 0 ? 1400 : n > 4 ? 600 : 1200
        timers.current.set(tk, setTimeout(() => {
          set((prev) => ({ [key]: prev[key].map((x) => (x.id === it.id ? { ...x, k: x.k + 1 } : x)) }))
        }, delay))
      }
    }
  }, [s.askItems, s.discItems]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ask groups */
  const askBusy = busy(s.askItems)
  const askCount = s.askSel.length || ALL.length
  const askPlaceholder = `Ask ${askCount} audience ${askCount === 1 ? 'group' : 'groups'} a follow-up`
  const suggestions = askBusy ? [] : SUGGESTIONS.filter((q) => !s.used.includes(q))
  const askCanSend = !askBusy && s.askValue.trim().length > 0
  const sendAsk = () => {
    const q = s.askValue.trim()
    if (!q || askBusy) return
    const groups = s.askSel.length ? s.askSel : ALL
    const angle = q === SUGGESTIONS[1] ? 'visual' : 'label'
    askThread.pin()
    set((prev) => ({
      askItems: [...prev.askItems, you(q, 'Now', true), askAnswers(groups, angle, { live: true })],
      askValue: '', hover: null, used: [...prev.used, q],
    }))
  }
  const toggleAsk = (id) => set((prev) => ({ askSel: prev.askSel.includes(id) ? prev.askSel.filter((x) => x !== id) : [...prev.askSel, id] }))

  /* discussion */
  const seat = s.discItems[0]
  const talks = s.discItems.filter((it) => it.type === 'answers')
  const seating = talks.length === 0
  const discBusy = busy(s.discItems)
  const discCanSend = !discBusy && s.discValue.trim().length > 0 && (!seating || s.discSel.length >= 2)
  const sendDisc = () => {
    if (!discCanSend) return
    const q = s.discValue.trim()
    discThread.pin()
    set((prev) => {
      if (prev.discItems.length === 1) {
        const seated = byNope(prev.discSel)
        return {
          discItems: [{ ...prev.discItems[0], seated }, you(q, 'Now', true), talk(bySpeakOrder(prev.discSel), 'opened', ANSWERS.open, { live: true })],
          discValue: '',
        }
      }
      const speakers = bySpeakOrder(prev.discItems[0].seated).slice(0, 3)
      return { discItems: [...prev.discItems, you(q, 'Now', true), talk(speakers, 'replying to You', ANSWERS.label, { live: true })], discValue: '' }
    })
  }
  const toggleDisc = (id) => set((prev) => {
    if (prev.discSel.includes(id)) return { discSel: prev.discSel.filter((x) => x !== id) }
    if (prev.discSel.length >= MAX_SEATS) return {}
    return { discSel: [...prev.discSel, id] }
  })

  const renderAsk = (it) => (it.type === 'you' ? <YouMessage key={it.id} item={it} /> : <AnswersMessage key={it.id} item={it} onReadInFull={onReadInFull} />)
  const renderDisc = (it) => (
    it.type === 'seat' ? <SeatMessage key={it.id} item={it} sel={s.discSel} animateRows={mounted.current && seating} />
      : it.type === 'you' ? <YouMessage key={it.id} item={it} />
        : <AnswersMessage key={it.id} item={it} />
  )

  const askFooter = (
    <div className="flex w-full flex-col items-start gap-[12px]">
      {suggestions.length > 0 && (
        <div className="flex w-full flex-col items-start gap-[8px] pl-[16px]" onMouseLeave={() => set({ hover: null })}>
          {suggestions.map((q, i) => (
            <div
              key={q}
              role="button"
              tabIndex={0}
              className={`fu-sugg flex w-full items-center gap-[8px] ${s.hover === i ? 'is-hot' : ''}`}
              onMouseEnter={() => set({ hover: i })}
              onFocus={() => set({ hover: i })}
              onBlur={() => set({ hover: null })}
              onClick={() => { set({ askValue: q, hover: null }); askInput.current?.focus() }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set({ askValue: q, hover: null }); askInput.current?.focus() } }}
            >
              <ForwardIcon />
              <span className="min-w-0 flex-1 truncate text-[14px] leading-[18px]">{q}</span>
            </div>
          ))}
        </div>
      )}
      <Composer
        inputRef={askInput}
        value={s.askValue}
        onChange={(v) => set({ askValue: v })}
        placeholder={askPlaceholder}
        preview={s.hover != null ? suggestions[s.hover] : null}
        onSend={sendAsk}
        canSend={askCanSend}
      />
    </div>
  )
  const discFooter = (
    <Composer
      value={s.discValue}
      onChange={(v) => set({ discValue: v })}
      label={seating ? 'Opening question' : null}
      placeholder={seating ? OPENING : 'Add to the discussion'}
      onSend={sendDisc}
      canSend={discCanSend}
    />
  )

  return (
    <div className="flex min-h-0 min-w-0 flex-1 self-stretch">
      <div className="fu-stack min-w-0 flex-1">
        <ChatView on={s.mode === 'ask'} items={s.askItems} renderItem={renderAsk} footer={askFooter} threadRef={askThread} />
        <ChatView on={s.mode === 'disc'} items={s.discItems} renderItem={renderDisc} footer={discFooter} threadRef={discThread} />
      </div>
      <aside className="flex h-full min-h-0 shrink-0 flex-col gap-[32px] border-l border-white/[0.06] py-[20px] pl-[23px] pr-[24px]" style={{ width: PANEL_W }}>
        <ModeSwitch mode={s.mode} onChange={(mode) => set({ mode, hover: null })} />
        <div className="fu-stack min-h-0 flex-1">
          <GroupPanel
            on={s.mode === 'ask'}
            title="Who answers"
            count={askCount}
            helper="Everyone answers. Pick groups to ask only them."
            helperOn={s.askSel.length === 0}
            sel={s.askSel}
            onToggle={toggleAsk}
            onClear={() => set({ askSel: [] })}
          />
          <GroupPanel
            on={s.mode === 'disc'}
            title="Who takes part"
            count={s.discSel.length}
            helper="Up to 6 groups. Uncheck one to swap it out."
            helperOn
            sel={seat.seated && !seating ? seat.seated : s.discSel}
            limit={MAX_SEATS}
            onToggle={seating ? toggleDisc : () => {}}
          />
        </div>
      </aside>
    </div>
  )
}

/**
 * Follow-ups tab content (chat column + Ask groups / Discussion panel).
 * @param {{ demo?: 'ask-everyone'|'hover-suggestion'|'ask-two'|'answers-coming'|'discussion'|'discussion-coming', onReadInFull?: () => void }} props
 * Changing `demo` restarts the tab in that state; the two "coming in" demos are frozen mid-way.
 */
export default function FollowUps({ demo = 'ask-everyone', onReadInFull }) {
  return <FollowUpsInner key={demo} demo={demo} onReadInFull={onReadInFull} />
}
