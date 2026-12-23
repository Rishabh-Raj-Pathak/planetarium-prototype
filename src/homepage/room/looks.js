/* What everyone in the audience room looks like: skin, hair, clothes, what is printed on them, earrings and glasses, and
   the colours of the seats. The Figma closing sections (website INTERNAL 2667:1586 light, 2685:2060 dark) were drawn from
   these same numbers, so the page and the design seat the same people.
   Light: everybody in their own colours. Dark: the same people in the planet's blue light, dimmer towards the back.
   A lit group's clothes turn to one of the `hot` colours in scene.js; its skin, hair and patterns stay as they are. */
import { R1, RND, flat, hex, mix, toHex } from './theatre.js'

// each row further back is a little more of the room's own colour
const HAZE = { light: [0, 0.03, 0.09, 0.18, 0.27, 0.36, 0.44], dark: [0, 0.03, 0.08, 0.15, 0.24, 0.34, 0.44] }
const DIM = [0.38, 0.36, 0.34, 0.33, 0.33, 0.34, 0.36]
const SKIN = { light: ['#f7d3bd', '#f0c0a2', '#e8b08d'], mid: ['#d69a72', '#c4845a', '#b0714a'], deep: ['#94593a', '#774530', '#5c3527'] }
const HAIR = {
  light: ['#2a2028', '#4a2f28', '#7b4a30', '#a9552f', '#d29a55', '#e3bd80', '#b9b0ba', '#5f3a2c'],
  mid: ['#1f1a22', '#2e2024', '#4a2d25', '#6a3c28', '#1f1a22'],
  deep: ['#17131a', '#201820', '#2c1d20', '#17131a', '#3a2422'],
}
// who wears which head of hair
const FAMILY = { afro: ['deep', 'deep', 'mid'], locs: ['deep'], braids: ['deep', 'deep', 'mid'], fade: ['deep', 'mid'], turban: ['mid'], hijab: ['mid', 'light'], curls: ['mid', 'light', 'deep'], bald: ['light', 'mid', 'deep'] }
const ANYONE = ['light', 'mid', 'light', 'deep', 'mid']
const CLOTHES = {
  light: ['#7b61ff', '#c9bcff', '#3fd0ee', '#8fe6cb', '#ff9ae0', '#ffc9f2', '#fff7ee', '#3b7bf6', '#ffb48e', '#ffd98c', '#5a3fae', '#2f3576', '#ffffff', '#b3ecff', '#e85fc0', '#3fb99a'],
  dark: ['#5f6f8c', '#e9edf6', '#2b8a94', '#7a6cc0', '#2f3d58', '#a9b7d2', '#3f74c8', '#c3b5ff', '#46536e', '#d9c3e6', '#1f6b78', '#f0a6dc', '#8a93ab', '#4a4f86', '#cfe9f4', '#9a5f9c'],
}
const TIES = { light: ['#ff6fd0', '#7b61ff', '#37cfe8', '#ffcf5c', '#5fdcb4'], dark: ['#c3b5ff', '#5b8dff', '#37cfe8', '#e8f0ff', '#f0a6dc'] }
const GEAR = { light: ['#2b2740', '#ffffff', '#ff8fdc', '#7b61ff'], dark: ['#1a2740', '#e8f0ff', '#3b7bf6', '#8fb4ea'] }
const EARRINGS = { light: ['#f5b942', '#ffffff', '#ff7ad4'], dark: ['#d8e6ff', '#ffffff', '#c3b5ff'] }
const GLASSES = { light: ['#7b61ff', '#2b2233'], dark: ['#5b8dff', '#1a2740'] }

const at = (list, seed) => Math.floor(RND(seed)() * list.length)
const of = (list, seed) => list[at(list, seed)]

// a colour as it looks in blue light
const under = (c, light) => { const a = hex(c), b = hex(light); return toHex(a.map((v, i) => (v * b[i]) / 255)) }
const night = (c, row, light = '#92a8d4', floor = '#070d18', dim = DIM[row], haze = 1) => mix(mix(under(c, light), floor, dim), '#10294a', HAZE.dark[row] * haze)
const TONE = {
  light: { skin: (c, row) => mix(c, '#dcd6fa', HAZE.light[row]) },
  dark: { skin: (c, row) => night(c, row), hair: (c, row) => night(c, row, '#8398c4', '#05080f', 0.44, 0.8), cloth: (c, row) => night(c, row, '#9db4de', '#070d1a', DIM[row] + 0.1) },
}

/* Clothes are given out once for the whole room, in the order it is drawn (back row first), and never the same colour
   twice in a row. The people who only sit at the ends of the rows on wide windows get theirs last, so they never change
   what anybody in the 1440 frame wears. */
export function dress(P, rows) {
  const free = (seed, step, taken) => { let c = at(CLOTHES.light, seed); for (let i = 1; taken.includes(c) && i < 6; i++) c = at(CLOTHES.light, seed + i * step); return c }
  const wear = (p, taken) => { p.cloth = free(p.seed + 4, 31, taken); p.cloth2 = free(p.seed + 9, 17, [p.cloth]); return p.cloth }
  let last = -1
  for (let i = rows - 1; i >= 0; i--) for (const p of P) if (p.row === i && p.own && !p.empty) last = wear(p, [last])
  for (let i = 0; i < rows; i++) {
    const row = P.filter((p) => p.row === i && !p.empty)
    row.forEach((p, j) => { if (!p.own) wear(p, [row[j - 1]?.cloth, row[j + 1]?.cloth]) })
  }
}

export function lookOf(mode, o) {
  const s = o.seed, row = o.row, t = TONE[mode], family = of(FAMILY[o.t] || ANYONE, s + 1), skin = (c) => t.skin(c, row), cloth = (c) => (t.cloth || t.skin)(c, row)
  const ear = RND(s + 8)(), glasses = RND(s + 10)()
  return {
    skin: skin(of(SKIN[family], s + 2)), hair: (t.hair || t.skin)(of(HAIR[family], s + 3), row),
    cloth: cloth(CLOTHES[mode][o.cloth]), cloth2: cloth(CLOTHES[mode][o.cloth2]),
    tie: skin(of(TIES[mode], s + 5)), gear: skin(of(GEAR[mode], s + 6)), pattern: RND(s + 7)(),
    earring: ear < 0.42 && { hoop: ear < 0.12, colour: skin(EARRINGS[mode][ear < 0.2 ? 0 : ear < 0.32 ? 1 : 2]) },
    glasses: glasses < 0.34 && skin(GLASSES[mode][glasses < 0.12 ? 0 : 1]),
  }
}

// ---- what is on the clothes, in the shape's own units

// how wide the clothes are at one height, so a stripe or a check stops at the shoulder line
const spanAt = (P, y) => {
  const X = []
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= y) !== (b[1] <= y)) X.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) }
  X.sort((a, b) => a - b)
  return X.length > 1 ? [X[0], X[X.length - 1]] : null
}
const band = (P, y0, y1, bow = 5) => {
  const a = spanAt(P, y0), b = spanAt(P, y1)
  if (!a || !b) return ''
  return 'M' + R1(a[0]) + ',' + R1(y0) + 'C' + [a[0] * 0.4, y0 + bow, a[1] * 0.4, y0 + bow, a[1], y0].map(R1).join(' ') + 'L' + R1(b[1]) + ',' + R1(y1) + 'C' + [b[1] * 0.4, y1 + bow, b[0] * 0.4, y1 + bow, b[0], y1].map(R1).join(' ') + 'Z'
}
export const dot = (x, y, r) => { const k = r * 0.55; return 'M' + R1(x) + ',' + R1(y - r) + 'C' + [x + k, y - r, x + r, y - k, x + r, y, x + r, y + k, x + k, y + r, x, y + r, x - k, y + r, x - r, y + k, x - r, y, x - r, y - k, x - k, y - r, x, y - r].map(R1).join(' ') + 'Z' }

// [layer, opacity, path]: stripes, a yoke, dots, a check or one band across the chest; about four in ten wear plain
export function patternOf(q, body) {
  if (q >= 0.62) return []
  const P = flat(body)
  if (q < 0.2) { let d = ''; for (let y = 2; y < 168; y += 17) d += band(P, y, y + 7); return [[0.1, 1, d]] }
  if (q < 0.32) return [[0.1, 1, band(P, -20, 34, 9)]]
  if (q < 0.44) {
    let d = ''
    for (let y = 12, j = 0; y < 160; y += 15, j++) { const e = spanAt(P, y); if (e) for (let x = -150 + (j % 2) * 10; x < 150; x += 20) if (x > e[0] + 6 && x < e[1] - 6) d += dot(x, y, 2.6) }
    return [[0.1, 1, d]]
  }
  if (q < 0.56) {
    let across = '', down = ''
    for (let y = 6; y < 168; y += 24) across += band(P, y, y + 9, 4)
    for (let x = -126; x < 130; x += 26) {
      let y = 0
      while (y < 150) { const e = spanAt(P, y); if (e && x > e[0] + 1 && x + 9 < e[1] - 1) break; y += 3 }
      down += `M${x},${y}L${x + 9},${y}L${x + 9},166L${x},166Z`
    }
    return [[0.1, 0.55, across], [0.12, 0.4, down]]
  }
  return [[0.1, 1, band(P, 44, 70, 6)]]
}
export const YOKE = [0.2, 0.32] // the pattern that has a seam under it

// ---- the dark room's light: the same blue on everyone, a touch deeper on the people straight in front of the planet
const FRONT = [['#1f7dff', 22, 0, 1.3, 0.12], ['#3f9dff', 10, 0.03, 1.2, 0.28], ['#9ccbff', 4.4, 0.1, 1, 0.58], ['#eef6ff', 1.9, 0.1, 1, 1]]
const SIDES = [['#1f8cff', 22, 0, 1.3, 0.11], ['#35c4f4', 10, 0.03, 1.2, 0.27], ['#9ce8ff', 4.4, 0.1, 1, 0.58], ['#effbff', 1.9, 0.1, 1, 1]]
export const lightOn = (x, seed) => { const u = x / 1440 + (RND(seed + 77)() - 0.5) * 0.16; return u > 0.36 && u < 0.64 ? FRONT : SIDES }

// ---- the seats: light gives each block between two aisles its own colour, dark keeps them all navy
const LILAC = { f: ['#ddd2ff', '#b9a5f6'], in: ['#e9e1ff', '#cbbbfb'], roll: '#f2ecff', arm: '#f1ecff', seam: '#8d74dc' }
const ICE = { f: ['#c9ecfb', '#93d2f2'], in: ['#dcf4fd', '#aee0f7'], roll: '#ecfaff', arm: '#eaf8ff', seam: '#4f9fce' }
const BLUSH = { f: ['#ffdcf5', '#f3b0e2'], in: ['#ffe9f9', '#f9c6ec'], roll: '#fff1fb', arm: '#fff0fb', seam: '#d274ba' }
const MINT = { f: ['#cff3e6', '#97dcc6'], in: ['#e0f9f0', '#b1e7d6'], roll: '#effcf7', arm: '#edfbf6', seam: '#56ae93' }
const NAVY = { f: ['#152843', '#080f1b'], in: ['#1b3252', '#0b1524'], roll: '#234269', arm: '#111f34', seam: '#4a74aa' }
const BLOCKS = [LILAC, BLUSH, ICE, LILAC, MINT, BLUSH], SINK = [0.34, 0.22, 0.1, 0, 0.06, 0.16, 0.28]
export function seatOf(mode, { row, block }) {
  const dark = mode === 'dark', c = dark ? NAVY : BLOCKS[block], hz = dark ? (v) => mix(mix(v, '#070c16', SINK[row]), '#10294a', HAZE.dark[row] * 0.5) : (v) => mix(v, '#ece8fc', HAZE.light[row] * 0.9)
  return { f: c.f.map(hz), in: c.in.map(hz), roll: hz(c.roll), arm: hz(c.arm), seam: c.seam, lit: dark ? SIDES.map((q) => [q[0], q[1] * 0.72, q[2], q[3], q[4] * 0.8]) : [['#ffffff', 14, 0, 1.4, 0.2], ['#ffffff', 6, 0, 1.3, 0.3], ['#ffffff', 2, 0.05, 1.2, 0.95]] }
}
