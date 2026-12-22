// One-shot beats for the product glimpses in "Show it anything", taken from the homepage dial (CanTestWindows.jsx): each
// glimpse plays once when its tab opens, holds the finished picture, and re-arms once the tab has faded.
import { useLayoutEffect, useRef } from 'react'
import { bezier } from '../../components/tripEase.js'

export const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)', TRAVEL = 'cubic-bezier(0.45, 0, 0.25, 1)'
const easeOut = bezier(0.22, 1, 0.36, 1)

export function useBeats(play, run) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!play || !root) return
    const anims = [], timers = [], undos = []
    const gen = (root.__beats = (root.__beats || 0) + 1) // a quick return to the tab must not be undone by the last visit
    let live = true
    const beat = {
      to: (el, frames, opts) => { if (!el) return null; const a = el.animate(frames, { fill: 'both', easing: OUT, ...opts }); anims.push(a); return a },
      later: (fn, ms) => timers.push(setTimeout(() => live && fn(), ms)),
      undo: (fn) => undos.push(fn),
      frame: (fn) => { const tick = (now) => { if (live && fn(now) !== false) requestAnimationFrame(tick) }; requestAnimationFrame(tick) },
    }
    run(root, beat)
    return () => {
      live = false
      timers.forEach(clearTimeout)
      setTimeout(() => { anims.forEach((a) => a.cancel()); if (root.__beats === gen) undos.forEach((f) => f()) }, 240)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play])
  return ref
}

// a figure climbs to its real value; its box holds the final width, so nothing beside it moves
export function climb(beat, el, from, delay, dur) {
  if (!el) return
  el.dataset.to ||= el.textContent
  el.dataset.w ||= String(el.offsetWidth)
  const to = Number(el.dataset.to)
  el.style.minWidth = `${el.dataset.w}px`
  el.textContent = String(from)
  let t0 = 0
  beat.later(() => beat.frame((now) => {
    t0 ||= now
    const k = Math.min(1, Math.max(0, now - t0) / dur)
    el.textContent = String(Math.round(from + (to - from) * easeOut(k)))
    return k < 1
  }), delay)
  beat.undo(() => { el.textContent = String(to); el.style.minWidth = '' })
}

// something that arrives: up a little and in
export const rise = (beat, el, delay, y = 12, duration = 400) => beat.to(el, [{ opacity: 0, transform: `translate3d(0, ${y}px, 0)` }, { opacity: 1, transform: 'none' }], { duration, delay })
