import { useEffect, useRef } from 'react'
import { startStarSky } from './homeStars.js'

/* A fixed-size Figma frame's sky, live (Rishabh, Dec 11: the stars run on through the whole landing page and answer
   the pointer everywhere, not only in the hero). The frame's own stars (Figma positions and alphas) go onto the
   landing page's star engine (homeStars.js): they drift, twinkle, and lean away and light up near the pointer, exactly
   like the hero's and the orbit's.

   The canvas covers only what the screen shows of the frame, plus `travel` px on the right for a sky that moves left
   (Why teams test moves its sky 40px per reason). The frame's stars repeat a frame to each side, so a screen wider
   than the frame sees the sky run on. Rebuilt when the screen changes size, resting while it is off screen.

   host: `className` is placed as the frame's first child (position: absolute in the frame's own px). `view` is the
   selector of the box that clips it on screen; `area` the section that hears the pointer. */
const tint = (x, w) => (x < w / 2 ? '214,240,255' : '230,224,255')
const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// dpr / halfRate (optional): a lighter sky where the frame is drawn small (Why teams test on phones covers its whole frame)
export default function FrameSky({ stars, frameW, frameH, view, area, travel = 0, className, dpr, halfRate = false }) {
  const hostRef = useRef(null)
  useEffect(() => {
    const host = hostRef.current
    const box = host?.closest(view), frame = host?.parentElement, zone = host?.closest(area) || box
    if (!host || !box || !frame) return
    const pointer = { x: 0, y: 0, vy: 0, on: false }
    let sky = null, key = '', timer = 0, shown = false, w = 0, h = 0
    const build = () => {
      const fr = frame.getBoundingClientRect(), vr = box.getBoundingClientRect()
      const s = fr.width / frameW
      if (!s || !vr.width || !vr.height) return
      // what the screen shows of the frame, in frame px
      const left = Math.floor((vr.left - fr.left) / s) - 8
      const right = Math.ceil((vr.right - fr.left) / s) + 8 + travel
      const top = Math.max(0, Math.floor((vr.top - fr.top) / s) - 8)
      const bottom = Math.min(frameH, Math.ceil((vr.bottom - fr.top) / s) + 8)
      if (bottom <= top) return
      const next = `${left},${right},${top},${bottom}`
      if (next === key) return
      key = next
      w = right - left
      h = bottom - top
      // the frame's stars, a frame either side as far as the screen reaches; 40px spare for the lean
      const list = []
      for (let o = Math.floor((left - 40) / frameW) * frameW; o < right + 40; o += frameW) {
        for (const [x, y, a] of stars) {
          const X = x + o - left, Y = y - top
          if (X < -40 || X > w + 40 || Y < -40 || Y > h + 40) continue
          list.push({ x: X, y: Y, o: a, kind: a >= 0.5 ? 1 : 0, far: a <= 0.12, rgb: tint(x, frameW) })
        }
      }
      Object.assign(host.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` })
      sky?.stop()
      sky = startStarSky(host, { stars: list, w, h, pointer, still: still(), dpr, halfRate })
      sky.pause(!shown)
    }
    const soon = () => { clearTimeout(timer); timer = setTimeout(build, sky ? 200 : 0) }
    const ro = new ResizeObserver(soon)
    ro.observe(box)
    const io = new IntersectionObserver((es) => { shown = es[es.length - 1].isIntersecting; sky?.pause(!shown) })
    io.observe(box)
    // in canvas px for the touch (the sky's own box, with its travel and the frame's scale), screen px for the lean
    const move = (e) => {
      if (!w) return
      const hr = host.getBoundingClientRect(), k = hr.width / w || 1
      pointer.x = (e.clientX - hr.left) / k
      pointer.y = (e.clientY - hr.top) / k
      // the engine leans by vy over min(h, screen height): handing it the pointer's share of the screen makes the
      // lean follow the screen (the hero's does), whatever part of the frame is showing
      const V = window.innerHeight || 1
      pointer.vy = ((e.clientY - Math.max(0, box.getBoundingClientRect().top)) / V) * Math.min(h, V)
      pointer.on = e.pointerType !== 'touch'
    }
    const leave = () => { pointer.on = false }
    zone.addEventListener('pointermove', move, { passive: true })
    zone.addEventListener('pointerleave', leave)
    build()
    return () => {
      clearTimeout(timer); ro.disconnect(); io.disconnect()
      zone.removeEventListener('pointermove', move)
      zone.removeEventListener('pointerleave', leave)
      sky?.stop()
    }
  }, [stars, frameW, frameH, view, area, travel, dpr, halfRate])
  return <div ref={hostRef} className={className} aria-hidden />
}
