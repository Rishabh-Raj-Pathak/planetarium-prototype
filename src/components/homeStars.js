/* Stars that notice the cursor (Rishabh + Sid, Nov 23: "make them slightly react to the cursor", "each star
   should move", sleek, a little bouncy).
   Every star within REACH of the pointer leans away from it and wakes up: it grows (up to 2.2x), brightens to
   full, and a soft halo opens round it. Each one is its own damped spring (animation.md §4, §5.2: a mechanical
   return, damping 0.6, one soft overshoot), so the stars a sweep passed through drift back home on their own
   clocks and settle with a small bounce. The pull fades with distance (smoothstep), so the edge of the reach
   is never a line.
   One rAF loop for all of them, running only while a star is away from home or the pointer is moving; dt capped,
   nothing allocated per frame except on a re-query. Star positions are read from the DOM once a frame (their
   float/parallax layers move by transform) with our own offset taken back out, so it never feeds on itself. */

const REACH = 130 // px
const PUSH = 26 // px, how far a star right under the pointer leans away
const FREQ = 2.1 // Hz
const DAMP = 0.6

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

function step(st, tx, ty, th, dt) { // semi-implicit Euler, substepped (animation.md §5.2)
  const w = 2 * Math.PI * FREQ
  const n = Math.ceil(dt / 0.004)
  const hh = dt / n
  for (let i = 0; i < n; i++) {
    st.vx += (-w * w * (st.x - tx) - 2 * DAMP * w * st.vx) * hh
    st.vy += (-w * w * (st.y - ty) - 2 * DAMP * w * st.vy) * hh
    st.vh += (-w * w * (st.h - th) - 2 * 0.9 * w * st.vh) * hh // the glow doesn't wobble, it breathes in
    st.x += st.vx * hh
    st.y += st.vy * hh
    st.h += st.vh * hh
  }
}

export function startStarTouch(root, getHost, pointer) {
  const state = new Map() // star element -> spring state
  let raf = 0, last = 0, host = null, stars = []
  let cx = new Float32Array(0), cy = new Float32Array(0) // star centres, reused every frame

  const refresh = () => {
    const h = getHost()
    if (h !== host || !stars.length || !stars[0].isConnected) {
      host = h
      stars = h ? Array.from(h.querySelectorAll('.hm-star')) : []
      for (const el of state.keys()) if (!el.isConnected) state.delete(el)
    }
  }

  const tick = (now) => {
    raf = 0
    if (document.hidden) { last = 0; return }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
    last = now
    refresh()
    const r = root.getBoundingClientRect()
    const on = pointer.on
    const mx = pointer.x + r.left, my = pointer.y + r.top - root.scrollTop
    let busy = false // a resting cursor with no star near it lets the loop stop
    // positions without measuring 120 stars: each star's spot is fixed in its float group, so read only the
    // groups' current transforms (24 of them, the float animation plus the parallax lean), then add them up.
    // All reads happen before any write, so the browser never lays out mid-loop.
    if (on) {
      if (cx.length < stars.length) { cx = new Float32Array(stars.length); cy = new Float32Array(stars.length) }
      const rr = host.getBoundingClientRect()
      const off = new Map() // group -> [x, y], once per frame (24 entries)
      const mat = (el) => { const m = new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform); return [m.m41, m.m42] }
      for (let i = 0; i < stars.length; i++) {
        const el = stars[i]
        const g = el.closest('.hm-float')
        let o = off.get(g)
        if (!o) { const a = mat(g), b = mat(g.parentElement); o = [a[0] + b[0], a[1] + b[1]]; off.set(g, o) }
        cx[i] = rr.left + o[0] + parseFloat(el.style.left) + 1
        cy[i] = rr.top + o[1] + parseFloat(el.style.top) + 1
      }
    }
    for (let i = 0; i < stars.length; i++) {
      const el = stars[i]
      let st = state.get(el)
      let tx = 0, ty = 0, th = 0
      if (on) {
        const dx = cx[i] - mx, dy = cy[i] - my // our own lean is not in these numbers: no feedback
        const d = Math.hypot(dx, dy)
        if (d < REACH) {
          const f = 1 - smooth(0, REACH, d)
          const k = (PUSH * f) / Math.max(d, 1)
          tx = dx * k
          ty = dy * k
          th = f
        }
      }
      if (!st) {
        if (th === 0) continue
        st = { x: 0, y: 0, h: 0, vx: 0, vy: 0, vh: 0, base: parseFloat(el.style.opacity) || 0.3 }
        state.set(el, st)
      }
      step(st, tx, ty, th, dt)
      const h = Math.max(0, Math.min(1, st.h))
      el.style.transform = `translate3d(${st.x.toFixed(2)}px,${st.y.toFixed(2)}px,0) scale(${(1 + 1.2 * h).toFixed(3)})`
      el.style.opacity = (st.base + (1 - st.base) * h).toFixed(3)
      el.style.setProperty('--hv', h.toFixed(3))
      const resting = th === 0 && Math.abs(st.x) < 0.05 && Math.abs(st.y) < 0.05 && Math.abs(st.vx) < 0.05 && Math.abs(st.vy) < 0.05 && st.h < 0.004
      if (resting) { // home: crisp, nothing left attached (animation.md §1.9)
        el.style.transform = ''
        el.style.opacity = String(st.base)
        el.style.removeProperty('--hv')
        state.delete(el)
      } else busy = true
    }
    if (busy) raf = requestAnimationFrame(tick)
    else last = 0
  }

  const kick = () => { if (!raf) raf = requestAnimationFrame(tick) }
  const onVis = () => { if (!document.hidden && state.size) kick() }
  root.addEventListener('pointermove', kick, { passive: true })
  root.addEventListener('pointerleave', kick)
  document.addEventListener('visibilitychange', onVis)
  return {
    stop: () => {
      cancelAnimationFrame(raf)
      root.removeEventListener('pointermove', kick)
      root.removeEventListener('pointerleave', kick)
      document.removeEventListener('visibilitychange', onVis)
      for (const el of state.keys()) { el.style.transform = ''; el.style.removeProperty('--hv') }
    },
  }
}
