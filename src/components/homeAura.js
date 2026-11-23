/* The prompt box's focus light (Rishabh, Nov 23: "like the way Siri lights the edges", really subtle).
   The concept: the light the strands carry up into the box doesn't stop at the edge once you're typing. It enters
   at the bottom centre, where the strands meet the box, and runs around the border both ways.
   Three soft lights in the brand's own cool hues (cyan, indigo, violet, no rainbow) ride the border line at
   different speeds and directions, so they drift apart and overlap and the colour keeps changing slowly.
   They sit behind the box: the 1px border catches them and they glow outward. The inside stays dark.
   Compositor only: each light is one Web Animation of pre-sampled transforms along the rounded rect
   (animation.md §5.3, §10), built when the box gains focus and cancelled once it has faded out. */

// [colour, length, thickness, peak alpha, seconds per lap, direction, where it starts (share of the lap)]
const LIGHTS = [
  ['46,200,255', 300, 40, 0.5, 15, 1, 0],
  ['124,131,255', 260, 36, 0.46, 19, -1, 0],
  ['178,45,255', 360, 48, 0.34, 26, 1, 0.5],
]
const PER_LAP = 160 // samples per lap

// a point d px along the box's border line, clockwise from the bottom centre; returns [x, y, travel angle]
function perimeter(w, h, r) {
  const segs = []
  const line = (x0, y0, x1, y1) => segs.push({ len: Math.hypot(x1 - x0, y1 - y0), at: (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, Math.atan2(y1 - y0, x1 - x0)] })
  const arc = (cx, cy, a0, a1) => segs.push({ len: (Math.abs(a1 - a0) * Math.PI * r) / 180, at: (u) => { const a = ((a0 + (a1 - a0) * u) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a), a + Math.PI / 2] } })
  line(w / 2, h, r, h)
  arc(r, h - r, 90, 180)
  line(0, h - r, 0, r)
  arc(r, r, 180, 270)
  line(r, 0, w - r, 0)
  arc(w - r, r, 270, 360)
  line(w, r, w, h - r)
  arc(w - r, h - r, 0, 90)
  line(w - r, h, w / 2, h)
  const total = segs.reduce((a, s) => a + s.len, 0)
  const at = (d) => {
    d = ((d % total) + total) % total
    for (const s of segs) { if (d <= s.len) return s.at(s.len ? d / s.len : 0); d -= s.len }
    return segs[0].at(0)
  }
  at.total = total
  return at
}

export function startAura(host, { still = false } = {}) {
  const box = host.parentElement
  const w = box.offsetWidth, h = box.offsetHeight
  const radius = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 20
  // the border line runs half a pixel inside the border box; the host sits on the border box (inset -1px)
  const at = perimeter(w - 1, h - 1, Math.max(0, radius - 0.5))
  const anims = []
  for (const [c, len, thick, alpha, lap, dir, start] of LIGHTS) {
    const el = document.createElement('i')
    el.className = 'hm-aura-light'
    el.style.width = `${len}px`
    el.style.height = `${thick}px`
    el.style.background = `radial-gradient(closest-side, rgba(${c},${alpha}), rgba(${c},${(alpha * 0.35).toFixed(3)}) 45%, rgba(${c},0))`
    host.appendChild(el)
    const frames = []
    let prev = null
    for (let i = 0; i <= PER_LAP; i++) {
      const [x, y, a] = at((start + (dir * i) / PER_LAP) * at.total)
      let deg = (a * 180) / Math.PI
      if (prev !== null) { while (deg - prev > 90) deg -= 180; while (deg - prev < -90) deg += 180 } // an ellipse turned 180° looks the same: never spin
      prev = deg
      frames.push({ transform: `translate3d(${(x + 0.5).toFixed(2)}px,${(y + 0.5).toFixed(2)}px,0) rotate(${deg.toFixed(2)}deg)` })
    }
    const an = el.animate(frames, { duration: lap * 1000, iterations: Infinity, easing: 'linear' })
    if (still) an.pause()
    anims.push([an, el])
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
