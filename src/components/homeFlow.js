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

import { reviewFor } from './homeReviews.js'

// samples per second for long paths. Dec 3: was 24. Every person spawned parsed ~320 six-part transforms (9-11 ms on
// the main thread every 1.6 s, a dropped frame each time). The paths are gentle curves: at 12 a step is 6-10 px and
// the straight line between two samples is off the curve by far less than a pixel.
const RATE = 12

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
const PEOPLE_ON = false
// lanes per side: [xt, xb, carries a label]; the right side mirrors the left around x 720.
// Every person carries their group's label (an empty avatar says nothing, Rishabh Nov 23).
const LEFT_LANES = [[652, 268, true], [628, 24, true], [604, -280, true], [690, 500, true]]
const LANES = [
  ...LEFT_LANES.map(([xt, xb, tag]) => ({ side: 'left', P: streamCurve(xt, xb), tag })),
  ...LEFT_LANES.map(([xt, xb, tag]) => ({ side: 'right', P: streamCurve(1440 - xt, 1440 - xb), tag })),
]
const LANE_ORDER = [0, 4, 2, 6, 3, 7, 1, 5] // alternate sides; back-to-back arrivals on one side take paths far apart

// audience groups as Planetarium names them (setup list + live audiences)
export const GROUPS = [
  'Women 25–34', 'Men 18–24', 'Finance commenters', 'News readers', 'Side hustles', 'Women 45–54',
  'Home cooking', 'Men 35–44', 'Gym culture', 'Skincare', 'Women 55+', 'Family life', 'Investing', 'Men 25–34',
]
export const FACES = Array.from({ length: 20 }, (_, i) => `/home/people/p${i + 1}.webp`)
// Decode every face once, up front, and keep the images alive so the browser keeps them decoded: a person created
// later paints its face on the first frame instead of rising as an empty circle (Sid, Nov 23).
const faceKeep = []
const facesReady = typeof Image === 'undefined' ? Promise.resolve() : Promise.race([
  Promise.all(FACES.map((src) => { const im = new Image(); im.src = src; faceKeep.push(im); return im.decode().catch(() => {}) })),
  new Promise((r) => setTimeout(r, 2500)), // never hold the page on a slow network
])
const BASE = 52 // flier box; scaled with depth and the page

// Figma 113:491: sizes 52 @y792, 44 @704, 40 @658, 36 @620 → 30 + 32·depth. Labelled people lie flatter
// (rotateX 22° low, 26° mid, a 4° turn toward the centre) so avatar and pill read as one plane; unlabelled tilt 37–50°.
function flierFrames(at, lane, dur, g) {
  const n = Math.ceil(dur * RATE)
  const av = [], pill = [], pos = []
  let endX = g.ax
  const m = 16 * g.size // labels show right up to the screen edges (only a sliver of fade there)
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
    pos.push([x, y, BASE * k, clamp(op, 0, 1), rx, turn]) // for hover hit tests, without touching layout
    if (lane.tag) {
      // the pill keeps a readable size while its person shrinks with distance, and fades before the crowded centre
      const pOp = smooth(0, 0.07, t) * smooth(600, 670, dy) * smooth(m, m + 40 * g.size, x) * smooth(g.w - m, g.w - m - 40 * g.size, x) // arrives with its person
      const want = Math.max(k, 0.8 * Math.max(g.size, 0.7))
      pill.push({ transform: `translateX(-50%) scale(${(want / k).toFixed(4)})`, opacity: pOp.toFixed(3) }) // multiplies with the person's own fade
    }
    endX = x
  }
  return { av, pill, pos, endX }
}

// ---- hover: a person turns to you and gives their take (homeReviews.js) ----
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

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
export function startHomeFlow({ people, streams, traces, glints, cards, box, geo, ask, pointer = null, frozen = false, onArrive, drop = null }) {
  const live = new Set()
  const timers = new Set()
  let dead = false
  let off = false // the hero is off screen (Home.jsx): nothing new starts and what's running holds
  let faceI = Math.floor(Math.random() * 20)
  let groupI = 0
  let laneI = 0
  let lastGlint = 0
  const hidden = () => document.hidden || off
  const g = geo() // fixed for this run; the page restarts the engine when the layout changes
  const map = (x, y) => [g.ax + (x - 720) * g.sx, g.ay + (y - 548) * g.sy]
  const laneAt = LANES.map((l) => mappedPath(l.P, map, 40 * g.size))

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
    const { av, pill, pos, endX } = flierFrames(laneAt[li], lane, dur, g)
    const face = FACES[faceI++ % FACES.length]
    const gi = groupI

    const el = document.createElement('div')
    el.className = 'hm-flier'
    el.style.zIndex = String(100000 - laneI) // people further along draw above the ones behind: a label is never covered by the next person rising
    el.innerHTML = `<img alt="" src="${face}" draggable="false" decoding="sync">`
    el.style.opacity = '0'
    let p = null
    const inner = (li % 4) === 0 || (li % 4) === 3 // lanes 0 and 3 run nearer the centre: blue / indigo; outer ones cyan / violet
    const tint = lane.side === 'left' ? (inner ? 'blue' : 'cyan') : (inner ? 'indigo' : 'violet')
    if (lane.tag) {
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
    const who = { el, anims: [a], pos, dur: opts.duration, face, group: lane.tag ? GROUPS[gi % GROUPS.length] : null, gi, tint, z: laneI }
    crowd.add(who)
    track(a, el, () => {
      crowd.delete(who)
      if (lane.tag) onArrive?.(face)
      glint(endX)
    })
    a.addEventListener('cancel', () => crowd.delete(who))
    if (p) { const pa = p.animate(pill, opts); pa.currentTime = offset * opts.duration; track(pa); who.anims.push(pa) }
  }

  /* Hover a person: they stop, turn to face you and answer the question in the box (Rishabh, Nov 23: "do
     something creative"). It's the product in one gesture: every face in the stream is someone who would answer.
     Hit tests use the pre-sampled path, so moving the pointer never reads layout. */
  const crowd = new Set()
  const held = new Set() // animations paused by a hover; the tab-visibility handler leaves these alone
  let holding = null // { who, card }
  const sampleOf = (who) => {
    const t = clamp((who.anims[0].currentTime || 0) / who.dur, 0, 1)
    // between the two nearest samples, as the animation itself does, so the card lands on the face exactly
    const f = t * (who.pos.length - 1), i = Math.min(who.pos.length - 2, Math.floor(f)), u = f - i
    const a = who.pos[i], b = who.pos[i + 1]
    return a.map((v, j) => v + (b[j] - v) * u)
  }
  const whoAt = (x, y) => {
    let best = null
    for (const who of crowd) {
      const mine = holding?.who === who
      const [px0, py0, size, op] = sampleOf(who)
      if (!mine && (op < 0.4 || size < 30 * g.size)) continue // too far in, or fading behind the box
      const dx = x - px0, dy = y - py0
      const r = size / 2 + (mine ? 14 : 6) // the one in hand has a little more room, so it never flickers at the rim
      if (mine && (dx * dx + dy * dy < r * r || (Math.abs(dy) < size / 2 + 150 * g.size && Math.abs(dx) < 150 * g.size))) return who // on them, or on their card
      const onFace = dx * dx + dy * dy < r * r
      const onTag = who.group && Math.abs(dx) < 70 * g.size && dy > size * 0.5 && dy < size * 0.5 + 34 * g.size
      if ((onFace || onTag) && (!best || who.z > best.z)) best = who
    }
    return best
  }
  const hold = (who) => {
    const [x, y, size, , rx, turn] = sampleOf(who)
    who.anims.forEach((a) => { a.pause(); held.add(a) })
    const card = document.createElement('div')
    // the card opens above the person; too close under the prompt box, it opens below instead
    const below = y - size / 2 - 96 * g.size < g.ay + 12
    card.className = `hm-meet hm-meet-${who.tint}${below ? ' is-below' : ''}`
    card.style.left = `${x.toFixed(1)}px`
    card.style.top = `${y.toFixed(1)}px`
    // keep the card on screen near the sides
    const half = 136 * g.size
    const shift = clamp(x, half + 16, g.w - half - 16) - x
    card.innerHTML = `<div class="hm-meet-ring"><img alt="" src="${who.face}" draggable="false"></div>`
      + `<div class="hm-meet-bubble" style="--shift:${shift.toFixed(1)}px">`
      + (who.group ? `<span class="hm-meet-group">${esc(who.group)}</span>` : '')
      + `<span class="hm-meet-say">${esc(reviewFor(who.gi, ask?.().type))}</span></div>`
    card.style.setProperty('--k', String(g.size))
    cards.appendChild(card)
    who.el.classList.add('is-held')
    const ring = card.firstChild, bubble = card.lastChild
    const from = `scale(${(size / (56 * g.size)).toFixed(3)}) perspective(900px) rotateX(${rx.toFixed(1)}deg) rotateY(${turn}deg)`
    if (!frozen) {
      // the person turns up to face you with a small overshoot, then the answer rises out of them
      ring.animate([{ transform: from }, { transform: 'scale(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      bubble.animate([{ opacity: 0, transform: `translate3d(0,${below ? -8 : 8}px,0) scale(0.96)` }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' })
    }
    holding = { who, card, from }
  }
  const release = () => {
    if (!holding) return
    const { who, card, from } = holding
    holding = null
    const done = () => {
      card.remove()
      who.el.classList.remove('is-held')
      who.anims.forEach((a) => { held.delete(a); if (!dead && !frozen && !hidden()) a.play() })
    }
    if (frozen || dead) { done(); return }
    // back into the stream: the answer drops first, the person settles back into their tilt and carries on
    card.lastChild.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate3d(0,4px,0) scale(0.98)' }], { duration: 140, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' })
    card.firstChild.animate([{ transform: 'none' }, { transform: from }], { duration: 240, delay: 60, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }).onfinish = done
    setTimeout(() => { if (card.isConnected) done() }, 500) // hidden tabs never finish animations
  }
  const hoverAt = (x, y) => {
    if (!cards) return
    const who = x == null ? null : whoAt(x, y)
    if (who === holding?.who) return
    release()
    if (who) hold(who)
  }

  // Hover a test source: its line runs while the pointer stays (Rishabh, Nov 23). A first pulse leaves at once, then
  // one every ~0.9 s so two are on the line together. Leaving lets the ones already running finish.
  const srcHover = new Map()
  const hoverSource = (type, on) => {
    const k = SOURCE_TRACE[type]
    if (!k || !traces) return
    clearTimeout(srcHover.get(k))
    srcHover.delete(k)
    if (!on || frozen) return
    const run = () => {
      if (dead) return
      if (!hidden()) firePulse(k, false, true)
      srcHover.set(k, setTimeout(run, 900))
    }
    run()
  }

  // where someone passes into the box, its bottom border catches the light: a bright hair on the edge itself that
  // spreads sideways and fades, with a soft bloom only below it. Never inside the box (Rishabh, Nov 23).
  const glint = (x) => {
    const now = performance.now()
    const b = box?.()
    if (now - lastGlint < 450 || hidden() || !b) return
    lastGlint = now
    const host = glints.getBoundingClientRect(), r = b.getBoundingClientRect()
    const k = g.size
    const edge = r.bottom - host.top - 0.5 // the border's centre line
    const lo = r.left - host.left + 48 * k, hi = r.right - host.left - 48 * k // stay off the rounded corners
    const cx = clamp(x, lo, hi)
    const el = document.createElement('div')
    el.className = 'hm-edge'
    el.style.left = `${cx.toFixed(1)}px`
    el.style.top = `${edge.toFixed(1)}px`
    el.innerHTML = '<i class="hm-edge-line"></i><i class="hm-edge-bloom"></i>'
    glints.appendChild(el)
    // the light lands on the edge (quick), then runs out along it and lets go (slow): animation.md §1.5, §3 sheen
    track(el.animate(
      [
        { opacity: 0, transform: `scale(${0.35 * k},${k})` },
        { opacity: 1, transform: `scale(${0.9 * k},${k})`, offset: 0.22, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        { opacity: 0, transform: `scale(${1.6 * k},${k})` },
      ],
      { duration: 1400, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' },
    ), el)
  }

  const peopleLoop = () => {
    if (!hidden()) spawnPerson()
    later(peopleLoop, rand(1500, 1800))
  }


  // pulses along the traces (desktop only)
  const firePulse = (k, fast = false, hover = false) => {
    if (hidden() || !traces) return
    if (hover && k.startsWith('floor')) hover = false // the long floors keep their own pace
    flow(traces, TRACES[k].d(g), {
      c: TRACES[k].c,
      core: '255,255,255',
      dur: fast ? 0.9 : hover ? rand(1.35, 1.5) : rand(1.7, 2.1) * (k.startsWith('floor') ? Math.max(1, Math.min(1.6, (348 - Math.min(40, g.left)) / 308)) : 1),
      len: fast ? 130 : 110,
      layers: [[5, 1, 0.12], [1.6, 0.7, 0.7], [1.25, 0.26, 0.95, true]],
      // sets off from rest, travels, and is drawn into the box
      ease: fast ? (t) => 1 - Math.pow(1 - t, 2.2) : (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      opacity: (t, h) => smooth(0, 0.08, t) * (1 - smooth(0.96, 1.12, h)),
      track,
    })
  }
  const pulseLoop = (k) => { firePulse(k); later(() => pulseLoop(k), rand(4200, 7800)) }

  // every strand lives: crisp threads, each carrying light up into the box (Sid, Nov 23)
  const strands = streams ? startStrands(streams, g, map, frozen, pointer, drop) : null

  // start: the field is already full (people mid-journey); never an empty first frame.
  // Faces are decoded first, so nobody ever rises as an empty circle.
  // Nov 24 (Rishabh + Zac): no people riding the streams any more, the lines carry the light on their own.
  // The people engine stays here, switched off by PEOPLE_ON.
  const begin = () => {
    if (dead || !PEOPLE_ON) return
    for (let i = 0; i < 10; i++) spawnPerson(i / 10 + rand(-0.02, 0.02))
    if (frozen) { live.forEach((a) => a.pause()); return }
    later(peopleLoop, 1200)
  }
  facesReady.then(begin)
  if (frozen) { // reduced motion: the people stand still mid-flow, nothing else runs; a hover still answers, without motion
    return { fireSource: () => {}, hoverAt, hoverSource: () => {}, pause: () => {}, stop:() => { dead = true; release(); strands?.stop(); live.forEach((a) => a.cancel()) } }
  }
  if (traces) Object.keys(TRACES).filter((k) => !TRACES[k].wide || g.extras).forEach((k, i) => later(() => pulseLoop(k), 1400 + i * 900 + rand(0, 600)))

  // pause everything with the tab (CSS loops are paused by html.pl-hidden; Web Animations need this)
  const onVis = () => live.forEach((a) => (hidden() ? a.pause() : held.has(a) ? null : a.play()))
  document.addEventListener('visibilitychange', onVis)

  return {
    fireSource: (type) => { const k = SOURCE_TRACE[type]; if (k) firePulse(k, true) },
    hoverAt,
    hoverSource,
    // the hero off screen: everyone holds where they are and the strands stop drawing; back on screen, it carries on
    pause: (v) => {
      if (dead || off === !!v) return
      off = !!v
      onVis()
      strands?.pause(off)
    },
    stop: () => {
      dead = true
      release()
      srcHover.forEach(clearTimeout)
      strands?.stop()
      timers.forEach(clearTimeout)
      document.removeEventListener('visibilitychange', onVis)
      live.forEach((a) => a.cancel())
    },
  }
}

// ---- 4. live strands ----
/* Every fine thread (Figma 77:714, plus one between each pair so wide screens stay dense) is drawn crisp, and each
   one carries light up into the box on its own clock. Sid, Nov 23: "the majority just looks like a blurred image";
   he wanted each strand to animate and pulse up into the chat box.
   Two canvases: the threads themselves, drawn once per layout, and the light, redrawn on one frame loop.
   The light gathers speed as it's drawn in (animation.md §1.7: an exit accelerates) and drains under the box.
   Every 7 s a soft swell rolls out from the centre and lifts all of them a little: the field breathes together.
   The loop caps dt, allocates nothing, and stops with the tab (animation.md §10). */
const STEP = 4 // px between resampled points
const CHUNKS = 10 // a light's tail is drawn in this many pieces, fading toward the back

function strandList() {
  const out = []
  for (let i = 0; i < THREADS.length; i++) {
    const [xt, xb, c] = THREADS[i]
    out.push({ xt, xb, c, main: true })
    const n = THREADS[i + 1]
    if (n) {
      const a = c.split(',').map(Number), b = n[2].split(',').map(Number)
      out.push({ xt: (xt + n[0]) / 2, xb: (xb + n[1]) / 2, c: a.map((v, j) => Math.round((v + b[j]) / 2)).join(','), main: false })
    }
  }
  return out
}

/* Hero -> orbit (heroDrop.js, Nov 24, Rishabh: the lines that rise when the box falls should be detailed and carry on
   straight up). On desktop the strands also gather: as the page scrolls, every thread straightens, from the centre
   outwards, into one tight column of hairlines that runs straight up out of the top of the screen and down into the
   Planetarium planet. The light keeps running up the threads the whole time, so the column is alive, never a
   squeezed bitmap. heroDrop writes how far along that is (drop.geo); this loop reads the scroll each frame and only
   reshapes while it changes. After the question lands the column lets go: its foot lifts away and it fades. */
const LAGMAX = 0.3 // outer threads start gathering this much later than the centre ones
const PROFILE_FAN = [[0, 0], [0.35, 0.07], [0.85, 0.16], [1, 0]] // alpha along a thread, bottom (0) to top (1)
const PROFILE_COL = [[0, 0], [0.05, 0.17], [0.6, 0.15], [1, 0.05]]
const GRAD_AT = [0, 0.05, 0.35, 0.6, 0.85, 1]
const profileAt = (P, t) => {
  for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, va] = P[i - 1], [b, vb] = P[i]; return va + ((vb - va) * (t - a)) / (b - a) }
  return P[P.length - 1][1]
}

function startStrands(host, g, map, frozen, pointer, drop = null) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const pageH = g.pageH || g.h
  const gathers = !!drop && g.mode === 'desk'
  // the light canvas: on desktop it covers the whole sky and runs on below it (the column reaches the planet in the
  // next section); phones keep the band under the box. The static threads stay on their own small canvas.
  // (desktop strands are kept in sky px, top = 0; the light canvas itself is only as tall as it needs to be: the
  // band under the box at rest, like before, and the whole sky plus the way down to the planet while the drop runs.
  // A canvas costs its full area every frame, so it never stays big for nothing.)
  const top = gathers ? 0 : Math.floor(g.ay)
  const baseTop = Math.floor(g.ay)
  const W = Math.ceil(g.w), H = gathers ? Math.ceil(pageH + 0.4 * g.h + 0.5 * (g.gap || 0)) : Math.max(1, Math.ceil(pageH - top))
  const restTop = Math.floor(g.ay) - 4, restH = Math.ceil(pageH + 0.12 * g.h) - restTop
  const k = g.size
  const kk = Math.max(0.85, k)
  const make = (cls, y, h) => {
    const c = document.createElement('canvas')
    c.className = `hm-strands ${cls}`
    c.width = Math.round(W * dpr)
    c.height = Math.round(h * dpr)
    c.style.top = `${y}px`
    c.style.width = `${W}px`
    c.style.height = `${h}px`
    host.appendChild(c)
    const cx = c.getContext('2d')
    cx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return [c, cx]
  }
  const [baseEl, base] = make('is-base', baseTop, Math.max(1, Math.ceil(pageH - baseTop)))
  const [lightEl, ctx] = make('is-light', gathers ? restTop : top, gathers ? restH : H)
  let cTop = gathers ? restTop : top, cH = gathers ? restH : H
  if (gathers) ctx.setTransform(dpr, 0, 0, dpr, 0, -restTop * dpr)
  const fit = (tall) => { // desktop only: switch the light canvas between the band and the full column
    const nt = tall ? 0 : restTop, nh = tall ? H : restH
    if (nt === cTop && nh === cH) return
    cTop = nt; cH = nh
    lightEl.height = Math.round(nh * dpr) // (resizing clears it and resets its state)
    lightEl.style.top = `${nt}px`
    lightEl.style.height = `${nh}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, -nt * dpr)
  }

  // resample each thread bottom → box at even steps, in canvas px; keep only threads that reach the screen
  // (on desktop all of them: the ones that start off screen still join the column)
  const strands = []
  const list = strandList()
  list.forEach((s, j) => {
    const at = mappedPath(threadCurve(s.xt, s.xb), map)
    const n = Math.max(2, Math.ceil(at.total / STEP) + 1)
    const xs = new Float32Array(n), ys = new Float32Array(n)
    let onScreen = false
    for (let i = 0; i < n; i++) {
      const [x, y] = at(Math.min(at.total, i * STEP))
      xs[i] = x
      ys[i] = y - top
      if (x > -20 && x < W + 20 && ys[i] > 0 && ys[i] < H) onScreen = true
    }
    if (!onScreen && !gathers) return
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
    for (let i = 0; i < n; i++) { x0 = Math.min(x0, xs[i]); x1 = Math.max(x1, xs[i]); y0 = Math.min(y0, ys[i]); y1 = Math.max(y1, ys[i]) }
    const right = s.xb > 720
    // its place in the column: left to right as in the fan, packed tighter toward the middle
    const u = (2 * j) / (list.length - 1) - 1
    strands.push({
      xs, ys, n, x0, x1, y0, y1, total: at.total, main: s.main, rgb: s.c,
      fx: Float32Array.from(xs), fy: Float32Array.from(ys), fanTotal: at.total, step: STEP,
      fb: [x0, x1, y0, y1], e: 0, grad: null,
      off: Math.sign(u) * Math.pow(Math.abs(u), 1.3) * 23 * kk, lag: LAGMAX * Math.pow(Math.abs(u), 1.2),
      col: `rgb(${s.c})`,
      core: right ? 'rgb(232,222,255)' : 'rgb(214,240,255)',
      reach: Math.min(1, Math.abs(s.xb - 720) / 1400), // the swell reaches the outer threads last
      t: 0, dur: 0, period: 0, amp: 0, len: 0,
    })
  })

  // the threads: a hair of light each, brightest just under the box, gone at the bottom edge
  base.setTransform(dpr, 0, 0, dpr, 0, (top - baseTop) * dpr) // the strands are in light-canvas px
  for (const s of strands) {
    const gr = base.createLinearGradient(0, s.ys[0], 0, s.ys[s.n - 1])
    const a = s.main ? 1 : 0.6
    gr.addColorStop(0, `rgba(${s.rgb},0)`)
    gr.addColorStop(0.35, `rgba(${s.rgb},${(0.07 * a).toFixed(3)})`)
    gr.addColorStop(0.85, `rgba(${s.rgb},${(0.16 * a).toFixed(3)})`)
    gr.addColorStop(1, `rgba(${s.rgb},0)`)
    base.strokeStyle = gr
    base.lineWidth = s.main ? 1 : 0.75
    base.beginPath()
    base.moveTo(s.xs[0], s.ys[0])
    for (let i = 1; i < s.n; i++) base.lineTo(s.xs[i], s.ys[i])
    base.stroke()
  }

  /* Detail pass (Rishabh, Nov 23: "more detailed, not generic", light-trail references):
     - the tail shifts colour from the thread's tint at the back to near-white at the head (chromatic trail)
     - lights are wider near the viewer (bottom) and thin to a hair at the box (perspective taper)
     - every head carries a soft bloom sprite; a few runs are "darts": short, quick, brighter, with a small
       horizontal lens flare, so the field has two speeds instead of one even march
     - bright heads shed a few sparks that drift off the line and fade
     - where a light drains under the box it leaves a short flicker on the intake line */
  const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f)).join(',')
  for (const s of strands) {
    const a = s.rgb.split(',').map(Number), b = s.core.match(/\d+/g).map(Number)
    s.cols = Array.from({ length: CHUNKS }, (_, c) => `rgb(${mix(a, b, (1 - c / CHUNKS) ** 1.6)})`)
    s.side = s.xb > 720 ? 1 : 0
  }
  const sprite = (rgb, sx = 1) => { // soft bloom, pre-rendered once
    const c = document.createElement('canvas')
    c.width = 64 * sx; c.height = 64
    const x = c.getContext('2d')
    x.setTransform(sx, 0, 0, 1, 0, 0)
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(0.12, `rgba(${rgb},0.85)`)
    gr.addColorStop(0.4, `rgba(${rgb},0.22)`)
    gr.addColorStop(1, `rgba(${rgb},0)`)
    x.fillStyle = gr
    x.fillRect(0, 0, 64, 64)
    return c
  }
  const blooms = [sprite('120,215,255'), sprite('190,160,255')]
  const flares = [sprite('140,220,255', 5), sprite('200,170,255', 5)]

  // sparks + intake flickers: fixed pools, nothing allocated per frame
  const SP = 180
  const spX = new Float32Array(SP), spY = new Float32Array(SP), spVX = new Float32Array(SP), spVY = new Float32Array(SP)
  const spL = new Float32Array(SP), spM = new Float32Array(SP), spS = new Uint8Array(SP)
  let spI = 0
  const spark = (x, y, dx, dy, side) => {
    const i = spI++ % SP
    const n = rand(-1, 1) * 14 * wk0, f = rand(4, 16) * wk0 // a sideways kick off the line, a little drift along it
    spX[i] = x; spY[i] = y; spVX[i] = -dy * n + dx * f; spVY[i] = dx * n + dy * f
    spM[i] = spL[i] = rand(0.5, 1.1); spS[i] = side
  }
  const IN = 40
  const inX = new Float32Array(IN), inY = new Float32Array(IN), inL = new Float32Array(IN), inA = new Float32Array(IN), inS = new Uint8Array(IN)
  let inI = 0
  const wk0 = Math.max(1, k)

  // each strand's light runs on its own clock, so they never march in step
  // Sid, Nov 23: the light ran up "way too fast". Each run now takes ~5.5-8 s (was 2.6-3.8 s) and starts again
  // sooner, so the field stays as full while every light moves at about half the speed.
  const reroll = (s, first) => {
    s.dart = !first && Math.random() < 0.14
    if (s.dart) { // a quick bright spark run: short tail, about twice the speed
      s.dur = rand(2.6, 3.4) * clamp(s.total / (520 * k), 0.8, 1.25)
      s.amp = rand(0.8, 1)
      s.len = rand(80, 130) * k
    } else {
      s.dur = rand(5.6, 7.6) * clamp(s.total / (520 * k), 0.8, 1.25)
      s.amp = s.main ? rand(0.4, 0.85) : rand(0.2, 0.5)
      s.len = rand(200, 320) * k
    }
    s.period = s.dur + rand(0.2, 1.1)
    s.fed = false // has this run drained into the box yet
    if (first) s.t = Math.random() * s.period
  }
  strands.forEach((s) => reroll(s, true))

  let px = 0, py = 0
  const pointAt = (s, d) => { // writes px/py: the point d px along s (no allocation)
    const f = d / s.step
    const i = Math.min(s.n - 2, Math.max(0, Math.floor(f)))
    const u = clamp(f - i, 0, 1)
    px = s.xs[i] + (s.xs[i + 1] - s.xs[i]) * u
    py = s.ys[i] + (s.ys[i + 1] - s.ys[i]) * u
  }
  const seg = (s, d0, d1) => {
    if (d1 <= d0) return false
    ctx.beginPath()
    pointAt(s, d0)
    ctx.moveTo(px, py)
    const i1 = Math.min(s.n - 1, Math.floor(d1 / s.step))
    for (let i = Math.ceil(d0 / s.step); i <= i1; i++) ctx.lineTo(s.xs[i], s.ys[i])
    pointAt(s, d1)
    ctx.lineTo(px, py)
    return true
  }

  // ---- the gather (desktop, heroDrop.js) ----
  let gNow = 0, relNow = 0, sPrev = NaN, colX = g.ax, colBot = H, viewTop = 0
  const readDrop = (now) => {
    const D = gathers ? drop.geo : null
    if (!D) { sPrev = NaN; if (gNow === 0 && relNow === 0) return false; gNow = 0; relNow = 0; return true }
    // this frame's scroll, even if the page's glide (smoothScroll.js) hasn't run yet this frame: drawn a frame
    // behind the page, the column's foot shivered against the falling ball (Nov 24, "vibrating")
    const s = D.root.__smooth ? D.root.__smooth.at(now) : D.root.scrollTop
    if (s === sPrev) return false
    sPrev = s
    gNow = D.g(s)
    relNow = D.rel(s)
    colX = D.x
    colBot = Math.min(H - 8, D.bot(s) - top) // the planet's centre, where the column ends
    viewTop = D.viewTop(s) - top // the top of the screen, in canvas px
    return true
  }
  const reshape = () => {
    // letting go: the foot of the column lifts off the planet and leaves through the top of the screen, faster as it goes
    const yb = colBot + (viewTop - 80 - colBot) * relNow * relNow
    const yt = -40 - top
    const len = Math.max(1, yb - yt)
    for (const s of strands) {
      const e0 = clamp((gNow - s.lag) / (1 - LAGMAX), 0, 1)
      const e = e0 * e0 * (3 - 2 * e0)
      if (e === 0 && s.e === 0) continue
      s.e = e
      s.grad = null
      if (e === 0) {
        s.xs.set(s.fx); s.ys.set(s.fy); s.step = STEP; s.total = s.fanTotal
        ;[s.x0, s.x1, s.y0, s.y1] = s.fb
        continue
      }
      const n1 = s.n - 1
      let x0 = Infinity, x1 = -Infinity
      for (let i = 0; i < s.n; i++) {
        const cy = yb - (len * i) / n1
        // near its foot the column narrows into the planet
        const tp = 0.18 + 0.82 * smooth(0, 320 * kk, yb - cy)
        const x = s.fx[i] + (colX + s.off * tp - s.fx[i]) * e
        s.xs[i] = x
        s.ys[i] = s.fy[i] + (cy - s.fy[i]) * e
        if (x < x0) x0 = x
        if (x > x1) x1 = x
      }
      s.x0 = x0; s.x1 = x1
      s.y0 = Math.min(s.ys[n1], s.ys[0]); s.y1 = Math.max(s.ys[n1], s.ys[0])
      s.step = STEP + (len / n1 - STEP) * e
      s.total = s.step * n1
    }
  }
  // a thread's hairline, alpha along its length: the fan's profile, turning into the column's as it straightens
  const gradFor = (s) => {
    const gr = ctx.createLinearGradient(0, s.ys[0], 0, s.ys[s.n - 1] + 0.01)
    const a = s.main ? 1 : 0.6
    for (const t of GRAD_AT) gr.addColorStop(t, `rgba(${s.rgb},${(a * (profileAt(PROFILE_FAN, t) + (profileAt(PROFILE_COL, t) - profileAt(PROFILE_FAN, t)) * s.e)).toFixed(3)})`)
    return gr
  }
  // the column's soft core: cyan on its left, violet on its right, fading as it climbs (drawn stretched, made once)
  const core = (() => {
    const c = document.createElement('canvas')
    c.width = 64; c.height = 128
    const x = c.getContext('2d')
    const across = x.createLinearGradient(0, 0, 64, 0)
    across.addColorStop(0, 'rgba(46,200,255,0)')
    across.addColorStop(0.3, 'rgba(90,190,255,0.5)')
    across.addColorStop(0.5, 'rgba(170,190,255,0.9)')
    across.addColorStop(0.7, 'rgba(170,120,255,0.5)')
    across.addColorStop(1, 'rgba(178,45,255,0)')
    x.fillStyle = across
    x.fillRect(0, 0, 64, 128)
    x.globalCompositeOperation = 'destination-in'
    const up = x.createLinearGradient(0, 0, 0, 128) // top of the sprite = top of the column
    up.addColorStop(0, 'rgba(0,0,0,0.12)')
    up.addColorStop(0.45, 'rgba(0,0,0,0.85)')
    up.addColorStop(0.94, 'rgba(0,0,0,1)')
    up.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = up
    x.fillRect(0, 0, 64, 128)
    return c
  })()
  let baseOp = 1, lightOp = 1, restAt = 0
  const setOp = (el, v, was) => {
    if (Math.abs(v - was) < 0.002 && !(v !== was && (v === 0 || v === 1))) return was
    el.style.opacity = v === 1 ? '' : v.toFixed(3)
    return v
  }
  const drain = 40 * k
  const wk = Math.max(1, k)

  /* Sid, Nov 23: make the streams feel alive. The threads near the pointer catch its light: every thread passing
     within R of the cursor brightens there, fading with distance (one radial gradient, all lit runs in one path,
     two strokes). It eases in and out (lensA), so it reads as light gathering, not a spotlight snapping on. */
  const R = 150 * Math.max(0.8, k)
  let lensA = 0, lx = -1e4, ly = -1e4
  const drawLens = () => {
    if (lensA < 0.01) return
    const R2 = R * R
    ctx.beginPath()
    let any = false
    for (const s of strands) {
      if (lx < s.x0 - R || lx > s.x1 + R || ly < s.y0 - R || ly > s.y1 + R) continue // far from this thread
      let open = false
      for (let i = 0; i < s.n; i += 2) {
        const dx = s.xs[i] - lx, dy = s.ys[i] - ly
        if (dx * dx + dy * dy < R2) {
          if (!open) { ctx.moveTo(s.xs[i], s.ys[i]); open = true; any = true } else ctx.lineTo(s.xs[i], s.ys[i])
        } else open = false
      }
    }
    if (!any) return
    const gr = ctx.createRadialGradient(lx, ly, 0, lx, ly, R)
    gr.addColorStop(0, 'rgba(214,232,255,1)')
    gr.addColorStop(0.45, 'rgba(160,190,255,0.45)')
    gr.addColorStop(1, 'rgba(140,160,255,0)')
    ctx.strokeStyle = gr
    ctx.globalAlpha = 0.6 * lensA
    ctx.lineWidth = 1.2 * wk
    ctx.stroke()
  }

  let clock = 0, dtNow = 0
  const ayc = g.ay - top, fanH = Math.max(1, pageH - g.ay)
  const persp = (y) => 0.55 + 0.75 * clamp((y - ayc) / fanH, 0, 1) // 0.55 at the box, 1.3 at the bottom edge
  const draw = () => {
    // (Dec 14) the light canvas is in sky px only while it gathers (its transform carries -cTop); otherwise (phones) it
    // starts at 0. Clearing at cTop there left the band under the box uncleared, and the lights piled up into a white
    // wall on phones
    ctx.clearRect(0, gathers ? cTop : 0, W, cH)
    if (lightOp === 0) return // the column has gone: nothing to draw until the page scrolls back
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'
    if (gNow > 0) {
      // gathering: the threads are drawn here, live (the static ones underneath fade out as these come in)
      const ta = smooth(0, 0.12, gNow)
      ctx.globalAlpha = ta
      for (const s of strands) {
        if (!s.grad) s.grad = gradFor(s)
        ctx.strokeStyle = s.grad
        ctx.lineWidth = s.main ? 1 : 0.75
        ctx.beginPath()
        ctx.moveTo(s.xs[0], s.ys[0])
        for (let i = 1; i < s.n; i++) ctx.lineTo(s.xs[i], s.ys[i])
        ctx.stroke()
      }
      // the column's soft core, once most threads have closed in
      const ca = smooth(0.35, 1, gNow)
      if (ca > 0.01) {
        const yb = colBot + (viewTop - 80 - colBot) * relNow * relNow
        const yt = -40 - top, wg = 112 * kk
        ctx.globalAlpha = 0.22 * ca
        ctx.drawImage(core, colX - wg / 2, yt, wg, Math.max(1, yb - yt))
      }
    }
    const sw = clock % 10 // the swell rolls out every 10 s
    for (const s of strands) {
      if (s.t >= s.dur) continue
      const u = s.t / s.dur
      const head = (0.45 * u + 0.55 * u * u) * (s.total + s.len) // gathers speed as it's drawn in, gently
      const ph = sw - s.reach * 1.6
      const swell = ph > 0 && ph < 1.4 ? 1 + 0.35 * Math.sin((Math.PI * ph) / 1.4) ** 2 : 1
      const amp = Math.min(1, s.amp * swell) * (1 - 0.35 * s.e) // in the column the lights overlap: each one quieter
      for (let c = CHUNKS - 1; c >= 0; c--) { // tail first, so the bright head lands on top
        const d1 = Math.min(s.total, head - (s.len * c) / CHUNKS)
        const d0 = Math.max(0, head - (s.len * (c + 1)) / CHUNKS)
        const mid = (d0 + d1) / 2
        const edge = smooth(0, 30 * k, mid) * (1 - smooth(s.total - drain, s.total, mid)) // grows out of the edge, drains under the box
        const a = amp * (1 - c / CHUNKS) ** 2.2 * edge
        if (a < 0.01) continue
        pointAt(s, mid)
        const pw = persp(py) + (0.85 - persp(py)) * s.e // the column is one depth: no perspective taper
        if (!seg(s, d0, d1)) continue
        ctx.globalAlpha = a * (c < 1 ? 0.95 : 0.72)
        ctx.strokeStyle = s.cols[c]
        ctx.lineWidth = (c < 1 ? 1.4 : 1.1 - 0.04 * c) * wk * pw
        ctx.stroke()
      }
      const h1 = Math.min(s.total, head)
      const he = smooth(0, 30 * k, h1) * (1 - smooth(s.total - drain, s.total, h1))
      if (he > 0.02) {
        // a soft sheath behind the head
        if (seg(s, Math.max(0, head - s.len * 0.22), h1)) {
          pointAt(s, h1)
          ctx.globalAlpha = amp * 0.12 * he
          ctx.strokeStyle = s.cols[CHUNKS - 1]
          ctx.lineWidth = 5 * wk * (persp(py) + (0.85 - persp(py)) * s.e)
          ctx.stroke()
        }
        // the head itself: bloom sprite (and a lens flare on darts), sized by depth
        pointAt(s, h1)
        const hx = px, hy = py, pw = persp(hy) + (0.85 - persp(hy)) * s.e
        const r = (s.dart ? 13 : s.main ? 9 : 6) * wk * pw
        ctx.globalAlpha = amp * he * (s.dart ? 0.7 : 0.45)
        ctx.drawImage(blooms[s.side], hx - r, hy - r, r * 2, r * 2)
        if (s.dart) {
          ctx.globalAlpha = amp * he * 0.32
          ctx.drawImage(flares[s.side], hx - r * 2.6, hy - r * 0.32, r * 5.2, r * 0.64)
        }
        // bright heads shed sparks (about 6 a second on a dart, 2 on a bright beam)
        const rate = s.dart ? 6 : s.main && s.amp > 0.65 ? 1.6 : 0
        if (rate && Math.random() < rate * dtNow) {
          pointAt(s, Math.max(0, h1 - 6))
          const dx = hx - px, dy = hy - py, l = Math.hypot(dx, dy) || 1
          spark(hx, hy, dx / l, dy / l, s.side)
        }
      }
      // the moment a run drains under the box, the intake line flickers there
      if (!s.fed && head >= s.total - drain * 0.5) {
        s.fed = true
        if (s.amp > 0.55 && gNow === 0) { // (once the box sets off there is nothing at the intake to flicker on)
          const i = inI++ % IN
          inX[i] = s.xs[s.n - 1]; inY[i] = s.ys[s.n - 1]; inL[i] = 0.55; inA[i] = s.amp; inS[i] = s.side
        }
      }
    }
    // sparks: tiny points drifting off their line, fading out
    for (let i = 0; i < SP; i++) {
      if (spL[i] <= 0) continue
      const f = spL[i] / spM[i]
      ctx.globalAlpha = 0.85 * f * f
      ctx.fillStyle = spS[i] ? 'rgb(225,210,255)' : 'rgb(205,238,255)'
      const z = (0.9 + 0.6 * f) * wk
      ctx.fillRect(spX[i] - z / 2, spY[i] - z / 2, z, z)
    }
    // intake flickers: a short flat bloom on the line where the light went in
    for (let i = 0; i < IN; i++) {
      if (inL[i] <= 0) continue
      const f = inL[i] / 0.55
      const e = f > 0.8 ? (1 - f) / 0.2 : f / 0.8 // quick in, slow out
      ctx.globalAlpha = 0.5 * inA[i] * e * (1 - smooth(0, 0.04, gNow))
      const r = 10 * wk
      ctx.drawImage(flares[inS[i]], inX[i] - r * 2.4, inY[i] - r * 0.4, r * 4.8, r * 0.8)
    }
    drawLens()
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
  const stepParticles = (dt) => {
    for (let i = 0; i < SP; i++) {
      if (spL[i] <= 0) continue
      spL[i] -= dt
      spX[i] += spVX[i] * dt; spY[i] += spVY[i] * dt
      spVX[i] *= 1 - 1.6 * dt; spVY[i] *= 1 - 1.6 * dt
    }
    for (let i = 0; i < IN; i++) if (inL[i] > 0) inL[i] -= dt
  }

  let raf = 0, last = 0, stopped = false, paused = false
  const tick = (now) => {
    raf = 0
    if (stopped || paused || document.hidden) return
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0 // a hitch pauses instead of jumping
    last = now
    clock += dt
    if (pointer) { // the lens follows the pointer with a little lag, and fades with it
      const want = pointer.on && pointer.y > top - R ? 1 : 0
      lensA += (want - lensA) * Math.min(1, dt * 2.2)
      if (want) {
        const f = lensA < 0.02 ? 1 : Math.min(1, dt * 6)
        lx += (pointer.x - lx) * f
        ly += (pointer.y - top - ly) * f
      }
    }
    for (const s of strands) {
      s.t += dt
      if (s.t >= s.period) { s.t -= s.period; reroll(s, false) }
    }
    if (readDrop(now)) { if (gathers && (gNow > 0 || relNow > 0)) fit(true); reshape() }
    // it grows the moment the drop starts and only goes back to the small band once the page has rested at the top
    // for a moment, so scrubbing around the top never reallocates it over and over
    if (gathers && cTop === 0) {
      if (gNow > 0 || relNow > 0) restAt = 0
      else if (!restAt) restAt = now
      else if (now - restAt > 1200) { fit(false); restAt = 0 }
    }
    baseOp = setOp(baseEl, 1 - smooth(0, 0.12, gNow), baseOp)
    lightOp = setOp(lightEl, 1 - smooth(0.3, 1, relNow), lightOp)
    dtNow = dt
    stepParticles(dt)
    draw()
    raf = requestAnimationFrame(tick)
  }
  const onVis = () => {
    if (document.hidden || paused) { cancelAnimationFrame(raf); raf = 0 } else if (!raf && !stopped) { last = 0; raf = requestAnimationFrame(tick) }
  }

  draw() // the first frame is already full of light
  if (!frozen) {
    raf = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', onVis)
  }
  return {
    // off screen: the canvas keeps its last frame and the loop stops; back on screen it carries on from there
    pause: (v) => {
      if (frozen || stopped || paused === !!v) return
      paused = !!v
      onVis()
    },
    stop: () => {
      stopped = true
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      baseEl.remove()
      lightEl.remove()
    },
  }
}
