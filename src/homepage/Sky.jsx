import { memo, useEffect, useRef } from 'react'
import { startStarSky } from '../components/homeStars.js'
import { seeded, still, watch } from './util.js'

/* What is behind the whole page. Dark: one live star sky (homeStars.js: drift, twinkle, a lean to the pointer) that
   stays with the screen and slides up slowly as the page scrolls (0.12 of it, on the compositor), so every section
   shares the same stars. Light: paper, its grain in one small tile. */
const SLIDE = 0.12

function stars(w, h) {
  const r = seeded(31), n = Math.round(((w * h) / (1440 * 900)) * 74), out = []
  for (let i = 0; i < n; i++) {
    const x = r() * w, q = r(), kind = q < 0.03 ? 2 : q < 0.16 ? 1 : 0
    out.push({ x, y: r() * h, o: kind === 2 ? 0.62 + r() * 0.2 : kind === 1 ? 0.32 + r() * 0.18 : 0.14 + r() * 0.18, kind, far: kind === 0 && r() < 0.5, rgb: x < w / 2 ? '214,240,255' : '230,224,255' })
  }
  return out
}

export default memo(function Sky({ theme, rootRef, geo }) {
  const ref = useRef(null)
  const { w, h: V, desk } = geo
  useEffect(() => {
    const host = ref.current, root = rootRef.current
    if (theme !== 'dark' || !host || !root) return
    const pointer = { x: 0, y: 0, vy: 0, on: false }
    let sky = null, anim = null, key = '', t = 0, on = true, off = null
    const build = () => {
      const M = Math.max(0, root.scrollHeight - V), slide = still() ? 0 : Math.min(1800, Math.round(SLIDE * M)), h = V + slide
      const next = `${w}x${h}`
      if (next === key) return
      key = next
      sky?.stop(); anim?.cancel(); off?.(); off = null
      host.style.height = `${h}px`
      sky = startStarSky(host, { stars: stars(w, h), w, h, pointer, still: still(), halfRate: !desk, dpr: desk ? undefined : 1.5 })
      sky.pause(!on)
      if (!slide) return
      const kf = [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${-slide}px,0)` }]
      let tl = null
      try { if (typeof window.ScrollTimeline === 'function') tl = new window.ScrollTimeline({ source: root, axis: 'block' }) } catch { tl = null }
      if (tl) anim = host.animate(kf, { timeline: tl, fill: 'both', easing: 'linear' })
      else {
        anim = host.animate(kf, { duration: 1000, fill: 'both', easing: 'linear' })
        anim.pause()
        const go = () => { anim.currentTime = Math.min(1, root.scrollTop / M) * 1000 }
        root.addEventListener('scroll', go, { passive: true })
        off = () => root.removeEventListener('scroll', go)
        go()
      }
    }
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, sky ? 240 : 0) })
    ro.observe(root.firstElementChild)
    const move = (e) => { const r = host.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.vy = e.clientY; pointer.on = e.pointerType === 'mouse' }
    const leave = () => { pointer.on = false }
    root.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', leave)
    const un = watch(host, (v) => { on = v; sky?.pause(!v) }, '0px')
    build()
    return () => { clearTimeout(t); ro.disconnect(); un(); off?.(); anim?.cancel(); sky?.stop(); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave) }
  }, [theme, w, V, desk, rootRef])
  return <div className="hp-sky" aria-hidden="true">{theme === 'dark' ? <div ref={ref} className="hp-stars" /> : <div className="hp-paper" />}</div>
})
