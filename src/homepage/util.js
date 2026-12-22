import { useEffect, useState } from 'react'

export const cx = (...a) => a.filter(Boolean).join(' ')
export const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const SITE = 'https://askplanetarium.com'

// The page's scroller. Every scroll reader asks it for this frame's position, so nothing draws a frame behind the page.
export const scrollerOf = (el) => el?.closest('.hp-root') || document.scrollingElement
export const scrollY = (sc, now) => (sc.__smooth?.at ? sc.__smooth.at(now) : sc.scrollTop)
export const topOf = (el, sc) => el.getBoundingClientRect().top - (sc === document.scrollingElement ? 0 : sc.getBoundingClientRect().top) + sc.scrollTop

// true once the element has come well into view (20% up the screen), and it stays true: entrances play once
export function useSeen(ref, margin = '0px 0px -20% 0px') {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, seen, margin])
  return seen
}

// calls back as the element comes within a quarter screen of view or leaves it, so loops stop off screen. The page's
// scroller has to be named: without it the browser clips to the scroller first, and a margin past its edges does nothing
export function watch(el, cb, margin = '25% 0px 25% 0px') {
  if (!el || !('IntersectionObserver' in window)) { cb(true); return () => {} }
  const io = new IntersectionObserver((es) => cb(es[es.length - 1].isIntersecting), { root: el.closest('.hp-root'), rootMargin: margin })
  io.observe(el)
  return () => io.disconnect()
}

// marks a section `data-off` while it is out of view; homepage.css pauses its CSS loops on that
export function usePauseOff(ref) {
  useEffect(() => watch(ref.current, (on) => { if (!ref.current) return; if (on) delete ref.current.dataset.off; else ref.current.dataset.off = '' }), [ref])
}

// a figure running up to its value once it is seen; the markup keeps the real value, so no motion = the real number
export function countUp(el, end, { dec = 0, ms = 900, delay = 0, pre = '', post = '' } = {}) {
  if (!el || still()) return () => {}
  const final = el.textContent
  const fmt = (v) => pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + post
  const t0 = performance.now() + delay
  let raf = 0
  el.textContent = fmt(0)
  const tick = (now) => {
    const t = clamp((now - t0) / ms)
    if (t >= 1) { el.textContent = final; return }
    el.textContent = fmt(end * (1 - (1 - t) ** 3))
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => { cancelAnimationFrame(raf); el.textContent = final }
}

export function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
