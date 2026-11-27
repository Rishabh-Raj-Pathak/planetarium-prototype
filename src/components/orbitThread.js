/* Orbit -> "What you get back": the orbit's rail carries on into the section's timeline (Rishabh, Nov 27: the orbits
   should join into a single line that carries on into the next section and becomes its timeline, the way the hero's
   streams gathered into a column and dropped into the planet).

   One story, scrubbed by the scroll (it runs backwards too):
   1. sC0 -> sC1  as the orbit passes the upper part of the screen, the five rails gather onto the group rail and the
                  people line up along it (AudiencesOrbit.jsx reads data-orbit-close and does this on its own rings).
                  Nov 27 pass 2 (Rishabh: the after state was empty once everyone spun back into the planet): the
                  people stay, and the rail stays whole.
   2. sC1 -> sU1  a light runs round the last quarter of the rail to its leftmost point, where the rail runs straight
                  down, leaves it there and draws the thread down the page into the section's left gutter, through
                  each question's tick (they light as it passes) to the foot of the timeline. Near the end, once the
                  rail is off the top of the screen, the part above the section lets go.
   3. at sU1      the canvas hands the thread to the section's own line (GetBack.jsx .gb-tl), drawn on the same pixels,
                  and the section's timeline takes over.

   Geometry is fixed in page px (the orbit and the section scroll together), so a frame only translates it by the
   scroll and draws ~300 points. The canvas is the viewport, behind the sections (the planet covers the thread where
   they cross), and only exists while the story is on screen. It reads this frame's scroll from the smooth scroller,
   like the hero's threads, so it never draws a frame behind the page. */

const W = 1120, CX = 560, CY = 288, RX = 500, RY = 176, TILT = -14 // AudiencesOrbit.jsx: the group rail
const LINE_A = 0.2 // the thread's alpha: the rail's stroke (0.3) where its gradient is at the leftmost point
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (s, a, b) => clamp((s - a) / (b - a))
const smooth = (a, b, x) => { const t = span(x, a, b); return t * t * (3 - 2 * t) }
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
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
  // phones, reduced motion, the other audience layouts: the timeline is simply there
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
  // the release point: the ring's leftmost point, where it runs straight down (the thread leaves it without a kink)
  let pr = Math.PI, best = Infinity
  for (let i = 0; i < 1440; i++) { const p = (i / 1440) * 2 * Math.PI; const x = E(p)[0]; if (x < best) { best = x; pr = p } }
  // the ellipse arrives at the release point going down when traced with decreasing angle: the light comes round
  // the quarter before it (over the top-left of the rail) and carries straight on down
  const ARC = 0.5 * Math.PI
  const tlR = tl.getBoundingClientRect()
  const X = Math.round(tlR.left - rootR.left) + 0.5 // the section's line, on the pixel grid like the DOM one
  const gbR = gb.getBoundingClientRect()
  const Gt = gbR.top - rootR.top + st // the section's top
  const T = tlR.top - rootR.top + st // where the section's line starts (its fade-in begins at the section's top)
  const B = tlR.bottom - rootR.top + st // the line's foot
  const nodes = [...gb.querySelectorAll('.gb-node')]
  const node0 = nodes[0] ? nodes[0].getBoundingClientRect().top + nodes[0].offsetHeight / 2 - rootR.top + st : T + 10
  // the tail: an S down to the gutter, then straight down the section
  const [rx, ry] = E(pr)
  const J = Gt + 24
  const tail = []
  const NA = 48
  for (let i = 0; i < NA; i++) tail.push(E(pr + ARC * (1 - i / NA))) // the lead-in on the rail (the rail draws itself)
  const NC = 90
  for (let i = 0; i <= NC; i++) {
    const t = i / NC, u = 1 - t
    const c1y = ry + 0.62 * (J - ry), c2y = J - 0.5 * (J - ry)
    tail.push([u * u * u * rx + 3 * u * u * t * rx + 3 * u * t * t * X + t * t * t * X, u * u * u * ry + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * J])
  }
  const NV = 60
  for (let i = 1; i <= NV; i++) tail.push([X, J + ((B - J) * i) / NV])
  const cum = [0]
  for (let i = 1; i < tail.length; i++) cum.push(cum[i - 1] + Math.hypot(tail[i][0] - tail[i - 1][0], tail[i][1] - tail[i - 1][1]))
  const LT = cum[cum.length - 1]
  const LA = cum[NA] // where the lead-in reaches the release point
  const at = (d) => { // point on the tail d px from the release point
    let i = 1
    while (i < cum.length - 1 && cum[i] < d) i++
    const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)
    return [tail[i - 1][0] + (tail[i][0] - tail[i - 1][0]) * f, tail[i - 1][1] + (tail[i][1] - tail[i - 1][1]) * f, i]
  }

  // ---- the scroll it owns
  const sC0 = C.y - 0.56 * V // the orbit centre just past the middle of the screen: the rails start gathering
  const sC1 = C.y - 0.34 * V // gathered into one, still well on screen; the canvas has it and starts unwinding
  const sH = sC1 - 0.05 * V
  const sU1 = Math.max(sC1 + 0.36 * V, node0 - 0.4 * V) // the first question's node 40% down the screen: handed over
  // the part of the thread above the section lets go only once the rail's release point has left the top of the
  // screen, so the thread is never seen coming off the rail
  const sLet0 = Math.min(ry, sU1 - 60)
  root.dataset.orbitClose = `${Math.round(sC0)},${Math.round(sC1)},${Math.round(sH)}`

  // ---- the canvas: the viewport, behind the sections
  const cv = document.createElement('canvas')
  cv.className = 'hm-thread'
  cv.setAttribute('aria-hidden', 'true')
  root.appendChild(cv)
  // a CPU canvas on purpose: the GPU canvas built its drawing pipeline (gradient strokes, glow) the first time the
  // thread unwound and stalled ~770 ms on this machine's GPU. A few strokes a frame are cheap on the CPU.
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  let dpr = 1, vw = 0, sprite = null
  const size = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1)
    vw = root.clientWidth
    cv.width = Math.round(vw * dpr); cv.height = Math.round(V * dpr)
    cv.style.width = `${vw}px`; cv.style.height = `${V}px`
    sprite = glowSprite(26, dpr)
  }
  size()

  let shownCv = false, raf = 0, lastS = NaN
  const show = (on) => { if (on !== shownCv) { shownCv = on; cv.style.opacity = on ? '1' : '0'; if (!on) ctx.clearRect(0, 0, cv.width, cv.height) } }

  const draw = (s) => {
    const w = easeInOut(span(s, sC1, sU1)) // how far the light has run
    const head = w * LT
    const onTail = head > LA
    // ticks light as the head passes them (read all positions first, then write)
    const headY = at(head)[1]
    const ny = nodes.map((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 - rootR.top + root.scrollTop })
    nodes.forEach((n, i) => { const on = s >= sU1 || (onTail && headY >= ny[i] - 2); if (n.classList.contains('is-lit') !== on) n.classList.toggle('is-lit', on) })

    ctx.setTransform(dpr, 0, 0, dpr, 0, -s * dpr) // page px in, screen out
    ctx.clearRect(0, s, vw, V)
    ctx.lineWidth = 1
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const [hx, hy, hi] = at(head)
    // the thread paid out so far, from the release point (the rail above it is the orbit's own)
    if (onTail) {
      // at the end the part above the section lets go, and its top fades exactly like the section's own line
      const f = smooth(sLet0, sU1, s)
      const topA = LINE_A * (1 - f)
      const g = ctx.createLinearGradient(0, ry, 0, B)
      const stop = (y, al) => g.addColorStop(clamp((y - ry) / (B - ry)), `rgba(255,255,255,${al.toFixed(3)})`)
      stop(ry, topA); stop(Gt, topA); stop(Gt + 120, LINE_A); stop(B - 80, LINE_A); stop(B, 0)
      ctx.strokeStyle = g
      ctx.beginPath()
      ctx.moveTo(tail[NA][0], tail[NA][1])
      for (let i = NA + 1; i < hi; i++) ctx.lineTo(tail[i][0], tail[i][1])
      ctx.lineTo(hx, hy)
      ctx.stroke()
    }
    // the light: a bright run behind it and a bloom on it, first along the rail, then down the thread
    const glow = smooth(0, 0.04, w) * (1 - smooth(0.9, 1, w))
    if (glow > 0.01) {
      const [bx, by, bi] = at(Math.max(0, head - 150))
      const lg = ctx.createLinearGradient(bx, by, hx, hy)
      lg.addColorStop(0, 'rgba(180,232,255,0)')
      lg.addColorStop(1, `rgba(220,245,255,${(0.85 * glow).toFixed(3)})`)
      ctx.strokeStyle = lg
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(bx, by)
      for (let i = bi; i < hi; i++) ctx.lineTo(tail[i][0], tail[i][1])
      ctx.lineTo(hx, hy)
      ctx.stroke()
      ctx.globalAlpha = glow
      ctx.drawImage(sprite, hx - 26, hy - 26, 52, 52)
      ctx.globalAlpha = 1
    }
  }

  // one loop while the story could be on screen; it stops itself when the scroll rests
  const frame = (now) => {
    raf = 0
    const s = root.__smooth ? root.__smooth.at(now) : root.scrollTop
    const live = s > sC1 && s < sU1
    setAwaiting(s < sU1)
    if (live) { show(true); if (s !== lastS) draw(s) } else {
      show(false)
      if (s >= sU1) nodes.forEach((n) => n.classList.add('is-lit'))
      else if (s <= sC1) nodes.forEach((n) => n.classList.remove('is-lit'))
    }
    const moved = s !== lastS
    lastS = s
    if (moved) raf = requestAnimationFrame(frame)
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }
  root.addEventListener('scroll', wake, { passive: true })
  const onResize = () => { size(); lastS = NaN; wake() }
  window.addEventListener('resize', onResize)
  frame(performance.now())

  return () => {
    cancelAnimationFrame(raf)
    root.removeEventListener('scroll', wake)
    window.removeEventListener('resize', onResize)
    cv.remove()
    delete root.dataset.orbitClose
    nodes.forEach((n) => n.classList.remove('is-lit'))
    gb.classList.remove('is-awaiting')
  }
}
