/* The prompt box's edge light.
   Nov 24 (Rishabh, giga.ai ref): the light lives INSIDE the box, not outside it. It is always there, very quiet,
   and lifts while you type. Built like giga's input: a soft glow that only reaches ~30px in from the edge
   (the box clips it at its own radius), plus a 1px rim on the border line where the glass catches it.
   Figma: `edge light` in the prompt box of 229:2 (inner glow = blurred angular stroke, rim = 1px angular stroke).

   Three lights in the brand's cool hues (cyan, indigo, violet) ride the border at different speeds and
   directions, so they drift apart, overlap, and the colour keeps changing slowly. They start at the bottom
   centre, where the streams enter the box.

   Each light is a chain of soft round beads on one exact path (sides as end points, 16 samples per corner arc,
   keyframe offset = distance / perimeter), so it pours around the corners at a constant speed. Compositor only:
   one Web Animation of transforms per bead (animation.md §5.3, §10). The rim layer reuses the same keyframes
   under a 1px ring mask. */

// [colour, length, thickness, peak alpha, seconds per lap, direction, where it starts (share of the lap)]
const LIGHTS = [
  ['46,200,255', 280, 40, 0.42, 22, 1, 0],
  ['124,131,255', 220, 36, 0.32, 29, -1, 0],
  ['178,45,255', 320, 44, 0.26, 37, 1, 0.5],
]
const ARC_STEPS = 16
// px between beads; well under a bead's half-length (65-80px) so the chain reads as one streak. Dec 3: was 14 (about
// 90 beads, each its own layer: a third of the page's layers, re-committed every frame of the drop); at 26 the beads
// still overlap 5 deep and the streak looks the same, with half the layers
const BEAD_GAP = 26

// the border line as [x, y, distance] points, clockwise from the bottom centre: sides as end points, arcs sampled
function outline(w, h, r) {
  const pts = []
  let d = 0, px = null, py = null
  const add = (x, y) => { if (px !== null) d += Math.hypot(x - px, y - py); pts.push([x, y, d]); px = x; py = y }
  const arc = (cx, cy, a0) => { for (let i = 1; i <= ARC_STEPS; i++) { const a = ((a0 + (90 * i) / ARC_STEPS) * Math.PI) / 180; add(cx + r * Math.cos(a), cy + r * Math.sin(a)) } }
  add(w / 2, h)
  add(r, h); arc(r, h - r, 90)
  add(0, r); arc(r, r, 180)
  add(w - r, 0); arc(w - r, r, 270)
  add(w, h - r); arc(w - r, h - r, 0)
  add(w / 2, h)
  return { pts, total: d }
}

// host = .hm-aura (inner glow, clipped by the box radius), rim = .hm-aura-rim (1px ring on the border)
export function startAura(host, rim, { still = false } = {}) {
  const box = host.parentElement
  const w = box.offsetWidth, h = box.offsetHeight
  const radius = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 20
  // the border line runs half a pixel inside the border box; both hosts sit on the border box (inset -1px)
  const { pts, total } = outline(w - 1, h - 1, Math.max(0, radius - 0.5))
  // Nov 24 (Rishabh: the light read as the tops of round blobs). Cause: round beads centred on the border, cut in
  // half by the box, so a row of half-discs showed. Now each bead is a long flat ellipse turned along the border
  // (rotate = the edge's direction at that point), so what shows inside the box is a thin band hugging the edge.
  // An ellipse turned 180 degrees is the same shape, so both directions share one set of angles (unwrapped, so
  // the rotation never spins the long way round between two samples).
  const ang = []
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[Math.min(i, pts.length - 2)], [x1, y1] = pts[Math.min(i, pts.length - 2) + 1]
    let a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI
    if (i) { const prev = ang[i - 1]; while (a - prev > 90) a -= 180; while (a - prev < -90) a += 180 }
    ang.push(a)
  }
  const tf = (x, y, a) => `translate3d(${(x + 0.5).toFixed(2)}px,${(y + 0.5).toFixed(2)}px,0) rotate(${a.toFixed(2)}deg)`
  const fwd = pts.map(([x, y, d], i) => ({ transform: tf(x, y, ang[i]), offset: d / total }))
  const back = pts.map(([x, y, d], i) => ({ transform: tf(x, y, ang[i]), offset: 1 - d / total })).reverse()
  back[0].offset = 0
  fwd[fwd.length - 1].offset = 1

  const anims = []
  const bead = (parent, c, a, size, frames, dur, t) => {
    const el = document.createElement('i')
    el.className = 'hm-aura-light'
    // long along the edge, thin across it: the half inside the box is a flat band that fades inward
    el.style.width = `${Math.round(size * 2.4)}px`
    el.style.height = `${Math.round(size * 0.8)}px`
    el.style.background = `radial-gradient(closest-side, rgba(${c},${a.toFixed(3)}), rgba(${c},${(a * 0.45).toFixed(3)}) 45%, rgba(${c},0))`
    parent.appendChild(el)
    const an = el.animate(frames, { duration: dur, iterations: Infinity, easing: 'linear' })
    an.currentTime = t
    if (still) an.pause()
    anims.push([an, el])
  }
  for (const [c, len, thick, alpha, lap, dir, start] of LIGHTS) {
    const n = Math.max(3, Math.round(len / BEAD_GAP))
    const size = Math.round(thick * 1.5)
    const dur = lap * 1000
    const frames = dir > 0 ? fwd : back
    for (let b = 0; b < n; b++) {
      const u = b / (n - 1) - 0.5 // -0.5 tail .. 0.5 head
      const fall = Math.exp(-(u * u) / 0.06) // gaussian along the streak
      const a = Math.min(1, alpha * fall * (2.6 / n) * 2.2) // longer beads overlap more, so each is fainter
      const t = ((((start + (u * len) / total) % 1) + 1) % 1) * dur // each bead runs u * len ahead of the centre
      bead(host, c, a, size, frames, dur, t)
      // the rim only needs the bright middle of each streak, and smaller beads: a sharp catch on the 1px line
      if (rim && fall > 0.25) bead(rim, c, Math.min(1, a * 2.4), Math.round(size * 0.5), frames, dur, t)
    }
  }
  requestAnimationFrame(() => { host.classList.add('is-on'); rim?.classList.add('is-on') }) // one frame unlit, then fade in
  let gone = false, off = false
  return {
    // off screen: the lights hold where they are (90 animations ticking for nobody cost a style pass every frame)
    pause: (v) => {
      if (still || gone || off === !!v) return
      off = !!v
      anims.forEach(([an]) => (off ? an.pause() : an.play()))
    },
    stop: () => {
      if (gone) return
      gone = true
      host.classList.remove('is-on'); rim?.classList.remove('is-on')
      setTimeout(() => anims.forEach(([an, el]) => { an.cancel(); el.remove() }), 360)
    },
  }
}
