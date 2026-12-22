import { clamp, scrollY, watch } from '../../homepage/util.js'
import { createStory } from '../story.js'

/* The three rules' scroll story: `s` rests on 0, 1, 2. The bend in the line slides from one rule to the next, the light
   on the lens turns to face it, and the record inside changes with the rule. Both ways, at the reader's pace. */
export const PIN = 176, GO = [[22, 72], [100, 150]]
const TOP = 88, EACH = 134, END = 504

const n = (v) => +v.toFixed(2)
export function bend(s) {
  const c = TOP + EACH * s, a = Math.max(0, c - 104), k = (c - a) / 2
  return `M104 0V${n(a)}C104 ${n(a + k)} 0 ${n(c - k)} 0 ${n(c)}C0 ${n(c + 52)} 104 ${n(c + 52)} 104 ${n(c + 104)}V${END}`
}
// the lit part ends just past the bend
export const reach = (s) => TOP + EACH * s + 64
const WORDS = [1, 0.1, 0.88] // the test data on the rim: lit, sealed, opened

export function startRules({ root, sc, geo, still }) {
  const q = (c) => [...root.querySelectorAll(c)]
  const lines = q('.ru-path'), grad = q('.ru-grad'), turn = q('.ru-turn'), test = q('.ru-test')[0], steps = q('.ru-rule > button')
  const story = createStory(GO)
  let raf = 0, last = 0, on = false, step = -1, was = -1
  const draw = (s) => {
    if (s === was) return
    was = s
    const d = bend(s), y2 = reach(s), head = n((y2 - 64) / y2)
    for (const p of lines) p.setAttribute('d', d)
    for (const g of grad) { g.setAttribute('y2', n(y2)); g.children[2].setAttribute('offset', head); g.children[1].setAttribute('offset', n(head * 0.6)) }
    for (const t of turn) t.style.transform = `rotate(${n(-35 * s)}deg)`
    const i = Math.min(1, Math.floor(s)), f = clamp(s - i)
    test.style.opacity = n(WORDS[i] + (WORDS[i + 1] - WORDS[i]) * f)
    const k = Math.round(s)
    if (k !== step) { step = k; root.dataset.step = k; for (const b of steps) b.toggleAttribute('aria-current', false); steps[k].setAttribute('aria-current', 'step') }
  }
  const at = (now) => ((scrollY(sc, now) - geo.top) / geo.V) * 100
  if (still) {
    const jump = () => draw(story.rest(at(performance.now())))
    jump(); sc.addEventListener('scroll', jump, { passive: true })
    return { stop: () => sc.removeEventListener('scroll', jump), resize: jump }
  }
  const tick = (now) => {
    raf = on ? requestAnimationFrame(tick) : 0
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    draw(story.tick(at(now), now, dt))
  }
  draw(story.snap(at(performance.now())))
  const un = watch(root, (v) => { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) } })
  return { stop: () => { un(); on = false; cancelAnimationFrame(raf) }, resize: () => {} }
}
