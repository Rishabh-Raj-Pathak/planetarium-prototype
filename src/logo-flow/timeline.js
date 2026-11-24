/* The run as a list of timed events. The stage state at any moment is every event up to then applied
   in order, so the page can start, leave, come back or jump (reduced motion) and always show the right
   thing. Components animate between consecutive states; nothing here knows about pixels. */
import { dealOrder, seatLayout } from './geometry.js'

const clone = (s) => ({ ...s, dealt: [...s.dealt], answered: [...s.answered], steps: { ...s.steps } })

export function buildRun(study, run) {
  const seats = seatLayout(study.groups.length)
  const n = seats.length
  const total = study.groups.length * study.questions.length * study.people
  // the sample's counts are for its 432 answers; another study scales them to its own total
  const scale = (v) => Math.round((v * total) / (run.base || total))
  // a group past the 11th sits in the +N seat, so it has no quote of its own on the stage
  const groupIndex = (name) => { const i = study.groups.findIndex((g) => g.name === name); return i >= 0 && (study.groups.length <= 12 || i < 11) ? i : -1 }
  const ev = []
  const at = (t, f) => ev.push({ t: Math.round(t), f })
  const [b0, b1, b2, b3, b4] = run.beats
  const title = (b) => (typeof b.title === 'function' ? b.title(study.groups.length) : b.title)

  // seats deal in front first, 160ms apart; the back ones once the first answers are landing
  const order = dealOrder(seats)
  const first = Math.min(n, Math.ceil(n * 2 / 3))
  order.forEach((s, i) => at(i < first ? 300 + i * 160 : 3000 + (i - first) * 160, (st) => { st.dealt[s] = true }))

  // answers land in batches; each batch moves the count, the step head and some seat rings
  let prevAnswers = 0
  let prevAnswered = Array(n).fill(0)
  const land = (beat, from, to, batches = 6) => {
    const src = Array.isArray(beat.answered) ? beat.answered : [beat.answered]
    const target = Array.from({ length: n }, (_, i) => src[i % src.length])
    const goal = scale(beat.answers)
    const changed = target.map((k, i) => (k > prevAnswered[i] ? i : -1)).filter((i) => i >= 0)
    for (let b = 1; b <= batches; b++) {
      const t = from + ((to - from) * b) / batches
      const value = Math.round(prevAnswers + ((goal - prevAnswers) * b) / batches)
      const mine = changed.filter((_, k) => k % batches === b - 1)
      at(t, (st) => {
        st.answers = value
        for (const i of mine) st.answered[i] = target[i]
      })
    }
    prevAnswers = goal
    prevAnswered = target
  }

  // 0:20 groups take their seats
  at(0, (st) => { st.beat = 0; st.title = title(b0); st.left = b0.left; st.question = b0.question })
  at(1100, (st) => { st.card = { kind: 'words', key: 'q' + b0.question, question: b0.question, words: b0.words } })
  land(b0, 900, 2400, 4)
  // 0:50 first feelings come in
  at(b1.at, (st) => { st.beat = 1; st.title = title(b1); st.left = b1.left })
  at(b1.at + 400, (st) => { st.card = { ...st.card, words: b1.words.filter(([w]) => b0.words.some(([x]) => x === w)) } })
  at(b1.at + 1200, (st) => { st.card = { ...st.card, words: b1.words } })
  land(b1, b1.at + 200, b2.at - 700)
  // 1:30 brands it brings to mind
  at(b2.at, (st) => { st.beat = 2; st.title = title(b2); st.left = b2.left; st.question = b2.question; st.card = { kind: 'picks', key: 'q' + b2.question, question: b2.question }; st.moons = true })
  land(b2, b2.at + 300, b3.at - 700)
  // 2:20 trust sorts into levels
  at(b3.at, (st) => { st.beat = 3; st.title = title(b3); st.left = b3.left; st.question = b3.question; st.card = { kind: 'split', key: 'q' + b3.question, question: b3.question }; st.moons = false })
  at(b3.at + 300, (st) => { st.levels = true })
  at(b3.at + 1150, (st) => { st.levelLabels = true })
  land(b3, b3.at + 300, b4.at - 800)
  // 3:05 writes up what it means
  at(b4.at, (st) => { st.beat = 4; st.left = b4.left; st.card = null; st.levels = false; st.levelLabels = false })
  at(b4.at + 450, (st) => { st.typing = { text: study.headline, start: b4.at + 450 } })
  land(b4, b4.at + 100, b4.at + 1000, 3)
  at(b4.at + 1000, (st) => { st.steps.answer = 'done'; st.steps.compare = 'now'; st.head = { step: 'compare', p: 0 } })
  at(b4.at + 1100, (st) => { st.dim = true })
  at(b4.at + 1250, (st) => { st.loader = true })
  at(b4.at + 1500, (st) => { st.head = { step: 'compare', p: 1 } })
  at(b4.at + 2100, (st) => { st.steps.compare = 'done'; st.steps.write = 'now'; st.head = { step: 'write', p: 0.04 } })
  ;[[2900, 0.16], [3700, 0.28], [4500, 0.36]].forEach(([dt, p]) => at(b4.at + dt, (st) => { st.head = { step: 'write', p } }))
  // one quote at a time, from the seat that said it; it stays 3s
  for (const b of [b0, b1, b2, b3]) {
    if (!b.quote) continue
    const q = b.quote
    const g = groupIndex(q.group)
    if (g < 0) continue // not in this study (or folded into the +N seat)
    at(q.at, (st) => { st.quote = { key: q.at, seat: g, group: q.group, text: q.text, pill: q.pill, place: q.place } })
    at(q.at + 3000, (st) => { if (st.quote?.key === q.at) st.quote = null })
  }
  at(run.results, (st) => { st.done = true })

  ev.sort((a, b) => a.t - b.t)
  const initial = {
    beat: -1, title: '', left: '', question: 0, answers: 0, total, card: null, quote: null, moons: false,
    levels: false, levelLabels: false, dim: false, loader: false, typing: null, done: false,
    dealt: Array(n).fill(false), answered: Array(n).fill(0),
    steps: { read: 'done', answer: 'now', compare: 'next', write: 'next' }, head: null,
  }
  const stateAt = (t) => {
    const st = clone(initial)
    for (const e of ev) {
      if (e.t > t) break
      e.f(st)
    }
    if (!st.head) st.head = { step: 'answer', p: st.answers / total }
    if (st.steps.answer === 'now') st.head = { step: 'answer', p: st.answers / total }
    st.t = t
    return st
  }
  const times = [...new Set(ev.map((e) => e.t))]
  return { seats, total, stateAt, times, end: run.results }
}

/* "If it runs long" (Figma 3793:14534): 420 of 432 in, the slow groups named at their seats,
   the ring head turns hollow once nothing has landed for a while. */
export function longState(study, run, built, waiting) {
  const st = built.stateAt(run.beats[3].at + 400)
  const slow = run.long.slow.map((name) => study.groups.findIndex((g) => g.name === name)).filter((i) => i >= 0 && i < built.seats.length)
  const answers = Math.round((run.long.answers * built.total) / (run.base || built.total))
  return {
    ...st,
    beat: 3, title: run.long.title(slow.length), left: '', warn: 'Taking longer than usual',
    answers, card: null, quote: null, moons: false, levels: false, levelLabels: false,
    dealt: st.dealt.map(() => true),
    answered: st.answered.map((_, i) => (slow.includes(i) ? 5 : 6)),
    slow, waiting,
    callouts: waiting ? slow.map((i, k) => ({ seat: i, group: study.groups[i].name, text: run.long.note, place: k ? 'below' : 'above' })) : [],
    head: { step: 'answer', p: answers / built.total },
  }
}
