/* Orbit -> "What you get back": the orbit's rail breaks and carries on as a thread down into the next section, where
   it comes to rest on the question (Rishabh, Nov 27: the orbits join into a single line that carries on into the next
   section; Dec 10, Figma 778:177: the section is one question in the middle, so the thread lands on it).

   One story, scrubbed by the scroll (it runs backwards too):
   1. sC0 -> sC1  as the orbit passes the upper part of the screen, the five rails gather onto the group rail and the
                  people line up along it (AudiencesOrbit.jsx reads data-orbit-close and does this on its own rings).
   2. sH  -> sC1  that rail hands over to this canvas, drawn on exactly the same ellipse.
   3. sC1 -> sU1  a light runs along the front of the rail to its lowest point, where it is nearest the reader. There
                  the rail snaps: the ring opens a small gap, its cut end flicks back and frays, and the other end
                  drops away as the thread, curving round towards the middle of the page and then straight down,
                  between the heading and the subhead. On the way the light passes them and lights them (GetBack.jsx /
                  getback.css), and it comes to rest on the question's top edge, the thread fading behind it.
                  The light is a stretch of the line itself (Dec 11, Rishabh: the round glows on its head and on the
                  snap looked AI generic): aqua at its tail, rising to white-hot 8px before its front, then 0, with a
                  blurred copy of the same stretch as its glow. Nothing round is laid on the line.
   4. at sU1      the section takes over (it was .is-awaiting until now): from there it is time, not the scroll. The
                  question lights up and streams out to its answers (GetBack.jsx).

   Geometry is fixed in page px (the orbit and the section scroll together), so a frame only translates it by the
   scroll and draws ~300 points. The canvas is the viewport, behind the sections (the planet and the people cover the
   rail where they cross it), and only exists while the story is on screen. It reads this frame's scroll from the
   smooth scroller, like the hero's threads, so it never draws a frame behind the page. */

const W = 1120, CX = 560, CY = 288, RX = 500, RY = 176, TILT = -14 // AudiencesOrbit.jsx: the group rail
const LINE_A = 0.24 // the thread's alpha where it reaches the question
const GAP = 0.1 // how far (radians) the ring's cut end flicks back from the break
const ARC = 0.55 * Math.PI // the stretch of rail the light runs along before the break
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (s, a, b) => clamp((s - a) / (b - a))
const smooth = (a, b, x) => { const t = span(x, a, b); return t * t * (3 - 2 * t) }
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
// the light (the stepper trail's recipe, whytest.css .wt-t-lit): how long the lit stretch is, where its white-hot point
// sits behind its front and where it is still ice, in px
const LIT = 160, HOT = 8, ICE = 28

export function startOrbitThread(root, { L } = {}) {
  const gb = root.querySelector('.gb-root')
  if (!gb) return () => {}
  let awaiting = null
  const setAwaiting = (on) => {
    if (on === awaiting) return
    awaiting = on
    gb.classList.toggle('is-awaiting', on)
    gb.dispatchEvent(new CustomEvent('gbthread', { detail: { on: !on } }))
  }
  const sys = root.querySelector('.au-root.is-orbit .ao-system')
  const q = gb.querySelector('.gb-q')
  // phones, reduced motion, the other audience layouts, the stacked section: no thread, the question is simply lit
  if (!sys || !q || !L || L.mode !== 'desk' || still() || gb.classList.contains('is-stack')) { setAwaiting(false); return () => { gb.classList.remove('is-awaiting') } }

  // ---- layout, in page px (as if unscrolled)
  const V = root.clientHeight
  const rootR = root.getBoundingClientRect()
  const st = root.scrollTop
  const sr = sys.getBoundingClientRect()
  const k = sr.width / W
  const C = { x: sr.left - rootR.left + CX * k, y: sr.top - rootR.top + st + CY * k }
  const a = RX * k, b = RY * k
  const th = (TILT * Math.PI) / 180, ct = Math.cos(th), sn = Math.sin(th)
  const E = (p) => [C.x + ct * a * Math.cos(p) - sn * b * Math.sin(p), C.y + sn * a * Math.cos(p) + ct * b * Math.sin(p)]
  // the break: the rail's lowest point, nearest the reader, where it runs level
  let pb = Math.PI / 2, best = -Infinity
  for (let i = 0; i < 1440; i++) { const p = (i / 1440) * 2 * Math.PI; const y = E(p)[1]; if (y > best) { best = y; pb = p } }
  const [px, py] = E(pb)
  // where it lands: the question's top edge, at its middle (on the pixel grid)
  const qR = q.getBoundingClientRect()
  const X = Math.round(qR.left + qR.width / 2 - rootR.left) + 0.5
  const E0 = qR.top - rootR.top + st
  // the light runs along the rail towards the side the question is on, and the thread leaves the break that way
  const want = X >= px ? 1 : -1
  const dx = -ct * a * Math.sin(pb) - sn * b * Math.cos(pb)
  const dir = dx * want > 0 ? 1 : -1 // the angle grows (1) or shrinks (-1) while the light moves towards the question
  // the rail's own stroke, as the SVG draws it: a gradient down the (tilted) ring, 0.3 at its strongest
  const top = [C.x + sn * b, C.y - ct * b], bot = [C.x - sn * b, C.y + ct * b]
  const RAMP = [[0, 0], [0.3, 0.3], [0.72, 1], [1, 0.72]]
  const railAt = (x, y) => { // the rail's alpha at a point (its projection onto the gradient's axis)
    const ax = bot[0] - top[0], ay = bot[1] - top[1]
    const t = clamp(((x - top[0]) * ax + (y - top[1]) * ay) / (ax * ax + ay * ay))
    for (let i = 1; i < RAMP.length; i++) {
      if (t <= RAMP[i][0]) { const [t0, v0] = RAMP[i - 1], [t1, v1] = RAMP[i]; return 0.3 * (v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)) }
    }
    return 0.3 * 0.72
  }
  const PA = railAt(px, py)

  const gbR = gb.getBoundingClientRect()
  const Gt = gbR.top - rootR.top + st // the section's top
  const passes = [...gb.querySelectorAll('.lit-pass')] // the heading and the subhead light as the head goes by

  // ---- the path the light takes: along the rail to the break, then the thread: off the break towards the middle,
  // curving down until it runs straight, then straight down between the heading and the subhead to the question
  const path = []
  const NA = 56
  for (let i = 0; i < NA; i++) path.push(E(pb - dir * ARC * (1 - i / NA)))
  const J = Math.min(Math.max(Gt + 24, py + 120), E0 - 80) // where it runs straight down
  // the cut end falls: it leaves the break heading down and on (about 28 degrees below the rail, so the snap reads as
  // a break, not a bend), swings round to the middle and arrives there running straight down
  const fall = Math.min(0.35 * (J - py) + 40, 150)
  const c1 = [px + want * 0.88 * fall, py + 0.47 * fall]
  const c2 = [X, J - 0.55 * (J - py)]
  const NC = 110
  for (let i = 0; i <= NC; i++) {
    const t = i / NC, u = 1 - t
    path.push([
      u * u * u * px + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * X,
      u * u * u * py + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * J,
    ])
  }
  const NV = 80
  for (let i = 1; i <= NV; i++) path.push([X, J + ((E0 - J) * i) / NV])
  const cum = [0]
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]))
  const LT = cum[cum.length - 1]
  const LA = cum[NA] // the break
  const at = (d) => { // the point d px along the path
    let i = 1
    while (i < cum.length - 1 && cum[i] < d) i++
    const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)
    return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f, i]
  }

  // ---- the scroll it owns
  const sC0 = C.y - 0.56 * V // the orbit centre just past the middle of the screen: the rails start gathering
  const sC1 = C.y - 0.34 * V // gathered into one, still well on screen: the light sets off
  const sH = sC1 - 0.05 * V
  // the light reaches the break while the ring's foot is still well up the screen (about 40% down), whatever the
  // screen's height (Nov 27, big screens: the snap must not wait and happen under the nav)
  const sB = Math.max(sC1 + 0.18 * V, py - 0.4 * V)
  // it lands once the question is 42% down the screen, and no later than the section's top reaching the top of the
  // screen (where a reader rests with it filling the screen), and never before the break has left the top of the
  // screen (the whole ring is above it then, so the canvas can let go of it unseen)
  const sU1 = Math.max(sC1 + 0.36 * V, sB + 0.2 * V, Math.min(E0 - 0.42 * V, Gt - 8), py + 60)
  // how far along the path the light is, by scroll: through (sC1, 0), (sB, the break), (sU1, the end) on a monotone
  // cubic (Fritsch-Carlson), starting and ending at rest with its speed carried smoothly through the break
  const d0 = LA / (sB - sC1), d1 = (LT - LA) / (sU1 - sB)
  const m1 = (2 * d0 * d1) / (d0 + d1)
  const herm = (t, y0, y1, h, mA, mB) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * mA + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * mB }
  const headAt = (s) => {
    if (s <= sC1) return 0
    if (s >= sU1) return LT
    if (s < sB) return herm((s - sC1) / (sB - sC1), 0, LA, sB - sC1, 0, m1)
    return herm((s - sB) / (sU1 - sB), LA, LT, sU1 - sB, m1, 0)
  }
  root.dataset.orbitClose = `${Math.round(sC0)},${Math.round(sC1)},${Math.round(sH)},${((pb * 180) / Math.PI).toFixed(2)},${dir}`

  // ---- the canvas: the viewport, behind the sections
  const cv = document.createElement('canvas')
  cv.className = 'hm-thread'
  cv.setAttribute('aria-hidden', 'true')
  root.appendChild(cv)
  // a CPU canvas on purpose: the GPU canvas built its drawing pipeline (gradient strokes, glow) the first time the
  // thread unwound and stalled ~770 ms on this machine's GPU. A few strokes a frame are cheap on the CPU.
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  let dpr = 1, vw = 0
  const size = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1)
    vw = root.clientWidth
    cv.width = Math.round(vw * dpr); cv.height = Math.round(V * dpr)
    cv.style.width = `${vw}px`; cv.style.height = `${V}px`
  }
  size()

  let shownCv = false, raf = 0, lastS = NaN
  const show = (on) => { if (on !== shownCv) { shownCv = on; cv.style.opacity = on ? '1' : '0'; if (!on) ctx.clearRect(0, 0, cv.width, cv.height) } }
  // the rail from angle `from` to `to`, with its own gradient (alpha scales the whole stroke)
  const ringStroke = (from, to, alpha) => {
    const g = ctx.createLinearGradient(top[0], top[1], bot[0], bot[1])
    const A = 0.3 * alpha
    RAMP.forEach(([t, v]) => g.addColorStop(t, `rgba(255,255,255,${(v * A).toFixed(3)})`))
    ctx.strokeStyle = g
    ctx.beginPath()
    const n = Math.max(2, Math.ceil((Math.abs(to - from) / (2 * Math.PI)) * 240))
    for (let i = 0; i <= n; i++) { const [x, y] = E(from + ((to - from) * i) / n); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) }
    ctx.stroke()
  }

  const draw = (s) => {
    const hand = smooth(sH, sC1, s) // the canvas ring fading in over the orbit's own
    const head = headAt(s) // how far the light has run
    const broke = smooth(LA - 8, LA + 110, head) // the gap opening as the light goes through the break
    // the heading and the subhead light as the head passes them (read every position first, then write)
    const headY = at(head)[1]
    const sNow = root.scrollTop
    const pyl = passes.map((n) => { const r = n.getBoundingClientRect(); return r.top + Math.min(r.height / 2, 28) - rootR.top + sNow })
    const past = (y) => s >= sU1 || (head > LA && headY >= y - 2)
    passes.forEach((n, i) => { const on = past(pyl[i]); if (n.classList.contains('is-passed') !== on) n.classList.toggle('is-passed', on) })

    ctx.setTransform(dpr, 0, 0, dpr, 0, -s * dpr) // page px in, screen out
    ctx.clearRect(0, s, vw, V)
    ctx.lineWidth = 1
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    // the ring: whole until the light reaches the break, then open by a gap on the far side of the break (the end
    // that snapped back), its tip fading towards the cut so it reads as a frayed end, not a pen stopping
    if (hand > 0) {
      const gap = GAP * broke
      if (gap < 0.002) ringStroke(pb, pb + dir * 2 * Math.PI, hand)
      else {
        const tip = 0.06
        ringStroke(pb + dir * (gap + tip), pb + dir * 2 * Math.PI, hand)
        for (let i = 0; i < 4; i++) {
          const a0 = pb + dir * (gap + (tip * i) / 4), a1 = pb + dir * (gap + (tip * (i + 1)) / 4)
          ringStroke(a0, a1, hand * (0.15 + 0.85 * ((i + 1) / 4)))
        }
      }
    }
    const [hx, hy, hi] = at(head)
    // the thread paid out so far, from the break; it lets go behind the light as the light settles on the question
    if (head > LA) {
      const keep = 1 - smooth(LT - 56, LT, head)
      if (keep > 0.01) {
        const g = ctx.createLinearGradient(0, py, 0, E0)
        g.addColorStop(0, `rgba(255,255,255,${(PA * hand * keep).toFixed(3)})`)
        g.addColorStop(1, `rgba(255,255,255,${(LINE_A * keep).toFixed(3)})`)
        ctx.strokeStyle = g
        ctx.beginPath()
        ctx.moveTo(px, py)
        for (let i = NA + 1; i < hi; i++) ctx.lineTo(path[i][0], path[i][1])
        ctx.lineTo(hx, hy)
        ctx.stroke()
      }
    }
    // the light: a stretch of the line itself, first along the rail, then down the thread. Aqua at its tail, ice, then
    // white-hot HOT px behind its front and 0 at the front (no dot, no bloom). Its glow is a blurred copy of the same
    // stretch: drawn off the canvas so that only its shadow, blurred 3px, lands back on the line.
    const glow = smooth(0, 0.08, span(s, sC1, sB)) * (1 - smooth(0.92, 1, span(s, sB, sU1)))
    const from = Math.max(0, head - LIT)
    const len = head - from
    if (glow > 0.01 && len > 2) {
      const [bx, by, bi] = at(from)
      const trace = () => {
        ctx.beginPath()
        ctx.moveTo(bx, by)
        for (let i = bi; i < hi; i++) ctx.lineTo(path[i][0], path[i][1])
        ctx.lineTo(hx, hy)
      }
      const hot = clamp(1 - HOT / len, 0.5, 0.96), ice = clamp(1 - ICE / len, 0.46, hot - 0.02)
      const al = (v) => (v * glow).toFixed(3)
      ctx.globalCompositeOperation = 'lighter'
      // the glow (shadow offset and blur are in canvas px, untouched by the transform)
      const off = cv.width + 64
      ctx.setTransform(dpr, 0, 0, dpr, -off, -s * dpr)
      ctx.shadowOffsetX = off
      ctx.shadowBlur = 6 * dpr
      ctx.shadowColor = 'rgb(110,210,255)'
      const gg = ctx.createLinearGradient(bx, by, hx, hy)
      gg.addColorStop(0, 'rgba(255,255,255,0)')
      gg.addColorStop(0.5, `rgba(255,255,255,${al(0.14)})`)
      gg.addColorStop(hot, `rgba(255,255,255,${al(0.75)})`)
      gg.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.strokeStyle = gg
      ctx.lineWidth = 3
      trace()
      ctx.stroke()
      ctx.shadowColor = 'rgba(0,0,0,0)'
      ctx.shadowBlur = 0
      ctx.shadowOffsetX = 0
      ctx.setTransform(dpr, 0, 0, dpr, 0, -s * dpr)
      // the core
      const cg = ctx.createLinearGradient(bx, by, hx, hy)
      cg.addColorStop(0, 'rgba(46,199,255,0)')
      cg.addColorStop(0.45, `rgba(46,199,255,${al(0.32)})`)
      cg.addColorStop(ice, `rgba(190,238,255,${al(0.72)})`)
      cg.addColorStop(hot, `rgba(255,255,255,${al(1)})`)
      cg.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.strokeStyle = cg
      ctx.lineWidth = 1.5
      trace()
      ctx.stroke()
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  // one loop while the story could be on screen; it stops itself when the scroll rests
  let phase = -1 // 0 before the story, 1 in it, 2 past it
  const frame = (now) => {
    raf = 0
    const s = root.__smooth ? root.__smooth.at(now) : root.scrollTop
    const live = s > sH && s < sU1
    setAwaiting(s < sU1)
    if (live) { show(true); if (s !== lastS) draw(s); phase = 1 } else {
      show(false)
      // the end states are set once, when the scroll crosses into them, not on every frame spent there
      const p = s >= sU1 ? 2 : 0
      if (p !== phase) {
        phase = p
        passes.forEach((n) => n.classList.toggle('is-passed', p === 2))
      }
    }
    const moved = s !== lastS
    lastS = s
    if (moved) raf = requestAnimationFrame(frame)
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }
  root.addEventListener('scroll', wake, { passive: true })
  const onResize = () => { size(); lastS = NaN; phase = -1; wake() }
  window.addEventListener('resize', onResize)
  frame(performance.now())

  return () => {
    cancelAnimationFrame(raf)
    root.removeEventListener('scroll', wake)
    window.removeEventListener('resize', onResize)
    cv.remove()
    delete root.dataset.orbitClose
    passes.forEach((n) => n.classList.remove('is-passed'))
    gb.classList.remove('is-awaiting')
    gb.dispatchEvent(new CustomEvent('gbthread', { detail: { on: true } }))
  }
}
