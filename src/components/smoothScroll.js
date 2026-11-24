/* Calm scrolling for the landing page (Rishabh, Nov 24: "as soon as I'm scrolling it instantly gets transitioned";
   the hero -> orbit story should never feel rushed or skip a state, however fast the wheel is spun).

   The wheel and the keys no longer jump the page. They move a target, and the page follows it on one frame loop,
   like a heavy, well-damped wheel:
   - it picks up speed gently and eases into where you stopped: nothing jolts into motion or stops dead (animation.md
     1.5). The follow is a critically damped second-order system (no overshoot past where you scrolled).
   - it has a top speed, so a hard flick still plays every state of the drop, at a calm pace, instead of skipping
   - scrolling the other way turns it round from where it is and how fast it's going (1.6: every move interruptible)
   The page's real scroll position is what moves (scrollTop), so every scroll-linked animation (heroDrop's
   ScrollTimeline, the sinking scene, the stars, the orbit's view() reveals) stays exactly in step with it.
   Touch, reduced motion and phones keep the browser's own scrolling. */

const TOP_SPEED = 0.56 // screens per second, at most: even a hard flick takes ~2.5 s to play the whole drop (animation.md 1.11: long flights ~3 s, "not rushed, not boring")
const ACCEL = 0.09 // s: how quickly it gets up to the speed it wants
const LOOK = 0.36 // s: how far ahead it eases off before the target. LOOK >= 4 * ACCEL keeps it critically damped
const LINE = 16 // px per "line" for wheels that report lines

const editable = (el) => !!el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName))

export function startSmoothScroll(root, { still = false } = {}) {
  if (still || !root) return () => {}
  let target = root.scrollTop, pos = target, vel = 0
  let raf = 0, last = 0, wrote = pos
  const max = () => Math.max(0, root.scrollHeight - root.clientHeight)
  const clampT = (v) => Math.min(max(), Math.max(0, v))

  const tick = (now) => {
    raf = 0
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60 // a hitch pauses instead of jumping
    last = now
    target = clampT(target)
    const cap = TOP_SPEED * root.clientHeight
    const want = Math.max(-cap, Math.min(cap, (target - pos) / LOOK))
    vel += (want - vel) * (1 - Math.exp(-dt / ACCEL))
    pos += vel * dt
    const done = Math.abs(target - pos) < 0.4 && Math.abs(vel) < 6
    if (done) { pos = target; vel = 0 }
    root.scrollTop = pos
    wrote = root.scrollTop
    if (!done) raf = requestAnimationFrame(tick)
    else last = 0
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(tick) }
  const push = (d) => { target = clampT(target + d); go() }

  const onWheel = (e) => {
    if (e.ctrlKey || e.defaultPrevented) return // pinch-zoom on a trackpad
    let dy = e.deltaY
    if (e.deltaMode === 1) dy *= LINE
    else if (e.deltaMode === 2) dy *= root.clientHeight
    if (Math.abs(e.deltaX) > Math.abs(dy)) return // a sideways swipe: not ours
    e.preventDefault()
    push(dy)
  }
  const onKey = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || editable(e.target)) return
    const V = root.clientHeight
    const d = { ArrowDown: 80, ArrowUp: -80, PageDown: 0.85 * V, PageUp: -0.85 * V, ' ': (e.shiftKey ? -0.85 : 0.85) * V }[e.key]
    if (e.key === 'Home') { e.preventDefault(); target = 0; go(); return }
    if (e.key === 'End') { e.preventDefault(); target = max(); go(); return }
    if (d === undefined) return
    e.preventDefault()
    push(d)
  }
  // anything else that moves the page (a scrollbar, find in page, focus): take it as the new resting place
  const onScroll = () => {
    if (raf || Math.abs(root.scrollTop - wrote) < 2) return
    target = pos = wrote = root.scrollTop
    vel = 0
  }
  // a touch takes over at once (fingers scroll natively)
  const onTouch = () => { cancelAnimationFrame(raf); raf = 0; last = 0; target = pos = wrote = root.scrollTop; vel = 0 }

  root.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('keydown', onKey)
  root.addEventListener('scroll', onScroll, { passive: true })
  root.addEventListener('touchstart', onTouch, { passive: true })
  return () => {
    cancelAnimationFrame(raf)
    root.removeEventListener('wheel', onWheel)
    window.removeEventListener('keydown', onKey)
    root.removeEventListener('scroll', onScroll)
    root.removeEventListener('touchstart', onTouch)
  }
}
