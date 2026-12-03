/* Orbit -> "What you get back": the orbit's rail breaks and carries on into the section's timeline (Rishabh, Nov 27:
   the orbits should join into a single line that carries on into the next section and becomes its timeline, the way
   the hero's streams gathered into a column and dropped into the planet).

   One story, scrubbed by the scroll (it runs backwards too):
   1. sC0 -> sC1  as the orbit passes the upper part of the screen, the five rails gather onto the group rail and the
                  people line up along it (AudiencesOrbit.jsx reads data-orbit-close and does this on its own rings).
   2. sH  -> sC1  that rail hands over to this canvas, drawn on exactly the same ellipse.
   3. sC1 -> sU1  a light runs along the front of the rail to its lowest point, where it is nearest the reader. There
                  the rail snaps (Nov 27 pass 3, Rishabh: the break has to be seen, from down below): the ring opens a
                  small gap, its cut end flicks back with a spark, and the other end drops away as the thread, down
                  the page into the section's left gutter. On the way the light passes the heading and the subhead
                  and lights them (GetBack.jsx / getback.css), and it comes to rest on the first question's node. Once the break is off the top of
                  the screen, the part of the thread above the section lets go.
   4. at sU1      the canvas hands the thread to the section's own line (.gb-tl), drawn on the same pixels, and the
                  section's own light takes over: from there it is time, not the scroll, one question per turn.

   Geometry is fixed in page px (the orbit and the section scroll together), so a frame only translates it by the
   scroll and draws ~400 points. The canvas is the viewport, behind the sections (the planet and the people cover the
   rail where they cross it), and only exists while the story is on screen. It reads this frame's scroll from the
   smooth scroller, like the hero's threads, so it never draws a frame behind the page. */

const W = 1120, CX = 560, CY = 288, RX = 500, RY = 176, TILT = -14 // AudiencesOrbit.jsx: the group rail
const LINE_A = 0.2 // the section rail's alpha (.gb-tl)
const RAIL_IN = 65, RAIL_OUT = 44 // the rail's fades at its top and foot (Figma 486:1650, getback.css .gb-tl)
const GAP = 0.1 // how far (radians) the ring's cut end flicks back from the break
const ARC = 0.55 * Math.PI // the stretch of rail the light runs along before the break
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (s, a, b) => clamp((s - a) / (b - a))
const smooth = (a, b, x) => { const t = span(x, a, b); return t * t * (3 - 2 * t) }
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// the light on the thread's head: a tight white core in a soft aqua bloom (drawn once, stamped each frame)
function glowSprite(r, dpr) {
  const c = document.createElement('canvas')
  const n = Math.ceil(r * 2 * dpr)
  c.width = c.height = n
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.08, 'rgba(232,248,255,0.95)')
  grad.addColorStop(0.22, 'rgba(119,219,255,0.42)')
  grad.addColorStop(0.55, 'rgba(94,171,255,0.12)')
  grad.addColorStop(1, 'rgba(94,171,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, n, n)
  return c
}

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
  const tl = gb.querySelector('.gb-tl')
  // phones, reduced motion, the other audience layouts: the timeline is simply there, everything lit
  if (!sys || !tl || !L || L.mode !== 'desk' || still()) { setAwaiting(false); return () => { gb.classList.remove('is-awaiting') } }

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
  // which way round the rail is moving left as it reaches the break (the thread carries on that way, then drops)
  const dx = -ct * a * Math.sin(pb) - sn * b * Math.cos(pb)
  const dir = dx < 0 ? 1 : -1 // the angle grows (1) or shrinks (-1) while moving left through the break
  const [px, py] = E(pb)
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

  const tlR = tl.getBoundingClientRect()
  const X = Math.round(tlR.left - rootR.left) + 0.5 // the section's rail, on the pixel grid like the DOM one
  const X0 = X - 32 // the gutter left of the heading, where the thread comes down past it (Dec 1, option 5: the rail
  // sits 6px inside the column, under the heading's first letter, so the thread passes the heading in the gutter and
  // steps across into the rail between the header and the first step)
  const gbR = gb.getBoundingClientRect()
  const Gt = gbR.top - rootR.top + st // the section's top
  const R0 = tlR.top - rootR.top + st // the rail's top
  const B = tlR.bottom - rootR.top + st // the rail's foot
  const hd = gb.querySelector('.gb-header')
  const Hb = hd ? hd.getBoundingClientRect().bottom - rootR.top + st : R0 - 100 // the header's foot
  const nodes = [...gb.querySelectorAll('.gb-node')]
  const passes = [...gb.querySelectorAll('.lit-pass')] // the heading and the subhead light as the head goes by
  // the light comes to rest on the open step (option 5 opens on the first, "A price")
  const open = gb.querySelector('.gb-tab.is-on .gb-node') || nodes[0]
  const node0 = open ? open.getBoundingClientRect().top + open.offsetHeight / 2 - rootR.top + st : Gt + 240

  // ---- the path the light takes: along the rail to the break, then the thread: off the break going left, curving
  // down into the gutter, then straight down the section
  const path = []
  const NA = 56
  for (let i = 0; i < NA; i++) path.push(E(pb - dir * ARC * (1 - i / NA)))
  // the step across from the gutter into the rail: under the header, ending just above the rail's top
  const Y2 = R0 - 6
  const Y1 = Math.min(Hb + 16, Y2 - 48)
  let J = Math.min(Gt + 24, Y1) // where the thread is in the gutter and running straight down
  if (J < py + 120) J = py + 120
  const Ys = Math.max(J, Y1), Ye = Math.max(Ys + 48, Y2) // (a short page: the step still has room)
  // the cut end falls: it leaves the break heading down and out (about 28 degrees below the rail, so the snap reads
  // as a break, not a bend), swings out towards the gutter and arrives there running straight down
  const fall = Math.min(0.35 * (J - py) + 40, 150)
  const c1 = [px - 0.88 * fall, py + 0.47 * fall]
  const c2 = [X0, J - 0.55 * (J - py)]
  const NC = 110
  for (let i = 0; i <= NC; i++) {
    const t = i / NC, u = 1 - t
    path.push([
      u * u * u * px + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * X0,
      u * u * u * py + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * J,
    ])
  }
  // down the gutter past the heading, then a soft step across into the rail (an S that leaves and lands running
  // straight down, so it reads as one cord routed round the heading, not a kink)
  const NG = 24
  for (let i = 1; i <= NG; i++) path.push([X0, J + ((Ys - J) * i) / NG])
  const NS = 40
  for (let i = 1; i <= NS; i++) {
    const t = i / NS, e = t * t * (3 - 2 * t)
    path.push([X0 + (X - X0) * e, Ys + (Ye - Ys) * t])
  }
  // the light comes to rest on the open step's node, not the rail's foot (Nov 27, Rishabh: it ran straight down past
  // every question as you scrolled in; from there the section's own light takes over, GetBack.jsx). The rail below
  // that step fades in as the light arrives (draw()).
  const E0 = Math.max(node0, Ye + 40)
  const NV = 60
  for (let i = 1; i <= NV; i++) path.push([X, Ye + ((E0 - Ye) * i) / NV])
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
  // handed over once the first question's node is 40% down the screen, and never before the break has left the top
  // of the screen (the whole ring is above it then, so the canvas can let go of it unseen)
  // the light reaches the break while the ring's foot is still well up the screen (about 40% down), whatever the
  // screen's height: on a tall screen the sections below are taller, so the run down is longer, but the snap must not
  // wait for it and happen under the nav (Nov 27, big screens)
  const sB = Math.max(sC1 + 0.18 * V, py - 0.4 * V)
  // (Dec 1: and no later than the section's top, where a reader rests with it filling the screen; the open step
  // sits lower now, Two offers, and 40% down came 6px past that)
  const sU1 = Math.max(sC1 + 0.36 * V, sB + 0.2 * V, Math.min(node0 - 0.4 * V, Gt - 8), py + 60)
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
  let dpr = 1, vw = 0, sprite = null, spark = null
  const size = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1)
    vw = root.clientWidth
    cv.width = Math.round(vw * dpr); cv.height = Math.round(V * dpr)
    cv.style.width = `${vw}px`; cv.style.height = `${V}px`
    sprite = glowSprite(26, dpr); spark = glowSprite(16, dpr)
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
    // the nodes and the heading light as the head passes them (read every position first, then write)
    const headY = at(head)[1]
    const sNow = root.scrollTop
    const ny = nodes.map((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 - rootR.top + sNow })
    const pyl = passes.map((n) => { const r = n.getBoundingClientRect(); return r.top + Math.min(r.height / 2, 28) - rootR.top + sNow })
    const past = (y) => s >= sU1 || (head > LA && headY >= y - 2)
    nodes.forEach((n, i) => { const on = past(ny[i]); if (n.classList.contains('is-lit') !== on) n.classList.toggle('is-lit', on) })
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
    // the thread paid out so far, from the break
    if (head > LA) {
      // once the break is off the top, everything above the rail lets go (the gutter run and the step across), so the
      // rail is left as Figma draws it: fading in over its top 65px and out over its last 44px (getback.css .gb-tl)
      const f = smooth(py, sU1, s)
      const g = ctx.createLinearGradient(0, py, 0, B)
      const stop = (y, al) => g.addColorStop(clamp((y - py) / (B - py)), `rgba(255,255,255,${al.toFixed(3)})`)
      stop(py, PA * hand * (1 - f)); stop(R0, LINE_A * (1 - f)); stop(R0 + RAIL_IN, LINE_A); stop(B - RAIL_OUT, LINE_A); stop(B, 0)
      ctx.strokeStyle = g
      ctx.beginPath()
      ctx.moveTo(px, py)
      for (let i = NA + 1; i < hi; i++) ctx.lineTo(path[i][0], path[i][1])
      ctx.lineTo(hx, hy)
      ctx.stroke()
    }
    // the rest of the timeline, under the first question, fading in as the light arrives there (the same pixels and
    // fade-out at the foot as .gb-tl, which takes over at the hand-over)
    const rest = smooth(LT - 90, LT, head)
    if (rest > 0.01) {
      const g = ctx.createLinearGradient(0, E0, 0, B)
      g.addColorStop(0, `rgba(255,255,255,${(LINE_A * rest).toFixed(3)})`)
      g.addColorStop(clamp((B - RAIL_OUT - E0) / (B - E0)), `rgba(255,255,255,${(LINE_A * rest).toFixed(3)})`)
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.strokeStyle = g
      ctx.beginPath()
      ctx.moveTo(X, E0)
      ctx.lineTo(X, B)
      ctx.stroke()
    }
    // the snap: a short spark on the cut end as it flicks back
    const snap = smooth(LA - 8, LA + 60, head) * (1 - smooth(LA + 60, LA + 280, head))
    if (snap > 0.01) {
      const [sx, sy] = E(pb + dir * GAP * broke)
      ctx.globalAlpha = 0.7 * snap * hand
      ctx.drawImage(spark, sx - 16, sy - 16, 32, 32)
      ctx.globalAlpha = 1
    }
    // the light: a bright run behind it and a bloom on it, first along the rail, then down the thread
    const glow = smooth(0, 0.08, span(s, sC1, sB)) * (1 - smooth(0.92, 1, span(s, sB, sU1)))
    if (glow > 0.01) {
      const [bx, by, bi] = at(Math.max(0, head - 150))
      const lg = ctx.createLinearGradient(bx, by, hx, hy)
      lg.addColorStop(0, 'rgba(180,232,255,0)')
      lg.addColorStop(1, `rgba(220,245,255,${(0.85 * glow).toFixed(3)})`)
      ctx.strokeStyle = lg
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(bx, by)
      for (let i = bi; i < hi; i++) ctx.lineTo(path[i][0], path[i][1])
      ctx.lineTo(hx, hy)
      ctx.stroke()
      ctx.globalAlpha = glow
      ctx.drawImage(sprite, hx - 26, hy - 26, 52, 52)
      ctx.globalAlpha = 1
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
        nodes.forEach((n) => n.classList.toggle('is-lit', p === 2)); passes.forEach((n) => n.classList.toggle('is-passed', p === 2))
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
    nodes.forEach((n) => n.classList.remove('is-lit'))
    passes.forEach((n) => n.classList.remove('is-passed'))
    gb.classList.remove('is-awaiting')
  }
}
