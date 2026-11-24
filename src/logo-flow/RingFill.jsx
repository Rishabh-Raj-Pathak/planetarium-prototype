import { useLayoutEffect, useRef } from 'react'
import { EASE, bezier, reduced } from './motion.js'

/* A ring that fills clockwise from 12 o'clock, drawn with two rotating half rings inside two clipped
   halves, so a fill is a rotation (compositor only) and never a repaint. Flat ends, like the Figma arcs.
   Fills run 560ms ease-out and never go backwards (dev handoff: "Rings fill as answers land"). */
export default function RingFill({ size, stroke = 2, progress, color, track, duration = 560, className = '', style }) {
  const right = useRef(null)
  const left = useRef(null)
  const shown = useRef(null)

  useLayoutEffect(() => {
    const p = Math.max(0, Math.min(1, progress))
    const from = shown.current
    shown.current = p
    const set = (q) => {
      right.current.style.transform = `rotate(${Math.min(q, 0.5) * 360}deg)`
      left.current.style.transform = `rotate(${Math.max(q - 0.5, 0) * 360}deg)`
    }
    if (from === null || from === p || reduced() || duration <= 0) {
      right.current.__a?.cancel(); left.current.__a?.cancel()
      set(p)
      return
    }
    // sample the eased fill once and split it between the halves so the seam never jumps
    const e = bezier(EASE.out)
    const n = Math.max(8, Math.round(duration / 16))
    const q = Array.from({ length: n + 1 }, (_, i) => from + (p - from) * e(i / n))
    const r = q.map((v) => ({ transform: `rotate(${Math.min(v, 0.5) * 360}deg)` }))
    const l = q.map((v) => ({ transform: `rotate(${Math.max(v - 0.5, 0) * 360}deg)` }))
    for (const [el, frames] of [[right.current, r], [left.current, l]]) {
      el.__a?.cancel()
      const a = el.animate(frames, { duration, easing: 'linear', fill: 'forwards' })
      el.__a = a
      a.finished.then(() => { if (el.__a === a) { el.style.transform = frames[n].transform; a.cancel(); el.__a = null } }, () => {})
    }
    set(p)
  }, [progress, duration])

  const ring = { width: size, height: size, borderRadius: '50%', border: `${stroke}px solid ${color}`, boxSizing: 'border-box' }
  return (
    <div className={`lf-ring ${className}`} style={{ width: size, height: size, ...style }} aria-hidden>
      {track && <div className="absolute inset-0" style={{ ...ring, borderColor: track }} />}
      {/* right half: a left half ring turns into it */}
      <div className="absolute top-0 h-full overflow-hidden" style={{ left: size / 2, width: size / 2 }}>
        <div ref={right} className="absolute top-0" style={{ ...ring, left: -size / 2, clipPath: 'inset(0 50% 0 0)' }} />
      </div>
      {/* left half: a right half ring turns into it once the first half is full */}
      <div className="absolute top-0 left-0 h-full overflow-hidden" style={{ width: size / 2 }}>
        <div ref={left} className="absolute top-0 left-0" style={{ ...ring, clipPath: 'inset(0 0 0 50%)' }} />
      </div>
    </div>
  )
}
