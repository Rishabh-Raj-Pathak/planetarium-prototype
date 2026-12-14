// "What you can test" (CanTest.jsx): the planet dial and the scroll that turns it. Values are the Figma website
// file's (state 1 is 1031:696, states 2-5 in 1033:2159); positions are frame px (1440 x 1160).
//
// The scroll story (notes 1038:702-720): the section pins and the planet turns with the wheel, 8 degrees a tab, so
// all five take about three screens. No speed caps or time gates: t follows the page (smoothScroll.js does the
// smoothing). Each tab holds for a stretch of scroll, then the planet turns on an S-curve (--ease-settle) to the next.
import { bezier, clamp } from './tripEase.js'

export const PIN = 320 // vh of scroll the screen is held for
const HOLD0 = 32, SEG = 64 // the first tab's hold, then one turn per 64vh
const settle = bezier(0.45, 0, 0.55, 1) // --ease-settle

// t: 0 (Website testing) to 4 (Pricing), from P = vh of the section's top above the screen's top
export function tAt(P) {
  if (P <= HOLD0) return 0
  const x = (P - HOLD0) / SEG
  if (x >= 4) return 4
  const k = Math.floor(x), u = x - k
  return k + settle(clamp((u - 0.12) / 0.76))
}
// where tab k rests (vh), for a click on its name
export const placeOf = (k) => (k === 0 ? 14 : k === 4 ? 304 : HOLD0 + SEG * k)

// ---- the dial's geometry
export const C = [-180, 700] // the planet's centre; radius 480
const R = 480
export const STEP = 8 // degrees between names
// phones (CanTest.jsx): the dial is turned on its side, the planet on top and the names along its lower rim; they
// sit 20 degrees apart there so each name has room, while the planet's surface still turns 8 degrees a tab
export const MSTEP = 20
const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u) }

// meridians (1031:747 "planet: meridians"): ellipses rx = R sin(longitude), ry = R, 15 degrees apart. They move 8
// degrees a tab; six lines, one always fading in at 5-20 degrees and out at 85-95, so none pops.
export function meridian(j, t) {
  const lon = 5 + (((STEP * t + 15 * j) % 90) + 90) % 90
  const a = lon < 20 ? smooth((lon - 5) / 15) : lon > 85 ? smooth((95 - lon) / 10) : 1
  return { rx: R * Math.sin((lon * Math.PI) / 180), a }
}

// specks (state 1's eight, "planet: specks"): the axis is level, so a speck keeps its x and travels up its latitude
// circle as the planet turns. Each is placed back on the sphere from its Figma position; a second set waits behind
// the lower limb and rises in over the last tabs.
const SPECKS = [[207, 553, 0.2], [227, 765, 0.3], [157, 457, 0.45], [277, 611, 0.6], [157, 469, 0.2], [165, 969, 0.3], [239, 763, 0.2], [229, 869, 0.3]]
export const SPECK_LIST = (() => {
  const out = []
  for (const [x, y, a] of SPECKS) {
    const r = Math.sqrt(R * R - (x - C[0]) ** 2)
    const lat = Math.asin(clamp((C[1] - y) / r, -1, 1)) * (180 / Math.PI)
    out.push({ x, r, lon: lat, a })
    out.push({ x: x - 22, r: Math.sqrt(R * R - (x - 22 - C[0]) ** 2), lon: lat - 135, a: a * 0.8 })
  }
  return out
})()
export function speck(s, t) {
  const l = ((s.lon + STEP * t) * Math.PI) / 180
  const face = Math.cos(l)
  return { x: s.x - 1, y: C[1] - s.r * Math.sin(l) - 1, a: face <= 0 ? 0 : s.a * smooth(face / 0.35) }
}

// the names' ticks (1031:747 "ticks: names"): a 20px stroke on the rim beside each name (r 486-506), white, its
// alpha from a vertical gradient that peaks at the needle (0.6 at y 700, 0.24 200px away, 0 at 400). The one at the
// needle hides: the needle stands there.
export function nameTick(k, t, step = STEP) {
  const th = (step * (k - t) * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th)
  const y = C[1] + 496 * s, d = Math.min(1, Math.abs(y - C[1]) / 400)
  const a = (d < 0.5 ? 0.6 - 0.72 * d : 0.24 - 0.48 * (d - 0.5)) * smooth(Math.abs(step * (k - t)) / step)
  return { x1: C[0] + 486.3 * c, y1: C[1] + 486.3 * s, x2: C[0] + 506.3 * c, y2: C[1] + 506.3 * s, a }
}

// how lined up the active name is with the needle: the trace light lives only while it is
export const align = (t, k) => 1 - smooth((Math.abs(t - k) - 0.06) / 0.22)

// One frame of the dial: names, meridians, specks and ticks, written straight to the elements.
export function drawDial(el, t, step = STEP) {
  el.arms.forEach((a, k) => { if (a) a.style.transform = `rotate(${(step * (k - t)).toFixed(3)}deg)` })
  el.meridians.forEach((m, j) => {
    if (!m) return
    const { rx, a } = meridian(j, t)
    m.setAttribute('rx', rx.toFixed(2))
    m.setAttribute('stroke-opacity', a.toFixed(3))
  })
  el.specks.forEach((d, i) => {
    if (!d) return
    const p = speck(SPECK_LIST[i], t)
    d.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)`
    d.style.opacity = p.a.toFixed(3)
  })
  el.ticks.forEach((l, k) => {
    if (!l) return
    const p = nameTick(k, t, step)
    l.setAttribute('x1', p.x1.toFixed(2)); l.setAttribute('y1', p.y1.toFixed(2))
    l.setAttribute('x2', p.x2.toFixed(2)); l.setAttribute('y2', p.y2.toFixed(2))
    l.setAttribute('stroke-opacity', Math.max(0, p.a).toFixed(3))
  })
}
