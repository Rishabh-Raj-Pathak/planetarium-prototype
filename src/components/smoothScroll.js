/* Smooth wheel scrolling for the landing page: the wheel and the keys move a target, and the page follows it on one
   frame loop, so a wheel's notches become one glide and the page only ever stops on a grid of device pixels.

   Dec 11 (Rishabh: "if I scroll a lot with the mouse the website just goes and tries to complete the animations",
   "the website should scroll as users scroll"). The follow used to have a top speed (0.56 screens a second) so a hard
   flick would still play every state of the hero's drop slowly. That cut the page loose from the hand: one notch took
   1.6 s to finish, a fast spin kept the page gliding 2.5 s after the wheel stopped, and scrolling back only ate into
   the distance still owed, so the page took ~0.8 s to turn round. Now:
   - the page goes where the wheel says, as fast as it says: no top speed. It finishes a notch in about 0.35 s and
     stops within about that once the wheel stops, however far it was spun (like the browser's own smooth wheel).
   - it still picks up speed and eases into where you stopped (animation.md 1.5): the follow is a critically damped
     second-order system, so it never jolts and never overshoots.
   - scrolling the other way drops whatever was still owed the first way and turns round at once, from where it is
     and how fast it's going (animation.md 1.6)
   - the scroll-scrubbed stories follow the page directly (the drop, the orbit, "why teams test"): how fast they play
     is how fast you scroll. Only a jump asked for by a click (a reason in "why teams test", Home, End) is a timed
     glide, and any wheel or key takes over from it.
   The page's real scroll position is what moves (scrollTop), so every scroll-linked animation (heroDrop's
   ScrollTimeline, the sinking scene, the stars, the orbit's view() reveals) stays exactly in step with it.
   Touch, reduced motion and phones keep the browser's own scrolling.

   Earlier passes, still in place (Nov 24):
   - a wheel arrives in notches. They pass through a short smoothing stage (AIM), so a run of notches is one steady
     glide rather than a surge per notch (the "pulsating").
   - other frame loops that place things by the scroll (the column of threads, the orbit, the dots) ask
     `root.__smooth.at(now)` for this frame's position, so they never draw a frame behind the page, whichever loop
     the browser runs first
   - anything else that scrolls the page (a scrollbar, find in page) takes over at once instead of being fought
   - the hero sinks at half the scroll speed, so a scroll step of one device pixel moved it by half a device pixel and
     the prompt box flipped between sharp and soft ("vibrating"). The page only ever stops on a grid of two device
     pixels, so everything moving at half speed (the hero, the stars) moves by whole device pixels. */

const FOLLOW = 0.028 // s: how quickly it gets up to the speed it wants. A notch is done in ~0.35 s (2pi * 2 * FOLLOW)
const LOOK = 4 * FOLLOW // s: how far ahead it eases off before the target. LOOK = 4 * FOLLOW keeps it critically damped
const AIM = 0.035 // s: wheel notches are smoothed into a ramp over about this long
const LINE = 16 // px per "line" for wheels that report lines
// a jump asked for by a click: this long, by how many screens it covers
const glideTime = (screens) => Math.min(1.4, Math.max(0.5, 0.4 + 0.3 * screens))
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
  // a timed glide to a place (a click, Home, End): { from, to, v0, dur, t0 }. Wheel and keys take over from it.
  let glide = null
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
    // someone else moved the page since our last write (find in page, a link, a focus): that is the new resting place.
    // The scroll event can't always tell, since one event comes for their move and ours together (Dec 11: a jump to the
    // top mid-glide was undone). Only read while gliding, and it costs nothing extra: the write below brings layout up
    // to date anyway.
    if (Math.abs(root.scrollTop - wrote) > 2) { adopt(); return }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60 // a hitch pauses instead of jumping
    last = now
    if (glide) {
      // a cubic from where it is, at the speed it's going, to rest on the place
      if (glide.t0 == null) glide.t0 = now
      const g = glide, u = Math.min(1, Math.max(0, (now - g.t0) / 1000 / g.dur)), D = g.v0 * g.dur
      pos = (2 * u ** 3 - 3 * u ** 2 + 1) * g.from + (u ** 3 - 2 * u ** 2 + u) * D + (3 * u ** 2 - 2 * u ** 3) * g.to
      vel = ((6 * u ** 2 - 6 * u) * g.from + (3 * u ** 2 - 4 * u + 1) * D + (6 * u - 6 * u ** 2) * g.to) / g.dur
      target = aim = g.to
      if (u >= 1) { glide = null; pos = g.to; vel = 0 }
    } else {
      target = clampT(target)
      aim += (target - aim) * (1 - Math.exp(-dt / AIM))
      if (Math.abs(target - aim) < 0.3) aim = target
      // the speed it wants: the distance still to go, eased off over LOOK; no top speed (the wheel sets the pace)
      const want = (aim - pos) / LOOK
      vel += (want - vel) * (1 - Math.exp(-dt / FOLLOW))
      pos += vel * dt
    }
    const q = grid()
    if (!glide && aim === target && Math.abs(target - pos) < q && Math.abs(vel) < 12) { pos = target; vel = 0; moving = false; last = 0 }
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
  const push = (d) => {
    // the wheel takes over from a glide, from where it is and how fast it's going
    if (glide) { glide = null; target = aim = pos }
    // the other way: whatever was still owed the first way is dropped, so it turns round now instead of finishing it
    if ((target - pos) * d < 0 || vel * d < 0) target = aim = pos
    target = clampT(target + d)
    go()
  }
  // a timed glide to a place, for a jump asked for by a click (the trip's reasons, Home, End)
  const glideTo = (y) => {
    const to = clampT(y)
    if (Math.abs(to - pos) < 1) return
    glide = { from: pos, to, v0: moving ? vel : 0, dur: glideTime(Math.abs(to - pos) / root.clientHeight), t0: null }
    target = aim = to
    go()
  }
  // for other frame loops: the page's position for this frame, stepped first if it hasn't been yet
  root.__smooth = {
    at: (now) => { step(now); return cur },
    // for scroll handlers: the page's position now, read from the page only when someone else moved it
    y,
    // glide to a place on the page (a click: the trip's reasons)
    to: glideTo,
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
    if (e.key === 'Home') { e.preventDefault(); glideTo(0); return }
    if (e.key === 'End') { e.preventDefault(); glideTo(max()); return }
    if (d === undefined) return
    e.preventDefault()
    push(d)
  }
  // anything else that moves the page (a scrollbar, find in page, a focus): it becomes the new resting place
  const adopt = () => { cancelAnimationFrame(raf); raf = 0; moving = false; last = 0; mine = false; glide = null; target = aim = pos = wrote = cur = root.scrollTop; vel = 0 }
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
