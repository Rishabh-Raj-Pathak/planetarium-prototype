import { forwardRef, useEffect, useRef } from 'react'
import './primary-cta.css'

/* The landing page's one primary CTA (Dec 11): the FAQ's "Book a demo" (Figma 1177:886, the header's 473:438 at 40
   tall), with smoke flowing inside it. Every primary action on the page is this button; secondary ones stay text
   links or the quiet dark pills (pricing plan cards).

   The smoke is three baked noise textures (public/home/cta), each drawn once as an image and only ever moved
   (transform): the button's own navy ink curling down from the top and drifting left, two pale mists rising from the
   lit foot and drifting right at their own paces, so the wisps keep changing shape and the line between dark and light
   keeps moving. No live filter, nothing repaints (animation.md §10).
   It pauses off screen and in hidden tabs, and stands still for reduced motion (index.css).

   Hover stirs it: the drift picks up in 180 ms and settles back over 360 ms, like a vehicle (animation.md §6.6). */

const cx = (...c) => c.filter(Boolean).join(' ')
const STIR = 2.2 // drift speed while the pointer is over the button
const UP = 180, DOWN = 360 // ms to pick up / settle

// where in its drift each button's smoke starts, from its label: two buttons on one screen never show the same smoke,
// and a button shows the same smoke on every visit (animation.md §5.6)
const phase = (label) => {
  let h = 2166136261
  for (const ch of String(label)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return ((h >>> 0) % 1000) / 1000
}

// one shared observer for every primary CTA on the page (animation.md §5.7): off screen, the smoke stops
let io
const watch = (el) => {
  if (typeof IntersectionObserver === 'undefined') return () => {}
  io ??= new IntersectionObserver((entries) => {
    for (const e of entries) e.target.toggleAttribute('data-off', !e.isIntersecting)
  }, { rootMargin: '64px' })
  io.observe(el)
  return () => io.unobserve(el)
}

const PrimaryCta = forwardRef(function PrimaryCta({ children, className, size, href, onPointerEnter, onPointerLeave, ...rest }, fwd) {
  const Tag = href ? 'a' : 'button', kind = href ? (href[0] === '/' ? { href } : { href, target: '_blank', rel: 'noreferrer' }) : { type: 'button' } // with an address it is a real link
  const smokeRef = useRef(null)
  const stir = useRef({ rate: 1, raf: 0 }).current

  useEffect(() => {
    const el = smokeRef.current
    const stop = watch(el)
    return () => { stop(); cancelAnimationFrame(stir.raf) }
  }, [stir])

  // ease the drift's playback rate toward a target, quicker to pick up than to settle; runs only while it changes
  const ease = (to) => {
    const anims = smokeRef.current?.getAnimations({ subtree: true }) ?? []
    if (!anims.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    cancelAnimationFrame(stir.raf)
    const from = stir.rate, ms = to > from ? UP : DOWN, t0 = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms)
      const k = 1 - (1 - t) ** 3 // ease-out cubic
      stir.rate = from + (to - from) * k
      for (const a of anims) a.updatePlaybackRate(stir.rate)
      if (t < 1) stir.raf = requestAnimationFrame(tick)
    }
    stir.raf = requestAnimationFrame(tick)
  }

  return (
    <Tag
      {...kind}
      ref={fwd}
      className={cx('pc', size === 'sm' && 'is-sm', className)}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') ease(STIR); onPointerEnter?.(e) }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') ease(1); onPointerLeave?.(e) }}
      {...rest}
    >
      <span ref={smokeRef} className="pc-smoke" style={{ '--pc-p': phase(typeof children === 'string' ? children : className) }} aria-hidden><i className="pc-ink" /><i className="pc-mist" /><i className="pc-veil" /></span>
      <span className="pc-glass" aria-hidden />
      <span className="pc-label">{children}</span>
    </Tag>
  )
})

export default PrimaryCta
