/* The scroll story of "Why teams test" (WhyTest.jsx), on one frame loop.

   Dec 10, Rishabh: the section played too fast. Every state fired on a scroll line and ran its beats in 240-600 ms, so
   a steady scroll saw things snap out and pop in. Now the three journeys between the states follow the scroll itself,
   and nothing new starts before the state on screen has told its story:
   - the comments are 1,186 real dots (whyDots.json, baked from the Figma render 909:761). They drift in and gather by
     topic as the section arrives, then stream down onto the planet and into the waiting dot as you scroll: each dot
     on its own curve, in lanes, so the streams read as one pour. The waiting dot swells as they land, and opens into
     the audience once most of them are in.
   - the audience slides along the planet's edge with its light (Instant), then lifts into the prompt box (Everyone),
     where its faces drop into the audience bar.
   - each journey is a critically damped follow of the scroll with a top speed (animation.md 4: it starts from where it
     is and how fast it's going, and a hard flick still plays the whole journey), mapped through its own curve
     (--ease-travel for the slide, --ease-flight for the lift).
   - in order, both ways: a journey waits for the state before it to finish its beats (GATE), and going back, an
     earlier journey waits until the later one is undone.
   WhyTest.jsx gets the state (st) and the journey begun (go) through onFlags; whytest.css plays the beats of each
   state on those classes. This file only writes transform and opacity, plus the dots' canvas. */

import DOTS from './whyDots.json'
import { bezier, clamp } from './tripEase.js'

export const PIN = 400 // vh of scroll the section holds the screen for
// where each journey runs: vh of the section's top above the screen's top
const SEG = { pour: [45, 120], slide: [165, 205], lift: [285, 325] }
export const GO = [10, 215, 345] // where a reason's label glides to (Behavior, Instant, Everyone)
const S1_AT = -35 // state 1 starts once the section is this far up the screen, after the scroll rests for DWELL
const DWELL = 140
// ms after a state starts before the next journey may begin: its beats come first (whytest.css)
const GATE = { pour: 2300, slide: 1600, lift: 4700 }
// fastest a journey may run, in seconds (forward, back)
const PACE = { pour: [1.9, 1.1], slide: [1.3, 0.8], lift: [1.3, 0.8] }

// the canvas covers the dots' whole life in frame px (1000 x 680 from 440, 130; whytest.css .wt-dots), so a
// gathering dot is never cut at an edge
const CX = 440, CY = 130, CW = 1000
const NODE = { x: 1056, y: 700 }
const DIM = 0.82 // the Figma render's dots, as bright as they read there
const BLOOM_IN = 2.4, BLOOM_OUT = 1.0 // s: the gathering, and its undoing
const BW = 0.6 // share of the gathering each dot takes
const PW = 0.4 // share of the pour each dot takes

// curves as lookup tables (called thousands of times a frame)
const lut = (fn, n = 512) => { const t = new Float32Array(n + 1); for (let i = 0; i <= n; i++) t[i] = fn(i / n); return (x) => (x <= 0 ? 0 : x >= 1 ? 1 : t[Math.round(x * n)]) }
const E = {
  reveal: lut(bezier(0.16, 1, 0.3, 1)), // gathering: a long settle into place
  path: lut(bezier(0.38, 0, 0.62, 1)), // along the pour: sets off gently, even in the middle
  travel: lut(bezier(0.45, 0, 0.25, 1)), // the slide: sets off from rest, travels, settles
  flight: lut(bezier(0.45, 0, 0.15, 1)), // the lift: lifts off gently, glides, sets down slow
  out: lut(bezier(0.22, 1, 0.36, 1)),
}
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const seg = (P, [a, b]) => clamp((P - a) / (b - a))

// where the streams come in to the audience, per topic: three lanes each (direction from the node, length). Recipe
// requests and ingredient substitutions skim the horizon from the left, cooking techniques falls from above, dish
// reactions curls in from the upper right (the pour, 910:811).
const LANES = [
  [[-1, -0.1, 224], [-1, -0.17, 184], [-1, -0.27, 146]],
  [[-0.45, -1, 156], [-0.24, -1, 136], [-0.04, -1, 116]],
  [[0.6, -0.8, 176], [0.75, -0.66, 152], [0.9, -0.44, 130]],
  [[-1, -0.22, 172], [-1, -0.36, 142], [-0.9, -0.52, 112]],
]

function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

// every dot's life, worked out once
function buildDots() {
  const { pal, dots } = DOTS
  const C = [0, 1, 2, 3].map((c) => {
    const m = dots.filter((d) => d[3] === c)
    const x = m.reduce((s, d) => s + d[0], 0) / m.length, y = m.reduce((s, d) => s + d[1], 0) / m.length
    return { x, y, r: Math.sqrt(m.reduce((s, d) => s + (d[0] - x) ** 2 + (d[1] - y) ** 2, 0) / m.length) }
  })
  const far = Math.max(...dots.map((d) => Math.hypot(d[0] - NODE.x, d[1] - NODE.y)))
  const list = dots.map(([x, y, s, c, p, a], i) => {
    const r = seeded(i * 7919 + 13)
    const k = C[c], dx = x - k.x, dy = y - k.y, dist = Math.hypot(dx, dy)
    // gathering: it drifts in from further out round its topic, faded out
    const ang = Math.atan2(dy, dx) + (r() - 0.5) * 0.9
    const out = 18 + dist * 0.34 + r() * 30
    const bd = r() * 0.3 + (dist / (k.r * 2.4)) * 0.1
    // the pour: the side nearest the audience goes first, like a drain; each stream keeps to its lane
    const [lx, ly] = LANES[c][0]
    const across = (dx * -ly + dy * lx) / Math.hypot(lx, ly)
    const lane = across < -0.35 * k.r ? 0 : across > 0.35 * k.r ? 2 : 1
    const [ax, ay, len] = LANES[c][lane]
    const al = Math.hypot(ax, ay), L = len * (0.92 + r() * 0.16), side = (r() - 0.5) * 8
    const p2x = NODE.x + (ax / al) * L - (ay / al) * side, p2y = NODE.y + (ay / al) * L + (ax / al) * side
    // aimed a little past the middle of the node, so it is drawn in rather than braking (animation.md 1.7)
    const ex = NODE.x - (ax / al) * 6 + (r() - 0.5) * 6, ey = NODE.y - (ay / al) * 6 + (r() - 0.5) * 5
    const p1x = x + (NODE.x - x) * 0.16, p1y = y + (NODE.y - y) * 0.16 + 46 + r() * 50
    const pd = 0.48 * (Math.hypot(x - NODE.x, y - NODE.y) / far) ** 0.9 + 0.12 * r()
    return {
      x, y, s, c, p, a: (a / 100) * DIM,
      gx: x + Math.cos(ang) * out, gy: y + Math.sin(ang) * out, bd,
      p1x, p1y, p2x, p2y, ex, ey, pd,
      w1: 0.35 + r() * 0.45, w2: 0.3 + r() * 0.45, w3: 0.6 + r() * 1.0, f1: r() * 6.28, f2: r() * 6.28, f3: r() * 6.28,
    }
  })
  list.sort((a, b) => a.p - b.p)
  const from = pal.map((_, b) => list.findIndex((d) => d.p === b))
  from.push(list.length)
  for (let b = pal.length - 1; b >= 0; b--) if (from[b] < 0) from[b] = from[b + 1]
  return { pal, list, from }
}

function glowSprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(190,240,255,1)')
  r.addColorStop(0.25, 'rgba(127,224,255,0.55)')
  r.addColorStop(0.6, 'rgba(46,200,255,0.14)')
  r.addColorStop(1, 'rgba(46,200,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return c
}

// a journey's value: a critically damped follow (1.8 Hz) with a top speed, so it gathers speed, travels, settles
function follow(s, target, dt, [fwd, back]) {
  const w = 2 * Math.PI * 1.8
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n
  for (let i = 0; i < n; i++) {
    s.v += (-w * w * (s.x - target) - 2 * w * s.v) * h
    const cap = s.v > 0 ? 1 / fwd : 1 / back
    if (Math.abs(s.v) > cap) s.v = Math.sign(s.v) * cap
    s.x += s.v * h
  }
  if (Math.abs(s.x - target) < 4e-4 && Math.abs(s.v) < 2e-3) { s.x = target; s.v = 0 }
  return s.v !== 0
}

export function startWhyMotion({ root, frame, sc, geo, onFlags }) {
  const q = (sel) => frame.querySelector(sel)
  const el = {
    canvas: q('.wt-dots'), sky: q('.wt-sky'), light: q('.wt-ride.is-light'), ride: q('.wt-ride.is-node'), rider: q('.wt-rider'),
    fly: q('.wt-fly'), composer: q('.wt-composer'), waiting: q('.wt-waiting-at'), topics: [...frame.querySelectorAll('.wt-topic-at')],
  }
  const ctx = el.canvas.getContext('2d')
  const { pal, list, from } = buildDots()
  const sprite = glowSprite()
  let k = 1 // device px per frame px on the canvas

  const pour = { x: 0, v: 0 }, slide = { x: 0, v: 0 }, lift = { x: 0, v: 0 }
  let bloom = 0, glow = 0, arrivedWas = 0
  let st = 0, go = 0, armed = false, want1 = false, since1 = 0, hurryTo = 0
  const at = [0, 0, 0, 0, 0] // when each state started
  // style writes only when the value changes (per node and property)
  const wrote = new Map()
  let ids = 0
  const keyed = new WeakMap()
  const keyOf = (node) => { let id = keyed.get(node); if (!id) { id = ++ids; keyed.set(node, id) } return id }
  const set = (node, prop, v) => { if (!node) return; const key = `${keyOf(node)}:${prop}`; if (wrote.get(key) === v) return; wrote.set(key, v); node.style[prop] = v }

  let raf = 0, last = 0, onScreen = false, drawnAt = 0, drewEmpty = false
  const gone = [0, 0, 0, 0], count = [0, 0, 0, 0]
  for (const d of list) count[d.c]++

  function resize() {
    const r = el.canvas.getBoundingClientRect()
    if (!r.width) return
    const dpr = window.devicePixelRatio || 1
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr)
    if (el.canvas.width !== w || el.canvas.height !== h) { el.canvas.width = w; el.canvas.height = h }
    k = w / CW
    drewEmpty = false
    draw(performance.now(), true)
  }

  // the dots for this frame; also counts how much of each topic has left and how many have landed
  function draw(now, force) {
    const T = now / 1000
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    gone.fill(0)
    let arrived = 0
    const visible = bloom > 0 && pour.x < 1
    if (!visible && glow < 0.004) {
      if (!drewEmpty || force) { ctx.clearRect(0, 0, el.canvas.width, el.canvas.height); drewEmpty = true }
      if (pour.x >= 1) { gone.fill(1); arrived = list.length }
      return arrived / list.length
    }
    drewEmpty = false
    ctx.clearRect(0, 0, el.canvas.width, el.canvas.height)
    const px = (v, s) => Math.round((v - CX - s / 2) * k)
    const py = (v, s) => Math.round((v - CY - s / 2) * k)
    for (let b = 0; b < pal.length; b++) {
      ctx.fillStyle = pal[b]
      for (let j = from[b]; j < from[b + 1]; j++) {
        const d = list[j]
        const t = PW > 0 ? (pour.x - d.pd) / PW : 0
        if (t > 0) gone[d.c] += smooth(0, 0.3, t)
        if (t >= 0.9) { arrived++; if (t >= 0.95) continue }
        let x = d.x, y = d.y, a = d.a
        if (bloom < 1) {
          const u = clamp((bloom - d.bd) / BW)
          if (u <= 0) continue
          const e = E.reveal(u)
          x = d.gx + (d.x - d.gx) * e
          y = d.gy + (d.y - d.gy) * e
          a *= smooth(0, 0.55, u)
        }
        // at rest each dot drifts a pixel and twinkles, slowly
        const rest = t > 0 ? 1 - smooth(0, 0.18, t) : 1
        a *= 0.84 + 0.16 * Math.sin(T * d.w3 + d.f3)
        const ox = Math.sin(T * d.w1 + d.f1) * 0.9 * rest, oy = Math.cos(T * d.w2 + d.f2) * 0.9 * rest
        const s = d.s, sz = Math.max(1, Math.round(s * k))
        if (t > 0) {
          // in the pour: along its curve, brighter while it travels, drawn in at the end, with a short trail
          const lit = Math.min(1, a * (1 + 0.6 * Math.sin(Math.PI * t))) * (1 - smooth(0.8, 0.95, t))
          for (let g = 2; g >= 0; g--) {
            const tg = t - g * 0.032
            if (tg <= 0) continue
            const e = E.path(tg), m = 1 - e
            const bx = m * m * m * x + 3 * m * m * e * d.p1x + 3 * m * e * e * d.p2x + e * e * e * d.ex
            const by = m * m * m * y + 3 * m * m * e * d.p1y + 3 * m * e * e * d.p2y + e * e * e * d.ey
            ctx.globalAlpha = lit * (g === 0 ? 1 : g === 1 ? 0.42 : 0.17)
            ctx.fillRect(px(bx + ox, s), py(by + oy, s), sz, sz)
          }
          continue
        }
        ctx.globalAlpha = a
        ctx.fillRect(px(x + ox, s), py(y + oy, s), sz, sz)
      }
    }
    if (glow > 0.004) {
      const r = 46 * k
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = Math.min(1, glow)
      ctx.drawImage(sprite, (NODE.x - CX) * k - r, (NODE.y - CY) * k - r, r * 2, r * 2)
      ctx.globalCompositeOperation = 'source-over'
    }
    ctx.globalAlpha = 1
    for (let c = 0; c < 4; c++) gone[c] /= count[c]
    return arrived / list.length
  }

  function update(now, dt) {
    const y = sc.__smooth?.at ? sc.__smooth.at(now) : sc.scrollTop
    const P = ((y - geo.top) / geo.V) * 100
    let busy = false

    // state 1 arms once the scroll has rested past its line (and stays while the pour is under way)
    const w = P >= S1_AT
    if (w !== want1) { want1 = w; since1 = now }
    if (want1 !== armed) {
      if (now - since1 >= DWELL && (want1 || pour.x < 0.004)) armed = want1
      else busy = true
    }

    const hurry = hurryTo > st
    const gate = (lvl, ms) => st >= lvl && now - at[lvl] >= (hurry ? Math.min(ms, 400) : ms)
    let tp = seg(P, SEG.pour), ts = seg(P, SEG.slide), tl = seg(P, SEG.lift)
    // going back, in order: an earlier journey waits until the later one is undone
    if (lift.x > 0.004) ts = 1
    if (slide.x > 0.004) tp = 1
    // going on, in order: a journey starts once the state before it has played its beats
    if (tl > lift.x && !gate(3, GATE.lift)) { tl = lift.x; busy = true }
    if (ts > slide.x && !(pour.x >= 1 && gate(2, GATE.slide))) { ts = slide.x; busy = true }
    if (tp > pour.x && !(bloom >= 1 && gate(1, GATE.pour))) { tp = pour.x; busy = true }

    // the gathering runs on time: in over 2.4 s, undone faster
    const bt = armed || pour.x > 0.004 ? 1 : 0
    const bloomWas = bloom
    if (bloom < bt) bloom = Math.min(1, bloom + dt / BLOOM_IN)
    else if (bloom > bt) bloom = Math.max(0, bloom - dt / BLOOM_OUT)
    const pourWas = pour.x
    busy = follow(pour, tp, dt, PACE.pour) || busy
    busy = follow(slide, ts, dt, PACE.slide) || busy
    busy = follow(lift, tl, dt, PACE.lift) || busy
    busy = busy || bloom !== bloomWas

    // the dots: every frame while anything moves, at half rate while they only drift and twinkle
    const idle = bloom > 0 && pour.x < 1
    const moving = bloom !== bloomWas || pour.x !== pourWas || glow > 0.004
    let arrived = arrivedWas
    if (moving || (idle && now - drawnAt > 32) || !drawnAt) { arrived = draw(now); drawnAt = now }
    busy = busy || idle || moving

    // light where they land: as bright as they're arriving fast, a little while the pour is under way
    const rate = dt > 0 ? Math.max(0, arrived - arrivedWas) / dt : 0
    arrivedWas = arrived
    const gt = Math.min(0.7, rate * 0.55) + (pour.x > 0 && pour.x < 1 ? 0.12 * Math.sin(Math.PI * pour.x) : 0)
    glow += (gt - glow) * (1 - Math.exp(-dt / 0.18))
    if (glow < 0.004 && gt === 0) glow = 0

    // the states, with some give so a pause at a line doesn't flicker
    const f2 = pour.x >= 0.6 || (st >= 2 && pour.x >= 0.45)
    const f3 = f2 && (slide.x >= 0.97 || (st >= 3 && slide.x >= 0.8))
    const f4 = f3 && (lift.x >= 0.9 || (st >= 4 && lift.x >= 0.7))
    const nst = f4 ? 4 : f3 ? 3 : f2 ? 2 : armed || pour.x > 0 ? 1 : 0
    const g4 = lift.x > 0.03 || (go >= 4 && lift.x > 0.008)
    const g3 = slide.x > 0.03 || (go >= 3 && slide.x > 0.008)
    const g2 = pour.x > 0.015 || (go >= 2 && pour.x > 0.004)
    const ngo = Math.max(nst, g4 ? 4 : g3 ? 3 : g2 ? 2 : 0)
    if (nst !== st || ngo !== go) {
      for (let l = st + 1; l <= nst; l++) at[l] = now
      const back = nst < st || ngo < go
      st = nst; go = ngo
      if (hurryTo && st >= hurryTo) hurryTo = 0
      onFlags({ st, go, back })
      busy = true
    }

    // the audience and its light turn about the planet's centre; the rider turns back so it stays upright
    const es = E.travel(slide.x), el2 = E.flight(lift.x)
    const th = -16.94 * es + 10.24 * el2
    const r = `rotate(${th.toFixed(4)}deg)`
    set(el.light, 'transform', r)
    set(el.ride, 'transform', r)
    set(el.rider, 'transform', `rotate(${(-th).toFixed(4)}deg)`)
    set(el.sky, 'transform', `translate3d(${(-40 * (es + el2)).toFixed(2)}px,0,0)`)
    // into the prompt box: the box rises in first, the audience lifts off just after and lands in its bar
    const fl = E.flight(clamp((lift.x - 0.1) / 0.9))
    set(el.fly, 'transform', fl > 0 ? `translate(${(-308 * fl).toFixed(2)}px,${(-170 * fl).toFixed(2)}px) scale(${(1 - 0.625 * fl).toFixed(4)})` : 'none')
    const co = smooth(0, 0.5, lift.x)
    set(el.composer, 'opacity', co.toFixed(3))
    set(el.composer, 'transform', co > 0 ? `translateY(${(24 * (1 - E.out(clamp(lift.x / 0.7)))).toFixed(2)}px)` : 'translateY(24px)')
    // each topic's label dims as its comments leave, and goes as the audience moves on
    const away = 1 - smooth(0, 0.6, slide.x)
    el.topics.forEach((t, i) => set(t, 'opacity', ((1 - 0.68 * gone[i]) * away).toFixed(3)))
    // the waiting dot swells as they land, until it opens into the audience
    set(el.waiting, 'transform', `scale(${(1 + 0.6 * smooth(0, 0.6, arrived)).toFixed(4)})`)
    return busy
  }

  const tick = (now) => {
    raf = 0
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60 // a hitch pauses instead of jumping
    last = now
    if (update(now, dt) && onScreen) raf = requestAnimationFrame(tick)
    else last = 0
  }
  const wake = () => { if (!raf && onScreen) raf = requestAnimationFrame(tick) }

  const io = new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; if (onScreen) wake() })
  io.observe(root)
  sc.addEventListener('scroll', wake, { passive: true })
  resize()

  return {
    resize: () => { resize(); wake() },
    // a reason clicked: the gates shorten until it's reached
    hurry: (s) => { hurryTo = s; wake() },
    stop: () => { cancelAnimationFrame(raf); io.disconnect(); sc.removeEventListener('scroll', wake) },
  }
}
