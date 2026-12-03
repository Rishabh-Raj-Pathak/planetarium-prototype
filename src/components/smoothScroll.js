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
   Touch, reduced motion and phones keep the browser's own scrolling.

   Second pass (Rishabh, Nov 24: "kind of vibrating when I'm scrolling", "a pulsating effect"):
   - a wheel arrives in notches. Each notch used to jump the target, so the page surged and eased off notch by notch
     (the pulse). Now the notches pass through a short smoothing stage first (AIM), so a run of notches becomes one
     steady glide, and a single notch still eases in and out.
   - other frame loops that place things by the scroll (the column of threads) ask `root.__smooth.at(now)` for this
     frame's position, so they never draw a frame behind the page, whichever loop the browser runs first
   - anything else that scrolls the page (a scrollbar, find in page) takes over at once instead of being fought

   Third pass (Rishabh, Nov 24: "the prompt box looks vibrating", worse after the second pass). Root cause: the hero
   sinks at half the scroll speed, so every scroll step of one device pixel moved the hero by half a device pixel.
   The prompt box (a 1px rim, text, the edge light) then sat between pixels on alternate frames and flipped between
   sharp and soft, frame after frame (measured: off the pixel grid in 20 of 30 frames). The long, slow end of each
   glide made it worse. Now the page only ever stops on a grid of two device pixels, so everything moving at half
   speed (the hero, the stars) moves by whole device pixels, and the box keeps one steady sub-pixel phase. */

const TOP_SPEED = 0.56 // screens per second, at most: even a hard flick takes ~3 s to play the whole drop (animation.md 1.11: long flights ~3 s, "not rushed, not boring")
const AIM = 0.11 // s: wheel notches are smoothed into a ramp over about this long
const ACCEL = 0.08 // s: how quickly it gets up to the speed it wants
const LOOK = 0.32 // s: how far ahead it eases off before the target. LOOK >= 4 * ACCEL keeps it critically damped
const LINE = 16 // px per "line" for wheels that report lines
// the scroll grid: two device pixels, so the hero's half-speed sink (home.css hm-scene-sink) and the page sky move by
// whole device pixels and never shimmer between them
const grid = () => 2 / (window.devicePixelRatio || 1)

const editable = (el) => !!el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName))
// a focused control keeps its own keys: Space presses a button or a link, arrows move a slider, a radio or a tab
const PRESS_ROLES = /^(button|link|checkbox|radio|switch|tab|option|menuitem\w*)$/
const NAV_ROLES = /^(slider|spinbutton|radio|tab|option|listbox|combobox|menuitem\w*|tree\w*|grid)$/
const owns = (el, key) => {
  if (!el?.getAttribute) return false
  const role = el.getAttribute('role') || ''
  if (key === ' ') return /^(button|a|summary)$/i.test(el.tagName) || PRESS_ROLES.test(role)
  return NAV_ROLES.test(role)
}

export function startSmoothScroll(root, { still = false } = {}) {
  if (still || !root) return () => {}
  let target = root.scrollTop, aim = target, pos = target, vel = 0
  let raf = 0, last = 0, wrote = pos, stepped = -1, moving = false
  // the page's position as last written or scrolled. Reading scrollTop makes the browser bring style and layout up
  // to date on the spot, and five frame loops ask for it every frame (Dec 3: a forced style pass per frame on the
  // hero, at rest). The scroll event runs before those loops in every frame, so this is always current for them.
  let cur = pos
  // The scroll event that follows our own write needs no read either (we know where we put it). Reading there forced
  // a second style pass every frame of a glide, on top of the frame's own (Dec 3: ~3 ms a frame through the drop).
  let mine = false
  const y = () => { if (!mine) cur = root.scrollTop; return cur }
  const max = () => Math.max(0, root.scrollHeight - root.clientHeight)
  const clampT = (v) => Math.min(max(), Math.max(0, v))

  // one step of the follow for the frame at `now` (runs at most once a frame, whoever asks first)
  const step = (now) => {
    if (!moving || now === stepped) return
    stepped = now
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60 // a hitch pauses instead of jumping
    last = now
    target = clampT(target)
    aim += (target - aim) * (1 - Math.exp(-dt / AIM))
    if (Math.abs(target - aim) < 0.3) aim = target
    const cap = TOP_SPEED * root.clientHeight
    const want = Math.max(-cap, Math.min(cap, (aim - pos) / LOOK))
    vel += (want - vel) * (1 - Math.exp(-dt / ACCEL))
    pos += vel * dt
    const q = grid()
    if (aim === target && Math.abs(target - pos) < q && Math.abs(vel) < 12) { pos = target; vel = 0; moving = false; last = 0 }
    // on the grid (the very end of the page may sit off it: it is written as it is)
    const at = target >= max() - 0.5 && Math.abs(target - pos) < q ? target : Math.round(pos / q) * q
    // (read straight back: the write has just brought layout up to date, and a write that lands where the page already
    // is sends no scroll event, so it mustn't leave `mine` set for someone else's)
    if (Math.abs(at - wrote) > 0.01) { const was = wrote; root.scrollTop = at; cur = wrote = root.scrollTop; if (wrote !== was) mine = true }
  }
  const tick = (now) => {
    raf = 0
    step(now)
    if (moving) raf = requestAnimationFrame(tick)
  }
  const go = () => { moving = true; if (!raf) raf = requestAnimationFrame(tick) }
  const push = (d) => { target = clampT(target + d); go() }
  // for other frame loops: the page's position for this frame, stepped first if it hasn't been yet
  root.__smooth = {
    at: (now) => { step(now); return cur },
    // for scroll handlers: the page's position now, read from the page only when someone else moved it
    y,
    // glide to a place on the page at the same calm pace (the trip's progress nav)
    to: (y) => { target = clampT(y); go() },
  }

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
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || editable(e.target) || owns(e.target, e.key)) return
    const V = root.clientHeight
    const d = { ArrowDown: 80, ArrowUp: -80, PageDown: 0.85 * V, PageUp: -0.85 * V, ' ': (e.shiftKey ? -0.85 : 0.85) * V }[e.key]
    if (e.key === 'Home') { e.preventDefault(); target = 0; go(); return }
    if (e.key === 'End') { e.preventDefault(); target = max(); go(); return }
    if (d === undefined) return
    e.preventDefault()
    push(d)
  }
  // anything else that moves the page (a scrollbar, find in page, a focus): it becomes the new resting place
  const adopt = () => { cancelAnimationFrame(raf); raf = 0; moving = false; last = 0; mine = false; target = aim = pos = wrote = cur = root.scrollTop; vel = 0 }
  const onScroll = () => {
    const ours = mine
    mine = false
    if (!ours && Math.abs(y() - wrote) > 2) adopt()
  }
  // the scrollbar (its pointer lands on the scroller itself) takes over at once, even mid-glide
  const onDown = (e) => { if (e.target === root) adopt() }

  root.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('keydown', onKey)
  root.addEventListener('scroll', onScroll, { passive: true })
  root.addEventListener('touchstart', adopt, { passive: true }) // a finger takes over at once
  root.addEventListener('pointerdown', onDown, { passive: true })
  return () => {
    root.removeEventListener('pointerdown', onDown)
    cancelAnimationFrame(raf)
    if (root.__smooth) delete root.__smooth
    root.removeEventListener('wheel', onWheel)
    window.removeEventListener('keydown', onKey)
    root.removeEventListener('scroll', onScroll)
    root.removeEventListener('touchstart', adopt)
  }
}
