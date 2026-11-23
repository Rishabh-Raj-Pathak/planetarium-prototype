/* Home hero motion (Figma 77:643, made live).
   Everything is compositor-only (transform + opacity through Web Animations, pre-sampled paths, linear between
   samples), except the short trace pulses, which are small SVG strokes.
   1. People ride the stream curves up into the prompt box: they tilt flatter, shrink and speed up as they're drawn in
      (animation.md: "gone goes somewhere", accelerating exits), then pass behind the box. Some carry a group tag.
   2. Light runs up the fine stream threads (Figma 77:714) as a chain of soft glows riding one thread each.
   3. Pulses flow along the test-source traces into the box sides (Figma 92:6 / 92:7).

   Geometry is Figma's, in the 1440x900 frame. A `geo()` from the page maps it onto the viewport:
     X = ax + (x - 720) * sx,  Y = ay + (y - 548) * sy
   (ax, ay) is the bottom centre of the prompt box, sx stretches the streams to the screen's sides and sy to its
   bottom, so on any screen the streams leave the corners and converge on the box. `size` scales the people. */

const RATE = 24 // samples per second for long paths

const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const rand = (a, b) => a + Math.random() * (b - a)

// ---- curve families, measured from the Figma vectors ----
// stream bands (77:808–840): cubic (xt,548) → (xb,920.2); second control point sits 70% of the way back to the top
function streamCurve(xt, xb) {
  const dx = Math.abs(xt - xb)
  return [[xt, 548], [xt, 548 + 171 + 0.0565 * dx], [xb + 0.7 * (xt - xb), 916.3], [xb, 920.2]]
}
// fine threads (77:715–798): cubic (xt,560) → (xb,940), controls at y 772.8 and (72%, 928.6)
function threadCurve(xt, xb) {
  return [[xt, 560], [xt, 772.8], [xb + 0.72 * (xt - xb), 928.6], [xb, 940]]
}
const bez = (P, p) => {
  const q = 1 - p
  const a = q * q * q, b = 3 * q * q * p, c = 3 * q * p * p, d = p * p * p
  return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]
}
// arc-length table walking from the bottom up to the box, in viewport px after mapping
function mappedPath(P, map, extend = 0) {
  const n = 180
  const pts = []
  for (let i = 0; i <= n; i++) {
    const [x, y] = bez(P, 1 - i / n)
    const [X, Y] = map(x, y)
    pts.push([X, Y, y]) // keep the design y (depth) alongside
  }
  if (extend) { // start a little further out along the bottom tangent, so things enter from off-screen
    const [x0, y0, d0] = pts[0], [x1, y1] = pts[1]
    const l = Math.hypot(x0 - x1, y0 - y1) || 1
    pts.unshift([x0 + ((x0 - x1) / l) * extend, y0 + ((y0 - y1) / l) * extend, d0 + 20])
  }
  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const total = len[len.length - 1]
  const at = (d) => { // d px along → [X, Y, angle (0 = up), design y]
    d = clamp(d, 0, total)
    let lo = 0, hi = len.length - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] < d) lo = m; else hi = m }
    const f = (d - len[lo]) / (len[hi] - len[lo] || 1)
    const A = pts[lo], B = pts[hi]
    return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, (Math.atan2(B[0] - A[0], -(B[1] - A[1])) * 180) / Math.PI, A[2] + (B[2] - A[2]) * f]
  }
  at.total = total
  return at
}

// ---- 1. people ----
// lanes per side: [xt, xb, carries a tag]; the right side mirrors the left around x 720.
// Tags only on lanes far enough apart that two never collide.
const LEFT_LANES = [[652, 268, true], [628, 24, false], [604, -280, true], [690, 500, false]]
const LANES = [
  ...LEFT_LANES.map(([xt, xb, tag]) => ({ side: 'left', P: streamCurve(xt, xb), tag })),
  ...LEFT_LANES.map(([xt, xb, tag]) => ({ side: 'right', P: streamCurve(1440 - xt, 1440 - xb), tag })),
]
const LANE_ORDER = [0, 4, 1, 5, 3, 7, 2, 6] // alternate sides

// audience groups as Planetarium names them (setup list + live audiences)
export const GROUPS = [
  'Women 25–34', 'Men 18–24', 'Finance commenters', 'News readers', 'Side hustles', 'Women 45–54',
  'Home cooking', 'Men 35–44', 'Gym culture', 'Skincare', 'Women 55+', 'Family life', 'Investing', 'Men 25–34',
]
export const FACES = Array.from({ length: 20 }, (_, i) => `/home/people/p${i + 1}.webp`)
const BASE = 52 // flier box; scaled with depth and the page

// Figma 113:491: sizes 52 @y792, 44 @704, 40 @658, 36 @620 → 30 + 32·depth. Labelled people lie flatter
// (rotateX 22° low, 26° mid, a 4° turn toward the centre) so avatar and pill read as one plane; unlabelled tilt 37–50°.
function flierFrames(at, lane, dur, g) {
  const n = Math.ceil(dur * RATE)
  const av = [], pill = []
  let endX = g.ax
  const m = 150 * g.size // labels stay clear of the screen edges
  const turn = lane.tag ? (lane.side === 'left' ? 4 : -4) : 0
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const s = 0.42 * t + 0.58 * t * t // gathers speed as it's drawn in
    const [x, y, , dy] = at(s * at.total)
    const depth = clamp((dy - 560) / 340, 0, 1) // 1 at the bottom edge, 0 at the box
    const size = (30 + 32 * depth) * g.size
    const k = size / BASE
    const rx = lane.tag ? 33 - 16 * depth : 54 - 29 * depth
    const op = smooth(0, 0.07, t) * smooth(572, 640, dy) * (0.62 + 0.38 * depth)
    av.push({ transform: `translate3d(${(x - BASE / 2).toFixed(2)}px,${(y - BASE / 2).toFixed(2)}px,0) scale(${k.toFixed(4)}) perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${turn}deg)`, opacity: clamp(op, 0, 1).toFixed(3) })
    if (lane.tag) {
      // the pill keeps a readable size while its person shrinks with distance, and fades before the crowded centre
      const pOp = smooth(0.05, 0.14, t) * smooth(600, 670, dy) * smooth(m, m + 80 * g.size, x) * smooth(g.w - m, g.w - m - 80 * g.size, x)
      const want = Math.max(k, 0.8 * Math.max(g.size, 0.7))
      pill.push({ transform: `translateX(-50%) scale(${(want / k).toFixed(4)})`, opacity: pOp.toFixed(3) }) // multiplies with the person's own fade
    }
    endX = x
  }
  return { av, pill, endX }
}

// ---- 2. threads (77:714): [xt, xb, colour] — light only ever rides one of these, so it never "changes lanes" ----
const THREADS = [
  [511, -643, '156,229,255'], [524.4, -556.6, '111,217,255'], [530.1, -459.1, '158,227,255'], [545.1, -375.1, '160,225,255'],
  [544.7, -317.6, '120,210,255'], [560.1, -204.9, '165,221,255'], [574.6, -131.2, '167,219,255'], [577.7, -63.3, '131,200,255'],
  [587.2, 22.1, '172,215,255'], [605.6, 109.3, '174,213,255'], [612, 181.7, '141,191,255'], [621, 247.3, '178,209,255'],
  [634.9, 311.6, '180,208,255'], [646.3, 379.5, '150,184,255'], [652, 435, '184,204,255'], [662.3, 484.2, '185,203,255'],
  [676.6, 551.7, '157,177,255'], [686.1, 598.5, '189,200,255'], [696.2, 640.3, '190,199,255'], [703.7, 683.6, '163,172,255'],
  [717.5, 709.8, '193,197,255'], [717.8, 721, '193,196,255'], [730.8, 745.9, '166,168,255'], [746, 785.9, '195,194,255'],
  [751.5, 820.2, '195,193,255'], [767, 874.6, '170,162,255'], [769.2, 918.4, '197,189,255'], [779.9, 970.2, '199,188,255'],
  [793.1, 1037.6, '175,154,255'], [800.6, 1096.6, '201,183,255'], [812.1, 1175.9, '203,181,255'], [827.7, 1239.7, '181,144,255'],
  [830.5, 1309.5, '205,177,255'], [846.3, 1394.2, '207,174,255'], [853.1, 1441.8, '187,135,255'], [863.4, 1545.8, '210,169,255'],
  [872.5, 1627.1, '212,166,255'], [888.7, 1708, '195,122,255'], [892.9, 1801.8, '215,161,255'], [899.7, 1861.9, '216,159,255'],
  [909.3, 1945.7, '202,112,255'], [924.9, 2061.4, '219,156,255'],
]
// lights mostly on the threads that are on screen (the far ones only show their tips)
const LIT_THREADS = THREADS.filter(([, xb]) => xb > -220 && xb < 1660)

// ---- 3. trace pulses (Figma 92:6 / 92:7 paths, oriented source → box); floors reach the screen edge ----
export const TRACES = {
  website: { d: () => 'M272 288H280C285.333 288 288 290.667 288 296V400C288 408 290.828 414.828 296.485 420.485L303.515 427.515C309.172 433.172 316 436 324 436H348', c: '46,200,255' },
  ad: { d: () => 'M208 472H232C240 472 246.828 474.828 252.485 480.485L279.515 507.515C285.172 513.172 292 516 300 516H348', c: '46,200,255' },
  floorL: { d: (g) => `M${Math.min(40, g.left).toFixed(1)} 604H252C260 604 266.828 601.172 272.485 595.515L311.515 556.485C317.172 550.828 324 548 332 548H348`, c: '46,200,255' },
  study: { d: () => 'M1168 288H1160C1154.67 288 1152 290.667 1152 296V400C1152 408 1149.17 414.828 1143.51 420.485L1136.49 427.515C1130.83 433.172 1124 436 1116 436H1092', c: '178,45,255' },
  logo: { d: () => 'M1232 472H1208C1200 472 1193.17 474.828 1187.51 480.485L1160.49 507.515C1154.83 513.172 1148 516 1140 516H1092', c: '178,45,255' },
  floorR: { d: (g) => `M${Math.max(1400, g.right).toFixed(1)} 604H1188C1180 604 1173.17 601.172 1167.51 595.515L1128.49 556.485C1122.83 550.828 1116 548 1108 548H1092`, c: '178,45,255' },
}
// wide screens (Figma 118:2): Copy / Backlash risk run a short line into the Website / Study traces
TRACES.copy = { d: () => 'M16 380H288V400C288 408 290.828 414.828 296.485 420.485L303.515 427.515C309.172 433.172 316 436 324 436H348', c: '46,200,255', wide: true }
TRACES.backlash = { d: () => 'M1424 380H1152V400C1152 408 1149.17 414.828 1143.51 420.485L1136.49 427.515C1130.83 433.172 1124 436 1116 436H1092', c: '178,45,255', wide: true }
const SOURCE_TRACE = { Website: 'website', Ads: 'ad', Study: 'study', Logo: 'logo', Copy: 'copy', 'Backlash risk': 'backlash', Concept: 'floorL', Spread: 'floorR' }

// light flowing inside an SVG path: three strokes share one head, the longer ones wider and fainter, so the tail bends
// with the line. The head runs past the end and the tail drains into the box.
const NS = 'http://www.w3.org/2000/svg'
function flow(host, d, { c, core, dur, len, layers, ease, opacity, offset = 0, track }) {
  // each pulse gets its own small <svg> sized to its path, so a moving dash only ever repaints that little box
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('class', 'hm-pulse')
  host.appendChild(svg)
  const g = document.createElementNS(NS, 'g')
  g.setAttribute('opacity', '0')
  const paths = layers.map(([w, share, op, white]) => {
    const p = document.createElementNS(NS, 'path')
    p.setAttribute('d', d)
    p.setAttribute('fill', 'none')
    p.setAttribute('stroke', `rgb(${white ? core : c})`)
    p.setAttribute('stroke-width', w)
    p.setAttribute('stroke-opacity', op)
    p.setAttribute('stroke-linecap', 'round')
    p.setAttribute('stroke-dasharray', '0 100000')
    g.appendChild(p)
    return [p, share]
  })
  svg.appendChild(g)
  const bb = paths[0][0].getBBox()
  const pad = 8
  const [bx, by, bw, bh] = [bb.x - pad, bb.y - pad, bb.width + pad * 2, bb.height + pad * 2]
  svg.setAttribute('viewBox', `${bx} ${by} ${bw} ${bh}`)
  svg.setAttribute('width', bw)
  svg.setAttribute('height', bh)
  svg.style.left = `${bx}px`
  svg.style.top = `${by}px`
  const total = paths[0][0].getTotalLength()
  const n = Math.ceil(dur * 60)
  const gf = [], pf = paths.map(() => [])
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const s = ease(t)
    const L = len * (0.6 + 0.7 * s)
    const head = s * (total + L)
    paths.forEach(([, share], j) => {
      const l = Math.max(L * share, 0.01)
      pf[j].push({ strokeDasharray: `${l.toFixed(1)} ${(total + l + 20).toFixed(1)}`, strokeDashoffset: (l - head).toFixed(1) })
    })
    gf.push({ opacity: clamp(opacity(t, head / total), 0, 1).toFixed(3) })
  }
  const opts = { duration: dur * 1000, easing: 'linear', fill: 'both' }
  paths.forEach(([p], j) => { const a = p.animate(pf[j], opts); a.currentTime = offset * opts.duration; track(a) })
  const a = g.animate(gf, opts)
  a.currentTime = offset * opts.duration
  track(a, svg)
}

// ---- the engine ----
export function startHomeFlow({ people, streams, traces, glints, geo, frozen = false, onArrive }) {
  const live = new Set()
  const timers = new Set()
  let dead = false
  let faceI = Math.floor(Math.random() * 20)
  let groupI = 0
  let laneI = 0
  let lastGlint = 0
  const hidden = () => document.hidden
  const g = geo() // fixed for this run; the page restarts the engine when the layout changes
  const map = (x, y) => [g.ax + (x - 720) * g.sx, g.ay + (y - 548) * g.sy]
  const laneAt = LANES.map((l) => mappedPath(l.P, map, 40 * g.size))
  const threadAt = new Map()

  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn() }, ms); timers.add(id); return id }
  const track = (anim, el, done) => {
    live.add(anim)
    anim.onfinish = () => { live.delete(anim); el?.remove(); done?.() }
    anim.oncancel = () => { live.delete(anim); el?.remove() }
    return anim
  }

  // people
  const spawnPerson = (offset = 0) => {
    const li = LANE_ORDER[laneI++ % LANE_ORDER.length]
    const lane = LANES[li]
    const dur = rand(12.5, 14.5)
    const { av, pill, endX } = flierFrames(laneAt[li], lane, dur, g)
    const face = FACES[faceI++ % FACES.length]

    const el = document.createElement('div')
    el.className = 'hm-flier'
    el.innerHTML = `<img alt="" src="${face}" draggable="false">`
    el.style.opacity = '0'
    let p = null
    if (lane.tag) {
      const inner = (li % 4) === 0 // lane 0 / 4 run nearer the centre
      const tint = lane.side === 'left' ? (inner ? 'blue' : 'cyan') : (inner ? 'indigo' : 'violet')
      p = document.createElement('div')
      p.className = `hm-fpill hm-fpill-${tint}`
      p.textContent = GROUPS[groupI++ % GROUPS.length]
      p.style.opacity = '0'
      el.appendChild(p)
    }
    people.appendChild(el)
    const opts = { duration: dur * 1000, easing: 'linear', fill: 'both' }
    const a = el.animate(av, opts)
    a.currentTime = offset * opts.duration
    track(a, el, () => {
      if (lane.tag) onArrive?.(face)
      glint(endX)
    })
    if (p) { const pa = p.animate(pill, opts); pa.currentTime = offset * opts.duration; track(pa) }
  }

  // a soft light where someone passes into the box
  const glint = (x) => {
    const now = performance.now()
    if (now - lastGlint < 450 || hidden()) return
    lastGlint = now
    const el = document.createElement('div')
    el.className = 'hm-glint'
    el.style.left = `${x - 90}px`
    el.style.top = `${g.ay - 12}px`
    glints.appendChild(el)
    const k = g.size
    track(el.animate(
      [{ opacity: 0, transform: `scale(${0.5 * k},${k})` }, { opacity: 1, transform: `scale(${k},${k})`, offset: 0.3 }, { opacity: 0, transform: `scale(${1.25 * k},${k})` }],
      { duration: 1100, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    ), el)
  }

  const peopleLoop = () => {
    if (!hidden()) spawnPerson()
    later(peopleLoop, rand(1250, 1550))
  }

  // light running up one thread: a chain of soft elongated glows on that thread's exact curve, each a beat behind
  // the one before, so it bends like liquid. Narrow, so it reads as the thread itself lighting up.
  const RIBBON = 12
  const spawnStream = (offset = 0) => {
    const [xt, xb, c] = LIT_THREADS[Math.floor(Math.random() * LIT_THREADS.length)]
    const key = `${xt}|${xb}`
    if (!threadAt.has(key)) threadAt.set(key, mappedPath(threadCurve(xt, xb), map))
    const at = threadAt.get(key)
    const total = at.total
    const right = xb > 720
    const core = right ? '222,208,255' : '200,232,255'
    const peak = rand(0.75, 1)
    const dur = rand(3.8, 5.6)
    const L = rand(150, 220) * g.size
    const n = Math.ceil(dur * 40)
    const els = []
    for (let i = 0; i < RIBBON; i++) {
      const k = i / (RIBBON - 1) // 0 head → 1 tail
      const w = (3 + 6 * k) * g.size, h = (30 + 26 * k) * g.size
      const el = document.createElement('i')
      el.className = 'hm-drop'
      el.style.width = `${w.toFixed(1)}px`
      el.style.height = `${h.toFixed(1)}px`
      el.style.setProperty('--c', i < 2 ? core : c)
      el.style.setProperty('--a', (0.42 * Math.pow(1 - k, 1.3) + 0.05).toFixed(3))
      el.style.opacity = '0'
      streams.appendChild(el)
      els.push([el, (L * i) / (RIBBON - 1), []])
    }
    for (let f = 0; f <= n; f++) {
      const t = f / n
      const sE = 0.3 * t + 0.7 * t * t // gathers speed as it's drawn in
      const head = sE * (total + L)
      const o = peak * smooth(0, 0.18, t)
      for (const [, lag, frames] of els) {
        const d = head - lag
        const [x, y, a] = at(d)
        const op = o * smooth(0, 24, d) * (1 - smooth(total - 40 * g.size, total, d)) // grows out of the edge, drains under the box
        frames.push({ transform: `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${a.toFixed(2)}deg)`, opacity: op.toFixed(3) })
      }
    }
    const opts = { duration: dur * 1000, easing: 'linear', fill: 'both' }
    for (const [el, , frames] of els) { const an = el.animate(frames, opts); an.currentTime = offset * opts.duration; track(an, el) }
  }
  const streamLoop = () => {
    if (!hidden()) spawnStream()
    later(streamLoop, rand(700, 1050) / Math.max(1, g.sx / g.size)) // wider screens, more threads, a little more light
  }

  // pulses along the traces (desktop only)
  const firePulse = (k, fast = false) => {
    if (hidden() || !traces) return
    flow(traces, TRACES[k].d(g), {
      c: TRACES[k].c,
      core: '255,255,255',
      dur: fast ? 0.9 : rand(1.7, 2.1) * (k.startsWith('floor') ? Math.max(1, Math.min(1.6, (348 - Math.min(40, g.left)) / 308)) : 1),
      len: fast ? 130 : 110,
      layers: [[5, 1, 0.12], [1.6, 0.7, 0.7], [1.25, 0.26, 0.95, true]],
      // sets off from rest, travels, and is drawn into the box
      ease: fast ? (t) => 1 - Math.pow(1 - t, 2.2) : (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      opacity: (t, h) => smooth(0, 0.08, t) * (1 - smooth(0.96, 1.12, h)),
      track,
    })
  }
  const pulseLoop = (k) => { firePulse(k); later(() => pulseLoop(k), rand(4200, 7800)) }

  // start: the field is already full (people mid-journey); never an empty first frame
  for (let i = 0; i < 10; i++) spawnPerson(i / 10 + rand(-0.02, 0.02))
  if (frozen) { // reduced motion: the people stand still mid-flow, nothing else runs
    live.forEach((a) => a.pause())
    return { fireSource: () => {}, stop: () => { dead = true; live.forEach((a) => a.cancel()) } }
  }
  for (let i = 0; i < 5; i++) spawnStream(Math.random())
  later(peopleLoop, 1200)
  later(streamLoop, 600)
  if (traces) Object.keys(TRACES).filter((k) => !TRACES[k].wide || g.extras).forEach((k, i) => later(() => pulseLoop(k), 1400 + i * 900 + rand(0, 600)))

  // pause everything with the tab (CSS loops are paused by html.pl-hidden; Web Animations need this)
  const onVis = () => live.forEach((a) => (document.hidden ? a.pause() : a.play()))
  document.addEventListener('visibilitychange', onVis)

  return {
    fireSource: (type) => { const k = SOURCE_TRACE[type]; if (k) firePulse(k, true) },
    stop: () => {
      dead = true
      timers.forEach(clearTimeout)
      document.removeEventListener('visibilitychange', onVis)
      live.forEach((a) => a.cancel())
    },
  }
}
