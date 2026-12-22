import { bezier } from '../../components/tripEase.js'
import { clamp, scrollY, watch } from '../../homepage/util.js'
import { createStory, springAt } from '../story.js'
import { createCurtain } from './curtain.js'
import { AUD, createPeople } from './people.js'

/* Runs "How it's built": one loop that reads the scroll, moves the story, and draws the curtain, the people and the
   cards over them from the same number. */

export const PIN = 372                                   // how far the section stays put, in % of the screen
export const GO = [[34, 108], [142, 214], [248, 326]]    // where the scroll walks from one step to the next
const RAIL = [110, 250, 366, 486]
const lerp = (a, b, t) => a + (b - a) * t
const along = (list, s) => { const k = Math.min(list.length - 2, Math.floor(s)); return lerp(list[k], list[k + 1], clamp(s - k)) }
const flight = bezier(0.45, 0, 0.15, 1), sway = bezier(0.37, 0, 0.63, 1)
const unit = (c) => c.map((x) => x / 255)

// each audience's light on the cloth at the four rests: centre, half width at the top and bottom, from, to, then its
// strength at the top, the middle and the bottom. First it rises from the bubble; later the whole width of cloth is theirs
const LIGHT = {
  eye: [[716, 32, 8, 110, 286, 0, 0.14, 0.34], [690, 64, 64, 0, 300, 0.3, 0.12, 0], [666, 48, 48, 0, 240, 0.12, 0.05, 0], [666, 48, 48, 0, 240, 0.08, 0.03, 0]],
  chat: [[880, 32, 8, 112, 288, 0, 0.14, 0.34], [880, 64, 64, 0, 300, 0.3, 0.12, 0], [880, 80, 80, 0, 260, 0.36, 0.144, 0], [880, 80, 80, 0, 260, 0.3, 0.12, 0]],
  tag: [[1046, 32, 8, 110, 286, 0, 0.14, 0.34], [1070, 64, 64, 0, 300, 0.3, 0.12, 0], [1094, 48, 48, 0, 240, 0.12, 0.05, 0], [1094, 48, 48, 0, 240, 0.08, 0.03, 0]],
}

export function startBuilt({ root, sheet, canvas, sc, geo, dark, still }) {
  const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)]
  const story = createStory(GO), people = createPeople({ dark, still }), g = canvas.getContext('2d')
  const el = { head: $('.bt-head'), beam: $('.bt-beam'), gone: $('.bt-gone'), steps: $$('.bt-step'), dots: $$('.bt-seg i'), ask: $('.bt-ask'), reply: $('.bt-reply'), marks: $$('.bt-mark'), rise: $$('.bt-rise') }
  let curtain = null, px = 1, size = { w: 0, h: 0 }, raf = 0, on = false, last = 0, shown = 0, was = { ask: 0, s: null }, pulse = [0, 0, 0], ptr = null, step = -1
  const cloth = () => { try { curtain = createCurtain(sheet, { dark }) } catch (e) { console.warn('curtain:', e); curtain = null } root.classList.toggle('no-cloth', !curtain) }
  cloth()

  const resize = () => {
    const r = canvas.getBoundingClientRect()
    size = { w: canvas.offsetWidth, h: canvas.offsetHeight }
    if (!size.w) return
    px = Math.min(2.5, (r.width / size.w) * Math.min(2, window.devicePixelRatio || 1))
    canvas.width = Math.round(size.w * px); canvas.height = Math.round(size.h * px)
    const q = Math.min(1.25, px); sheet.width = Math.round(size.w * q); sheet.height = Math.round(size.h * q)
  }
  resize()

  // the card point at the top left of the canvas, and its scale. Desktop shows the whole card; a phone walks a camera along it
  const camAt = (s) => {
    if (geo.desk) return { x: 0, y: 0, k: 1 }
    const { w, h } = size, k = Math.min(w / along([476, 580, 380, 400], s), (h - 40) / along([330, 330, 330, 424], s))
    return { k, x: 880 - w / 2 / k, y: along([430, 430, 430, 566], s) - (h - 12) / k }
  }

  const frame = (now) => {
    raf = on ? requestAnimationFrame(frame) : 0
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    const P = ((scrollY(sc, now) - geo.top) / geo.V) * 100
    const s = still ? story.snap(P) : story.tick(P, now, dt)
    if (geo.fade) { const o = clamp(((-P / 100) * geo.V) / geo.fade); if (o !== was.head) { was.head = o; el.head.style.opacity = o; el.head.style.visibility = o ? '' : 'hidden' } }
    if (was.s === null && !shown) shown = still ? -1e9 : now
    const arrive = still ? 1 : clamp((now - shown) / 900), ask = clamp(s - 2)
    const cam = camAt(s)

    // the people first: they tell the cloth who is passing
    const crowd = people.draw(g, {
      s, now, cam, px, arrive,
      on: { enter: (k, x, y) => { const i = ['eye', 'chat', 'tag'].indexOf(k); pulse[i] = 1; curtain?.touch(x, y - 16, 0.9, 40); curtain?.ink(x, y - 8, unit(AUD[k]), dark ? 0.2 : 0.42, 18, 70) } },
    })
    if (curtain) {
      if (dt && !still) {
        const v = story.v
        if (s < 1 && Math.abs(v) > 0.05) for (const p of crowd) if (p.vx) curtain.brush(p.x, 262, clamp(p.vx * v * 2.2, -420, 420) * dt * 3.4, 46, 90)
        if (s > 1 && s < 2 && Math.abs(v) > 0.05) curtain.touch(880, 250, clamp(v, -2, 2) * dt * 5.2, 96)
        if (ptr) { curtain.brush(ptr.x, ptr.y, clamp(ptr.vx, -1400, 1400) * 0.055, 44, 80); ptr = null }
        // the question arrives, and later the answer goes back out through the whole curtain
        if (was.ask < 0.16 && ask >= 0.16) { curtain.touch(880, 60, 1.5, 150); curtain.ink(880, 70, unit(AUD.chat), 0.34, 90, 40) }
        if (was.ask < 0.62 && ask >= 0.62) { curtain.touch(880, 230, 3.4, 84); for (const q of [-1, 0, 1]) curtain.ink(880 + q * 60, 250, unit(AUD.chat), dark ? 0.6 : 0.5, 60, 60) }
        if (was.ask > 0.5 && ask <= 0.5) curtain.touch(880, 200, -1.6, 90)
      }
      const m = dark ? 0.68 : 1
      const bands = ['eye', 'chat', 'tag'].map((k, i) => {
        pulse[i] *= Math.exp(-dt * 2.2)
        const [x, top, bot, y0, y1, a0, a1, a2] = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => along(LIGHT[k].map((r) => r[n]), s < 1 ? sway(clamp(s)) : s))
        const lift = m * arrive * (1 + pulse[i] * 0.3)
        return { x, top, bot, y0, y1, a0: a0 * lift, a1: a1 * lift, a2: a2 * lift, blur: along([12, 22, 22, 22], s), c: unit(AUD[k]) }
      })
      const q = sheet.width / size.w
      curtain.draw({ dt: still ? 0 : dt, cam: { x: cam.x, y: cam.y, k: cam.k * q }, bands, slit: { x: 880, open: flight(clamp((ask - 0.14) / 0.3)), y: lerp(60, 246, flight(clamp((ask - 0.2) / 0.36))) }, haze: geo.desk ? 1 : 0 })
    }

    if (was.s !== s) {
      // ---- the steps and their light ----
      el.steps.forEach((x, i) => { x.style.opacity = geo.desk ? lerp(0.44, 1, sway(clamp(1 - Math.abs(s - i)))) : clamp(1 - Math.abs(s - i) * 2.4) })
      const y = along(RAIL, s)
      if (el.beam) { el.beam.style.transform = `translate3d(0,${y - 110}px,0)`; el.gone.style.transform = `scaleY(${Math.max(0, y - 80) / 400})` }
      el.dots.forEach((x, i) => { x.style.transform = `scaleX(${clamp(s - i + 1)})` })
      const n = Math.round(s)
      if (n !== step) { step = n; root.dataset.step = n; el.steps.forEach((x, i) => { if (i === n) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current') }) }
      // ---- the question comes down out of the curtain, and the twin answers ----
      const q = flight(clamp(ask / 0.36))
      el.ask.style.transform = `translate3d(0,${lerp(-132, 0, q)}px,0)`; el.ask.style.visibility = ask > 0 ? 'visible' : 'hidden'
      const t = clamp((ask - 0.6) / 0.4), r = still ? t : springAt(t * 0.62, 0.36, 0.78)
      const at = geo.desk ? '' : `translate3d(${(880 - cam.x) * cam.k - 112}px,${(414 - cam.y) * cam.k}px,0) `
      el.reply.style.transform = `${at}scale(${lerp(0.5, 1, r)})`; el.reply.style.opacity = clamp(t * 5); el.reply.style.visibility = t > 0 ? 'visible' : 'hidden'
      el.rise.forEach((x, i) => { const e = clamp((t - 0.2 - i * 0.09) / 0.36), z = 1 - (1 - e) ** 3; x.style.opacity = z; x.style.transform = `translate3d(0,${(1 - z) * 8}px,0)` })
      el.marks.forEach((x, i) => { const e = clamp((t - 0.4 - i * 0.08) / 0.28), z = still ? e : springAt(e * 0.6, 0.34, 0.62); x.style.transform = i < 4 ? `rotate(${z * 10}deg)` : `scale(${lerp(0.6, 1, z)})`; if (i === 4) x.style.opacity = clamp(e * 3) })
      was.s = s
    }
    was.ask = ask
    if (still) { cancelAnimationFrame(raf); raf = 0 }
  }

  const wake = () => { if (on && !raf) { last = 0; raf = requestAnimationFrame(frame) } }
  const un = watch(root, (v) => { on = v; if (v) wake(); else { cancelAnimationFrame(raf); raf = 0 } }, '10% 0px 10% 0px')
  const scroll = () => { if (still && on) wake() }
  sc.addEventListener('scroll', scroll, { passive: true })
  people.load.then(() => { was.s = null; wake() })
  document.fonts?.ready.then(() => { was.s = null; wake() })
  let prev = null
  const move = (e) => {
    if (e.pointerType !== 'mouse' || still) return
    const r = canvas.getBoundingClientRect(), k = r.width / size.w, c = camAt(story.s), x = (e.clientX - r.left) / k / c.k + c.x, y = (e.clientY - r.top) / k / c.k + c.y
    if (prev && e.timeStamp > prev.t) ptr = { x, y: Math.min(y, 470), vx: ((x - prev.x) / (e.timeStamp - prev.t)) * 1000 }
    prev = { x, t: e.timeStamp }
  }
  root.addEventListener('pointermove', move, { passive: true })
  return {
    resize() { resize(); was.s = null; if (!on || still) frame(performance.now()) },
    get s() { return story.s },
    stop() { on = false; cancelAnimationFrame(raf); un(); curtain?.stop(); sc.removeEventListener('scroll', scroll); root.removeEventListener('pointermove', move) },
  }
}
