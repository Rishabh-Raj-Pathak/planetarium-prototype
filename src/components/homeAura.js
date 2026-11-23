/* The prompt box's focus light (Rishabh, Nov 23: "like the way Siri lights the edges", really subtle).
   The concept: the light the strands carry up into the box doesn't stop at the edge once you're typing. It enters
   at the bottom centre, where the strands meet the box, and runs around the border both ways.
   Three soft lights in the brand's own cool hues (cyan, indigo, violet, no rainbow) ride the border line at
   different speeds and directions, so they drift apart and overlap and the colour keeps changing slowly.
   They sit behind the box: the 1px border catches them and they glow outward. The inside stays dark.
   Compositor only: each light is one Web Animation of pre-sampled transforms along the rounded rect
   (animation.md §5.3, §10), built when the box gains focus and cancelled once it has faded out. */

/* Liquid corners (Rishabh, Nov 23): one long rigid ellipse can't bend, so at a 20px corner it pivoted and stuck out
   straight, and a path sampled every ~12px cut the corner as a chord. Now each light is a chain of soft round beads,
   all on the same exact path, each a little further along: together they read as one streak that pours around the
   corners. The path is exact: straight sides are just their two ends (linear between them IS the side), every
   corner arc gets 16 samples, keyframe offsets are distance / perimeter so the speed never changes. */

// [colour, length, thickness, peak alpha, seconds per lap, direction, where it starts (share of the lap)]
const LIGHTS = [
  ['46,200,255', 300, 40, 0.5, 15, 1, 0],
  ['124,131,255', 260, 36, 0.46, 19, -1, 0],
  ['178,45,255', 360, 48, 0.34, 26, 1, 0.5],
]
const ARC_STEPS = 16
const BEAD_GAP = 12 // px between beads; well under a bead's radius so the chain never looks beaded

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

export function startAura(host, { still = false } = {}) {
  const box = host.parentElement
  const w = box.offsetWidth, h = box.offsetHeight
  const radius = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 20
  // the border line runs half a pixel inside the border box; the host sits on the border box (inset -1px)
  const { pts, total } = outline(w - 1, h - 1, Math.max(0, radius - 0.5))
  const tf = (x, y) => `translate3d(${(x + 0.5).toFixed(2)}px,${(y + 0.5).toFixed(2)}px,0)`
  const fwd = pts.map(([x, y, d]) => ({ transform: tf(x, y), offset: d / total }))
  const back = pts.slice().reverse().map(([x, y, d]) => ({ transform: tf(x, y), offset: 1 - d / total }))
  back[0].offset = 0
  fwd[fwd.length - 1].offset = 1

  const anims = []
  for (const [c, len, thick, alpha, lap, dir, start] of LIGHTS) {
    const n = Math.max(3, Math.round(len / BEAD_GAP))
    const size = Math.round(thick * 1.5)
    const dur = lap * 1000
    for (let b = 0; b < n; b++) {
      const u = b / (n - 1) - 0.5 // -0.5 tail .. 0.5 head
      const a = alpha * Math.exp(-(u * u) / 0.06) * (2.6 / n) * 4 // gaussian along the streak; the chain sums to ~the old peak
      const el = document.createElement('i')
      el.className = 'hm-aura-light'
      el.style.width = el.style.height = `${size}px`
      el.style.background = `radial-gradient(closest-side, rgba(${c},${Math.min(1, a).toFixed(3)}), rgba(${c},${(Math.min(1, a) * 0.3).toFixed(3)}) 50%, rgba(${c},0))`
      host.appendChild(el)
      const an = el.animate(dir > 0 ? fwd : back, { duration: dur, iterations: Infinity, easing: 'linear' })
      // each bead runs u * len ahead of the light's centre
      const lead = (u * len) / total
      an.currentTime = ((((start + lead) % 1) + 1) % 1) * dur
      if (still) an.pause()
      anims.push([an, el])
    }
  }
  requestAnimationFrame(() => host.classList.add('is-on')) // one frame unlit, then fade in
  let gone = false
  return {
    // fade out (its own, quicker move), then let go of everything
    stop: () => {
      if (gone) return
      gone = true
      host.classList.remove('is-on')
      setTimeout(() => anims.forEach(([an, el]) => { an.cancel(); el.remove() }), 360)
    },
  }
}
