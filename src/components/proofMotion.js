/* Proof's own life (Dec 11, Rishabh: the planets looked static; the orbit should answer the pointer the way the
   orbit section's plane does). Proof.jsx draws the still frame; this keeps it moving while the section is on screen.
   Nothing runs off screen, and reduced motion keeps the still frame.

   - The planets turn on their axis (22° off vertical, Figma meridians 978:704 / 978:723). Their meridians and specks
     are points on a sphere, drawn each frame where the turn has taken them. The far side shows through the glass,
     dimmer. The light (body, rim, under-glow) stays put, so the surface reads as turning under a fixed light.
     Scrolling turns them a little further (the hand moves them). They keep turning under the pointer (Rishabh, Dec 11:
     a hovered planet shouldn't stop).
   - The whole system answers the pointer, a little (Rishabh, Dec 11: "moves slightly, but not too much"). The orbit
     leans like the orbit section's plane (AudiencesOrbit.jsx): a few degrees of turn around the Planetarium planet, a
     little more or less open. The planets and the Planetarium planet drift a few px toward the pointer, the nearer
     the further, each at its own weight, and the logo a touch more inside its glass. The orbit moves with its centre,
     and the checks' nodes slide along their beams to stay on it. Transform only; resting text sits on whole device
     pixels, and at rest every transform is gone and nothing keeps a layer. */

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
export const GLOBE = {
  f: { size: 480, A: 260, first: 38, peak: [0.07, 0.1], rate: 5,
    specks: [[144,392,.3],[200,432,.18],[280,414,.36],[336,376,.21],[114,336,.15],[306,450,.24],[240,366,.12],[384,318,.18],[174,462,.27]] },
  r: { size: 560, A: 300, first: 45, peak: [0.13, 0.2], rate: 4,
    specks: [[168,458,.5],[234,504,.3],[326,482,.6],[392,438,.35],[134,392,.25],[358,526,.4],[280,426,.2],[448,370,.3],[202,538,.45]] },
}
const MERIDIANS = 12 // one every 30°: the turning grid looks the same at every moment (the frame shows six up front)
const FAR = 0.65 // how much the far side dims, seen through the glass
const EDGE = 24 // px: a speck fades out this close to the glass's edge instead of being cut by it
const KICK = 0.03 // degrees of turn per px of page scroll
const KICK_MAX = 6 // degrees a frame: under a fifth of the meridians' 30°, so a fast scroll never strobes (animation.md 6.6)
// each speck has a twin on the far side, so the near side never empties as the planet turns. Nudged along and across
// so the far side isn't the near side mirrored.
const TWIN_LON = [17, -23, 31, -11, 7, -29, 13, 23, -17]
const TWIN_ROW = [-14, 10, -6, 16, -10, 6, 12, -16, 8]

const facing = (lon) => { const c = Math.cos(lon * D2R); return c >= 0 ? 1 : 1 + FAR * c }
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
  const lons = Array.from({ length: MERIDIANS }, (_, j) => m0 + (j * 360) / MERIDIANS)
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
  return [k, { A: g.A, r: c, lons, dots }]
}))

// the surface turned by `spin` degrees, for the first render (Proof.jsx)
export function surface(k, spin = 0) {
  const s = SHAPE[k]
  return {
    meridians: s.lons.map((l) => ({ d: arc(s.A, l + spin), o: +facing(l + spin).toFixed(3) })),
    specks: s.dots.map((d) => {
      const x = d.R * Math.sin((d.lon + spin) * D2R)
      return { x: +x.toFixed(2), y: +d.u.toFixed(2), o: +(d.a * facing(d.lon + spin) * edge(s.r, x, d.u)).toFixed(3) }
    }),
  }
}

function draw(g) {
  const s = SHAPE[g.k], spin = g.spin
  for (let j = 0; j < g.paths.length; j++) {
    const l = s.lons[j] + spin
    g.paths[j].setAttribute('d', arc(s.A, l))
    g.paths[j].setAttribute('opacity', facing(l).toFixed(3))
  }
  for (let j = 0; j < g.dots.length; j++) {
    const d = s.dots[j], l = d.lon + spin, x = d.R * Math.sin(l * D2R)
    g.dots[j].setAttribute('cx', x.toFixed(2))
    g.dots[j].setAttribute('opacity', (d.a * facing(l) * edge(s.r, x, d.u)).toFixed(3))
  }
}

// ---------- the orbit ----------

// the orbit 989:698 / 989:708 (Proof.jsx Orbit): an ellipse around the Planetarium planet, fitted to the two rails
const ORB = { cx: 704.48, cy: 808.35, a: 619.88, b: 159.85, tilt: -24 }
const LEAN = 3.5 // degrees of turn with the pointer at the stage's sides (the orbit section's smaller plane uses 4)
const OPEN = 0.08 // more or less open with the pointer at the top or bottom (the same as there)
const LEAN_TAU = 0.42 // s (the orbit section's 2.4 a second)
const BEAM_TOP = 368 // a beam runs from here down to 6px above its node (proof.css .pf-beam)
// what drifts toward the pointer: px at the stage's side edges, and how heavily it follows (tau, s). The result planet
// sits on the orbit's near side and drifts most, the forecast on its far side least; the orbit moves with its centre,
// the Planetarium planet. Bigger bodies follow a beat slower, so the system moves as one without moving in lockstep.
const DRIFT = [
  { sel: '.pf-hub', reach: 8, tau: LEAN_TAU },
  { sel: '.pf-at-f', reach: 5, tau: 0.5 },
  { sel: '.pf-at-r', reach: 12, tau: 0.56 },
]
const DRIFT_Y = 0.75 // up and down a little less than across
const MARK = 3 // px: the logo drifts this much further inside its glass, so it reads as sitting in the sphere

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

// ---------- the loop ----------

export function startProofMotion(root) {
  if (!root || still()) return () => {}
  const scroller = root.closest('.hm-root')
  const stage = root.querySelector('.pf-stage') // none when the planets stack: nothing to lean
  const globes = [...root.querySelectorAll('svg[data-globe]')].map((svg) => ({
    svg, k: svg.dataset.globe, rate: GLOBE[svg.dataset.globe].rate,
    paths: [...svg.querySelectorAll('.pf-meridian')], dots: [...svg.querySelectorAll('.pf-speck')],
    spin: 0, drawn: 0,
  }))
  const orbits = stage ? [...stage.querySelectorAll('.pf-orbit')] : []
  const checks = stage ? [...stage.querySelectorAll('.pf-check')].map((el) => {
    const x = +el.dataset.x + 0.5 // the node sits half a pixel in (proof.css .pf-node)
    return { node: el.querySelector('.pf-node'), beam: el.querySelector('.pf-beam'), x, rest: railY(x, 0, 1), len: +el.dataset.node - BEAM_TOP }
  }) : []
  // the bodies' drift, in -1..1 of the pointer's place on the stage; [0] is the Planetarium planet, the orbit's centre
  const bodies = stage ? DRIFT.map((d) => ({ ...d, el: stage.querySelector(d.sel), x: 0, y: 0 })).filter((b) => b.el) : []
  const hub = bodies.find((b) => b.sel === '.pf-hub')
  const mark = stage?.querySelector('.pf-hub-planet img')
  const layered = [...orbits, ...checks.flatMap((c) => [c.node, c.beam]), ...bodies.map((b) => b.el), ...(mark ? [mark] : [])]
  const pointer = { x: 0, y: 0, on: false }
  let turn = 0, open = 1, leaning = false
  let px = 0, py = 0, dpx = 2 // the pointer on the stage (-1..1), and device px per stage px
  let raf = 0, last = 0, lastY = 0

  const scrollY = (now) => (scroller ? (scroller.__smooth ? scroller.__smooth.at(now) : scroller.scrollTop) : 0)
  const onMove = (e) => {
    pointer.on = e.pointerType !== 'touch'
    pointer.x = e.clientX
    pointer.y = e.clientY
  }
  const onLeave = () => { pointer.on = false }
  // text sits on whole device pixels, so a planet resting off-centre stays sharp
  const snap = (v) => Math.round(v * dpx) / dpx

  const unlean = () => {
    turn = 0; open = 1; leaning = false
    for (const b of bodies) { b.x = 0; b.y = 0; b.el.style.translate = '' }
    if (mark) mark.style.translate = ''
    for (const o of orbits) { o.style.transform = ''; o.style.translate = '' }
    for (const c of checks) { c.node.style.translate = ''; c.beam.style.translate = ''; c.beam.style.scale = '' }
    for (const el of layered) el.style.willChange = ''
  }

  function lean(dt) {
    const on = pointer.on
    turn = follow(turn, on ? px * LEAN : 0, dt, LEAN_TAU)
    open = follow(open, on ? 1 + py * OPEN : 1, dt, LEAN_TAU)
    // still once nothing would show: the orbit's tips within ~0.1px, every body on its resting pixel
    let moving = Math.abs(turn) > 0.01 || Math.abs(open - 1) > 0.0005
    for (const b of bodies) {
      b.x = follow(b.x, on ? px : 0, dt, b.tau)
      b.y = follow(b.y, on ? py : 0, dt, b.tau)
      if (snap(b.x * b.reach) !== 0 || snap(b.y * b.reach * DRIFT_Y) !== 0) moving = true
    }
    if (!on && !moving) { if (leaning) unlean(); return }
    if (!leaning) { leaning = true; for (const el of layered) el.style.willChange = 'transform' }
    for (const b of bodies) b.el.style.translate = `${snap(b.x * b.reach)}px ${snap(b.y * b.reach * DRIFT_Y)}px`
    if (mark && hub) mark.style.translate = `${snap(hub.x * MARK)}px ${snap(hub.y * MARK * DRIFT_Y)}px`
    // the orbit moves with its centre and leans around it
    const hx = hub ? snap(hub.x * hub.reach) : 0, hy = hub ? snap(hub.y * hub.reach * DRIFT_Y) : 0
    const tf = `rotate(${turn.toFixed(4)}deg) rotate(${ORB.tilt}deg) scaleY(${open.toFixed(5)}) rotate(${-ORB.tilt}deg)`
    for (const o of orbits) { o.style.translate = `${hx}px ${hy}px`; o.style.transform = tf }
    for (const c of checks) {
      const y = railY(c.x - hx, turn, open)
      if (y == null || c.rest == null) continue
      const d = (y + hy - c.rest).toFixed(2)
      c.node.style.translate = `0 ${d}px`
      c.beam.style.translate = `0 ${d}px`
      c.beam.style.scale = `1 ${((c.len + +d) / c.len).toFixed(4)}`
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.1, (now - last) / 1000) // a hitch pauses rather than jumps
    last = now
    const y = scrollY(now)
    const kick = clamp(KICK * (y - lastY), -KICK_MAX, KICK_MAX)
    lastY = y

    // read first: where the pointer is on the stage, and the stage's scale
    if (stage && (pointer.on || leaning)) {
      const r = stage.getBoundingClientRect()
      dpx = (r.width / 1440) * (window.devicePixelRatio || 1)
      if (pointer.on) {
        px = clamp(((pointer.x - r.left) / r.width) * 2 - 1, -1, 1)
        py = clamp(((pointer.y - r.top) / r.height) * 2 - 1, -1, 1)
      }
    }

    // then write: the planets keep turning, pointer or not
    for (const g of globes) {
      g.spin = (g.spin + g.rate * dt + kick) % 360
      if (Math.abs(g.spin - g.drawn) > 0.004) { draw(g); g.drawn = g.spin }
    }
    if (stage) lean(dt)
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
