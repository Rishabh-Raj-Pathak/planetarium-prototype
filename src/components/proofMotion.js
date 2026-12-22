/* Proof's own life (Dec 11, Rishabh: the planets looked static; the orbit should answer the pointer the way the
   orbit section's plane does). Proof.jsx draws the still frame; this keeps it moving while the section is on screen.
   Nothing runs off screen, and reduced motion keeps the still frame.

   - The planets turn on their axis (22° off vertical, Figma meridians 978:704 / 978:723). Their meridians and specks
     are points on a sphere, drawn each frame where the turn has taken them. The far side shows through the glass,
     dimmer. The light (body, rim, under-glow) stays put, so the surface reads as turning under a fixed light.
     Scrolling turns them a little further (the hand moves them). Resting the pointer on a planet slows it to a stop,
     the way hovering a group stops the orbit section, so nothing moves under what's being read.
   - The orbit leans toward the pointer like the orbit section's plane (AudiencesOrbit.jsx): a few degrees of turn
     around the Planetarium planet, and a little more or less open. The checks' joints slide along their beams and
     turn with the orbit's slope to stay on it. Transform only; at rest every transform is gone and nothing keeps a
     layer. */

const D2R = Math.PI / 180
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
// animation.md 5.5: the same feel at any frame rate; tau ≈ time to close ~63% of the gap
const follow = (cur, to, dt, tau) => cur + (to - cur) * (1 - Math.exp(-dt / tau))
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// ---------- the planets ----------

// the planets' axis: 22° off vertical, the top pole to the left
export const AXIS = -22
const EX = Math.cos(AXIS * D2R), EY = Math.sin(AXIS * D2R) // along the equator (right, a little up); the axis runs (-EY, EX)

// size: the planet. A: the sphere its meridians sit on (Figma draws it a little bigger than the glass, so the poles
// sit just off it). first: the frame's narrowest meridian. peak: the meridians' alpha 86% and 100% down the axis (0
// above 56%). specks: x, y, alpha of #7FE0FF (978:704 on / 978:723 on). rate: degrees a second, about 20px a second
// across the middle, the orbit section's pace (the bigger one turns slower, so the two never look geared together)
// step: degrees between meridians, 30 unless given. near: only the side facing us is drawn, for a globe too dark to see
// through. rests: false keeps it turning under the pointer. kick: its share of the page's scroll
export const GLOBE = {
  f: { size: 480, A: 260, first: 38, peak: [0.07, 0.1], rate: 5,
    specks: [[144,392,.3],[200,432,.18],[280,414,.36],[336,376,.21],[114,336,.15],[306,450,.24],[240,366,.12],[384,318,.18],[174,462,.27]] },
  r: { size: 560, A: 300, first: 45, peak: [0.13, 0.2], rate: 4,
    specks: [[168,458,.5],[234,504,.3],[326,482,.6],[392,438,.35],[134,392,.25],[358,526,.4],[280,426,.2],[448,370,.3],[202,538,.45]] },
  // the planet behind the homepage's last ask (homepage/sections/Closing.jsx, Figma 2566:2995, its surface 2572:3015)
  c: { size: 960, A: 514, first: 67.09, step: 15, near: true, rests: false, kick: 0.5, rate: 2.2,
    specks: [[64,300,.5],[92,246,.3],[40,372,.36],[112,344,.22],[146,288,.4],[218,318,.24],[302,346,.45],[386,310,.2],[448,372,.3],[588,318,.36],[650,356,.22],[738,296,.5],[806,338,.28],[862,262,.42],[896,330,.55],[928,392,.3],[854,376,.2],[186,384,.3],[520,392,.22]] },
}
const MERIDIANS = 12 // one every 30°: the turning grid looks the same at every moment (the frame shows six up front)
const FAR = 0.65 // how much the far side dims, seen through the glass
const EDGE = 24 // px: a speck fades out this close to the glass's edge instead of being cut by it
const KICK = 0.03 // degrees of turn per px of page scroll
const KICK_MAX = 1 / 5 // of a meridian's step, the most it turns in a frame (6 of 30°), so a fast scroll never strobes (animation.md 6.6)
const SETTLE = 0.3 // s: a planet slowing to a stop under the pointer, or picking up again
// each speck has a twin on the far side, so the near side never empties as the planet turns. Nudged along and across
// so the far side isn't the near side mirrored.
const TWIN_LON = [17, -23, 31, -11, 7, -29, 13, 23, -17]
const TWIN_ROW = [-14, 10, -6, 16, -10, 6, 12, -16, 8]

const facing = (lon, near) => { const c = Math.cos(lon * D2R); return c >= 0 ? 1 : near ? 0 : 1 + FAR * c }
// near side only: a meridian going round the back is the next one coming up in front
const front = (lon, near) => (near ? ((((lon + 90) % 180) + 180) % 180) - 90 : lon)
const edge = (r, x, y) => clamp((r - Math.hypot(x, y)) / EDGE)
// a meridian: half an ellipse from pole to pole, on the side the turn has it
const arc = (A, lon) => {
  const x = A * Math.sin(lon * D2R)
  return `M0 ${-A}A${Math.abs(x).toFixed(2)} ${A} 0 0 ${x >= 0 ? 1 : 0} 0 ${A}`
}

// the sphere once: the meridians' longitudes, each speck's row, its half-width at that row and its longitude
const SHAPE = Object.fromEntries(Object.entries(GLOBE).map(([k, g]) => {
  const c = g.size / 2
  const m0 = Math.asin(g.first / g.A) / D2R
  const lons = Array.from({ length: MERIDIANS }, (_, j) => m0 + j * (g.step || 360 / MERIDIANS))
  const at = (u, e, a) => { const R = Math.sqrt(g.A * g.A - u * u); return { u, R, lon: Math.asin(clamp(e / R, -1, 1)) / D2R, a } }
  const dots = []
  g.specks.forEach(([x, y, a], i) => {
    const dx = x + 1 - c, dy = y + 1 - c // the speck's centre
    const e = dx * EX + dy * EY, u = -dx * EY + dy * EX
    const near = at(u, e, a)
    const twin = at(u + TWIN_ROW[i % TWIN_ROW.length], 0, a)
    twin.lon = near.lon + 180 + TWIN_LON[i % TWIN_LON.length]
    dots.push(near, twin)
  })
  return [k, { A: g.A, r: c, near: g.near, lons, dots }]
}))

// the surface turned by `spin` degrees, for the first render (Proof.jsx)
export function surface(k, spin = 0) {
  const s = SHAPE[k]
  return {
    meridians: s.lons.map((l) => ({ d: arc(s.A, front(l + spin, s.near)), o: +facing(front(l + spin, s.near)).toFixed(3) })),
    specks: s.dots.map((d) => {
      const x = d.R * Math.sin((d.lon + spin) * D2R)
      return { x: +x.toFixed(2), y: +d.u.toFixed(2), o: +(d.a * facing(d.lon + spin, s.near) * edge(s.r, x, d.u)).toFixed(3) }
    }),
  }
}

function draw(g) {
  const s = SHAPE[g.k], spin = g.spin
  for (let j = 0; j < g.paths.length; j++) {
    const l = front(s.lons[j] + spin, s.near)
    g.paths[j].setAttribute('d', arc(s.A, l))
    g.paths[j].setAttribute('opacity', facing(l).toFixed(3))
  }
  for (let j = 0; j < g.dots.length; j++) {
    const d = s.dots[j], l = d.lon + spin, x = d.R * Math.sin(l * D2R)
    g.dots[j].setAttribute('cx', x.toFixed(2))
    g.dots[j].setAttribute('opacity', (d.a * facing(l, s.near) * edge(s.r, x, d.u)).toFixed(3))
  }
}

// ---------- the orbit ----------

// the orbit 989:698 / 989:708 (Proof.jsx Orbit): an ellipse around the Planetarium planet, fitted to the two rails
const ORB = { cx: 704.48, cy: 808.35, a: 619.88, b: 159.85, tilt: -24 }
const LEAN = 3.5 // degrees of turn with the pointer at the stage's sides (the orbit section's smaller plane uses 4)
const OPEN = 0.08 // more or less open with the pointer at the top or bottom (the same as there)
const LEAN_TAU = 0.42 // s (the orbit section's 2.4 a second)
const BEAM_TOP = 358 // a beam runs from here down to its joint (proof.css .pf-beam)

// where the orbit's far side crosses x, once it has turned by `turn` degrees and opened by `open`
function railY(x, turn, open) {
  const t = (ORB.tilt + turn) * D2R
  const ux = Math.cos(t), uy = Math.sin(t), vx = -uy, vy = ux
  const k1 = ORB.a * ux, k2 = open * ORB.b * vx
  const K = Math.hypot(k1, k2), q = (x - ORB.cx) / K
  if (Math.abs(q) > 1) return null
  const d = Math.atan2(k2, k1), w = Math.acos(q)
  const y = (s) => ORB.cy + ORB.a * uy * Math.cos(s) + open * ORB.b * vy * Math.sin(s)
  return Math.min(y(d + w), y(d - w))
}
// the far side's slope at x, in degrees (a joint's light lies along it)
function railAngle(x, turn, open) {
  const a = railY(x - 1, turn, open), b = railY(x + 1, turn, open)
  return a == null || b == null ? null : Math.atan2(b - a, 2) / D2R
}

// ---------- the loop ----------

// p: the class prefix of the parts, scroller: the page's own, top: where the beams start (homepage/sections/Method.jsx)
export function startProofMotion(root, { p = 'pf', scroller = root?.closest('.hm-root'), top = BEAM_TOP } = {}) {
  if (!root || still()) return () => {}
  const stage = root.querySelector(`.${p}-stage`) // none when the planets stack: no orbit to lean
  const globes = [...root.querySelectorAll('svg[data-globe]')].map((svg) => ({
    svg, k: svg.dataset.globe, rate: GLOBE[svg.dataset.globe].rate, rests: GLOBE[svg.dataset.globe].rests !== false,
    push: GLOBE[svg.dataset.globe].kick ?? 1, most: KICK_MAX * (GLOBE[svg.dataset.globe].step || 360 / MERIDIANS),
    paths: [...svg.querySelectorAll(`.${p}-meridian`)], dots: [...svg.querySelectorAll(`.${p}-speck`)],
    spin: 0, drawn: 0, go: 1, over: false,
  }))
  const orbits = stage ? [...stage.querySelectorAll(`.${p}-orbit`)] : []
  const checks = stage ? [...stage.querySelectorAll(`.${p}-check`)].map((el) => {
    const x = +el.dataset.x + 0.5 // the joint sits on the beam's centre, half a pixel in (proof.css .pf-joint)
    return { joint: el.querySelector(`.${p}-joint`), light: el.querySelector(`.${p}-joint-light`), beam: el.querySelector(`.${p}-beam`),
      x, rest: railY(x, 0, 1), slope: railAngle(x, 0, 1), len: +el.dataset.node - top }
  }) : []
  const layered = [...orbits, ...checks.flatMap((c) => [c.joint, c.light, c.beam])]
  const pointer = { x: 0, y: 0, on: false }
  let turn = 0, open = 1, leaning = false
  let raf = 0, last = 0, lastY = 0

  const scrollY = (now) => (scroller ? (scroller.__smooth ? scroller.__smooth.at(now) : scroller.scrollTop) : 0)
  const onMove = (e) => {
    pointer.on = e.pointerType !== 'touch'
    pointer.x = e.clientX
    pointer.y = e.clientY
  }
  const onLeave = () => { pointer.on = false }

  const unlean = () => {
    turn = 0; open = 1; leaning = false
    for (const o of orbits) o.style.transform = ''
    for (const c of checks) { c.joint.style.translate = ''; c.light.style.rotate = ''; c.beam.style.translate = ''; c.beam.style.scale = '' }
    for (const el of layered) el.style.willChange = ''
  }

  function lean(dt, px, py) {
    const on = pointer.on
    turn = follow(turn, on ? px * LEAN : 0, dt, LEAN_TAU)
    open = follow(open, on ? 1 + py * OPEN : 1, dt, LEAN_TAU)
    if (!on && Math.abs(turn) < 0.002 && Math.abs(open - 1) < 0.0002) { if (leaning) unlean(); return }
    if (!leaning) { leaning = true; for (const el of layered) el.style.willChange = 'transform' }
    const tf = `rotate(${turn.toFixed(4)}deg) rotate(${ORB.tilt}deg) scaleY(${open.toFixed(5)}) rotate(${-ORB.tilt}deg)`
    for (const o of orbits) o.style.transform = tf
    for (const c of checks) {
      const y = railY(c.x, turn, open)
      if (y == null || c.rest == null) continue
      const d = (y - c.rest).toFixed(2)
      c.joint.style.translate = `0 ${d}px`
      c.beam.style.translate = `0 ${d}px`
      c.beam.style.scale = `1 ${((c.len + +d) / c.len).toFixed(4)}`
      const a = railAngle(c.x, turn, open)
      if (a != null && c.slope != null) c.light.style.rotate = `${(a - c.slope).toFixed(3)}deg`
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.1, (now - last) / 1000) // a hitch pauses rather than jumps
    last = now
    const y = scrollY(now)
    const kick = KICK * (y - lastY)
    lastY = y

    // read first: where the pointer is on the stage and which planet it rests on
    let px = 0, py = 0
    if (pointer.on) {
      if (stage) {
        const r = stage.getBoundingClientRect()
        px = clamp(((pointer.x - r.left) / r.width) * 2 - 1, -1, 1)
        py = clamp(((pointer.y - r.top) / r.height) * 2 - 1, -1, 1)
      }
      for (const g of globes) {
        if (!g.rests) continue
        const r = g.svg.getBoundingClientRect()
        g.over = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2)) < r.width / 2
      }
    } else for (const g of globes) g.over = false

    // then write
    for (const g of globes) {
      g.go = follow(g.go, g.over ? 0 : 1, dt, SETTLE)
      g.spin = (g.spin + g.rate * g.go * dt + clamp(kick * g.push, -g.most, g.most)) % 360
      if (Math.abs(g.spin - g.drawn) > 0.004) { draw(g); g.drawn = g.spin }
    }
    if (stage) lean(dt, px, py)
  }

  const start = () => {
    if (raf) return
    last = performance.now()
    lastY = scrollY(last)
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
    pointer.on = false
    if (leaning) unlean()
  }
  const io = new IntersectionObserver((es) => (es[es.length - 1].isIntersecting ? start() : stop()), { rootMargin: '10% 0px 10% 0px' })
  io.observe(root)
  root.addEventListener('pointermove', onMove, { passive: true })
  root.addEventListener('pointerleave', onLeave)
  return () => {
    io.disconnect()
    stop()
    root.removeEventListener('pointermove', onMove)
    root.removeEventListener('pointerleave', onLeave)
  }
}
