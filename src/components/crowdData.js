/* "A crowd, never a person" (Crowd.jsx): copy and geometry from Figma frame 674:177 and its states 682:177 (Dec 3).
   Stage coordinates are the 1440 frame's minus 80 on x (a 1280x900 stage; the frame's content spans 160 to 1280). */

export const ASSET = (f) => `/home/crowd/${f}`
// the frame's star field 674:178 is the trip's tile (437's), the same 70 stars
export const STARS = '/home/trip/stars.png'

export const HEADING = 'A crowd, never a person'
export const SUB = 'Every audience is at least 100 real accounts, built from what they did in public, with names swapped for keys first. Drag to narrow one down.'
export const CAPTION = 'Illustration. Each dot is an account, and none is shown as a person.'
export const UNIT = { view: 'accounts in view', floor: 'accounts, the floor' }

// 674:333: what an audience is built from, each in its own colour (aqua, blue, teal: pill tint, then text)
export const BUILT = {
  label: 'Built from its members',
  pills: [
    { t: 'What they posted, names removed', c: '46,200,255', ink: '#77dbff' },
    { t: 'What they engage with', c: '94,171,255', ink: '#96c8ff' },
    { t: 'Who they are, as a mix', c: '34,211,197', ink: '#6ee7d6' },
  ],
}
// 674:346: struck through, never part of any audience
export const NEVER = { label: 'Never inferred, for any audience', pills: ['Ethnicity', 'Religion', 'Health', 'Sexual orientation', 'Politics'] }

/* ---- the slider 675:177 (stage x 320, y 744; 640x72). Its own coordinates from here on. */
export const MAX = 2400
export const FLOOR = 100
export const X0 = 20 // the knob's centre at 2,400
export const XF = 450 // the knob's centre at the floor (100): its right edge 2 px short of the floor line
export const FLOOR_X = 468 // the floor line's centre
// the scale is logarithmic: Figma's 1,000 / 600 / 300 labels sit where log10 puts them (139.5 / 208 / 303)
const SPAN = Math.log(MAX / FLOOR)
export const xOf = (v) => X0 + ((XF - X0) * Math.log(MAX / v)) / SPAN
export const vOf = (x) => MAX / Math.exp(((x - X0) / (XF - X0)) * SPAN)
// the labels 675:178 at their Figma boxes (x, width); `v` is the value each one names
export const SCALE = [
  { t: '2,400', x: 3, w: 34, v: 2400 },
  { t: '1,000', x: 124, w: 31, v: 1000 },
  { t: '600', x: 196, w: 24, v: 600 },
  { t: '300', x: 291, w: 24, v: 300 },
  { t: '100', x: 442, w: 21, v: 100 },
]
export const GONE = '1 person' // right-aligned at the track's end, struck through: below the floor, never reachable

/* ---- the crowd (the particles rectangle 674:320: stage x 120, y 160, 1040x700; the sphere's centre at its 520, 340) */
export const CROWD = { x: 120, y: 160, w: 1040, h: 700, cx: 520, cy: 340 }
export const N = 2400
// the sphere's radius by accounts in view: 190 at 2,400, 148 at 600 (crowd_600), the ring's 96 at the floor
export function radiusOf(n) {
  const l = Math.log10(Math.max(FLOOR, n))
  return l >= Math.log10(600)
    ? 148 + ((l - Math.log10(600)) / (Math.log10(2400) - Math.log10(600))) * 42
    : 96 + ((l - 2) / (Math.log10(600) - 2)) * 52
}
export const R0 = 190
export const RING = 96
