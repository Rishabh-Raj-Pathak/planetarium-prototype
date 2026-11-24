/* Stage geometry, in the 1042×792 content panel of the Figma frames (dev handoff 3827:13952).
   Angles are screen angles in degrees: 0° = right, 90° = front (towards the viewer), 180° = left, 270° = back. */

export const STAGE = { w: 1042, h: 792 }
export const FLOOR = { cx: 521, cy: 480 }
export const RING = {
  seat: { rx: 380, ry: 132 },
  step: { rx: 228, ry: 80 },
  outer: { rx: 470, ry: 164 },
  levelIn: { rx: 346, ry: 120 }, // a level is a band 34px either side of the seat ring
  levelOut: { rx: 414, ry: 144 },
}
export const PLANET = { cx: 521, cy: 364, size: 144, logo: 80 }

const rad = (d) => (d * Math.PI) / 180
const even = (v) => Math.round(v / 2) * 2
export const onEllipse = (a, { rx, ry }, cy = FLOOR.cy, cx = FLOOR.cx) => [cx + rx * Math.cos(rad(a)), cy + ry * Math.sin(rad(a))]
// 0 at the very back of the ring, 1 at the very front
export const depthAt = (a) => (Math.sin(rad(a)) + 1) / 2

/* Seats: one per group, spaced evenly from the front (105° + i × 360°/n). Back seats get smaller and dimmer:
   disc 36→56 by depth (seat frame = disc + 8 for the answer ring, face = disc − 6), opacity .64→1.
   Over 12 groups: 11 seats plus a +N seat. */
export function seatAt(a) {
  const d = depthAt(a)
  const disc = even(36 + 20 * d)
  const [x, y] = onEllipse(a, RING.seat)
  return { angle: a, depth: d, x: Math.round(x), y: Math.round(y), disc, size: disc + 8, face: disc - 6, opacity: 0.64 + 0.36 * d }
}
export function seatLayout(n) {
  const count = Math.min(n, 12)
  return Array.from({ length: count }, (_, i) => seatAt(105 + (i * 360) / count))
}
// deal order: front first, alternating left and right like dealt cards
export function dealOrder(seats) {
  return seats.map((s, i) => i).sort((a, b) => seats[b].depth - seats[a].depth || seats[a].x - seats[b].x)
}

/* Step ring: four steps run left to right across the front, starting and ending behind the logo.
   Progress runs from 250° round the front to −70° (= 290°). Gaps of 6° between steps. */
export const STEPS = [
  { id: 'read', label: 'Read', from: 250, to: 210, anchor: [391.5, 439] },
  { id: 'answer', label: 'Answer', from: 204, to: 30, anchor: [429, 528] },
  { id: 'compare', label: 'Compare', from: 24, to: -24, anchor: [723, 480] },
  { id: 'write', label: 'Write up', from: -30, to: -70, anchor: [651, 439] },
]
export const stepAngle = (step, p) => step.from + (step.to - step.from) * p
export const stepPoint = (a) => onEllipse(a, RING.step)

// an SVG arc along an ellipse from angle a0 to a1 (either direction)
export function arcPath(a0, a1, r, cy = FLOOR.cy) {
  const [x0, y0] = onEllipse(a0, r, cy)
  const [x1, y1] = onEllipse(a1, r, cy)
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  const sweep = a1 > a0 ? 1 : 0
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r.rx} ${r.ry} 0 ${large} ${sweep} ${x1.toFixed(2)} ${y1.toFixed(2)}`
}
// sampled points along an ellipse arc (for clip polygons and keyframes)
export function arcPoints(a0, a1, r, cy = FLOOR.cy, steps = 24) {
  const pts = []
  for (let i = 0; i <= steps; i++) pts.push(onEllipse(a0 + ((a1 - a0) * i) / steps, r, cy))
  return pts
}

/* Levels for a yes / not sure / no question (Figma 3823:13722): raised curved bands on the seat ring.
   Trust it 76px up on the right, Not sure 44 on the left, Don't trust it 12 at the front; the gap is behind the logo.
   Same colours as the report. */
export const LEVELS = {
  yes: { color: '#22D3C5', lift: 76, arc: [-60, 40], order: 2 },
  unsure: { color: '#9E70FF', lift: 44, arc: [140, 240], order: 1 },
  no: { color: '#FF9954', lift: 12, arc: [50, 130], order: 0 }, // front first
}
// seats spaced evenly along a level's arc, 0.38 of a gap kept at each end
export function levelSlots(id, n) {
  const [a0, a1] = LEVELS[id].arc
  if (n === 1) return [(a0 + a1) / 2]
  const gap = (a1 - a0) / (n - 1 + 0.76)
  return Array.from({ length: n }, (_, i) => a0 + gap * 0.38 + gap * i)
}
export function levelSeat(id, a) {
  const [x, y] = onEllipse(a, RING.seat, FLOOR.cy - LEVELS[id].lift)
  return [Math.round(x), Math.round(y)]
}

// the box round a set of points, padded and snapped out to whole pixels
export function bbox(points, pad = 2) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1])
  const x = Math.floor(Math.min(...xs) - pad), y = Math.floor(Math.min(...ys) - pad)
  return { x, y, w: Math.ceil(Math.max(...xs) + pad) - x, h: Math.ceil(Math.max(...ys) + pad) - y }
}

/* The parts of a level band at full height: top surface, edges and the walls that face the viewer.
   Each part carries its own box so it can be its own small layer while it rises. */
export function levelShape(id) {
  const { lift, arc } = LEVELS[id]
  const [a0, a1] = arc
  const top = FLOOR.cy - lift
  const fl = FLOOR.cy
  const pts = (pp) => pp.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
  const outerTop = arcPoints(a0, a1, RING.levelOut, top, 48)
  const innerTop = arcPoints(a1, a0, RING.levelIn, top, 48)
  const shape = {
    lift, box: bbox([...outerTop, ...innerTop], 3),
    topPath: `M${pts(outerTop)}L${pts(innerTop)}Z`, topEdge: `M${pts(outerTop)}`, innerEdge: `M${pts([...innerTop].reverse())}`, walls: [],
  }
  // a wall is an edge extruded down to the floor; its clip keeps it above its own footprint while it rises
  const wall = (kind, edgeTop, edgeFloor) => {
    const d = `M${pts(edgeTop)}L${pts([...edgeFloor].reverse())}Z`
    const box = bbox([...edgeTop, ...edgeFloor], 1)
    const local = edgeFloor.map(([x, y]) => [x - box.x, y - box.y])
    const clip = [[local[0][0], -lift - 4], ...local, [local[local.length - 1][0], -lift - 4]]
    const xs = edgeFloor.map((p) => p[0])
    if (xs[0] > xs[xs.length - 1]) clip.reverse()
    shape.walls.push({ kind, d, box, clip: `polygon(${clip.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` })
  }
  // inner wall: the part of the inner edge on the back half (it faces the viewer)
  for (const [b0, b1] of [[-180, 0], [180, 360]]) {
    const s = Math.max(a0, b0), e = Math.min(a1, b1)
    if (e > s) wall('inner', arcPoints(s, e, RING.levelIn, top, 32), arcPoints(s, e, RING.levelIn, fl, 32))
  }
  // outer wall: the part of the outer edge on the front half
  for (const [b0, b1] of [[0, 180], [360, 540]]) {
    const s = Math.max(a0, b0), e = Math.min(a1, b1)
    if (e > s) wall('outer', arcPoints(s, e, RING.levelOut, top, 32), arcPoints(s, e, RING.levelOut, fl, 32))
  }
  // end walls that turn towards the viewer
  for (const [a, dir] of [[a0, -1], [a1, 1]]) {
    if (dir * Math.cos(rad(a)) <= 0) continue
    const it = onEllipse(a, RING.levelIn, top), ot = onEllipse(a, RING.levelOut, top)
    const ib = onEllipse(a, RING.levelIn, fl), ob = onEllipse(a, RING.levelOut, fl)
    wall('end', [it, ot], [ib, ob])
  }
  return shape
}

/* Brand moons: picks sit on two orbits round the logo. Top 2 on the inner orbit (r120), the rest on the outer (r168).
   Bigger and closer means named more often. Slots copy Figma for 2 inner / 3 outer, spread evenly otherwise. */
export const ORBIT = { inner: 120, outer: 168 }
const SLOTS = { inner: { 1: [-95], 2: [-128, -62] }, outer: { 1: [-95], 2: [-145, -45], 3: [-152, -95, -30] } }
const MOON = [[40, 22], [36, 20], [32, 18], [28, 16], [28, 16]]
export function moonLayout(brands) {
  const top = [...brands].sort((a, b) => b.count - a.count).slice(0, 5)
  const inner = top.slice(0, 2), outer = top.slice(2)
  const slots = (orbit, n) => SLOTS[orbit][n] || Array.from({ length: n }, (_, i) => -155 + (130 * (i + 0.5)) / n)
  const place = (list, orbit, offset) => {
    const s = slots(orbit, list.length)
    // Figma fills the ends first (right, then left) and the top last, so labels never crowd the middle
    const byCentre = s.map((a, i) => i).sort((i, j) => Math.abs(s[j] + 95) - Math.abs(s[i] + 95) || s[j] - s[i])
    return list.map((b, k) => {
      const a = s[byCentre[k]]
      const r = ORBIT[orbit]
      const [size, tile] = MOON[offset + k]
      const x = PLANET.cx + r * Math.cos(rad(a)), y = PLANET.cy + r * Math.sin(rad(a))
      // label above when the moon is near the top, beside it towards the ends
      const side = Math.abs(a + 90) <= 45 ? 'above' : Math.cos(rad(a)) < 0 ? 'left' : 'right'
      return { ...b, orbit, angle: a, r, size, tile, x: Math.round(x), y: Math.round(y), side, rank: offset + k }
    })
  }
  return [...place(inner, 'inner', 0), ...place(outer, 'outer', inner.length)]
}
export const moonAt = (r, a) => [PLANET.cx + r * Math.cos(rad(a)), PLANET.cy + r * Math.sin(rad(a))]
