import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './what-you-get-back.css'
import LayoutSwitch, { useSectionLayout } from './LayoutSwitch.jsx'
import WybHandOver from './WybHandOver.jsx'
import { STUDIES } from './wybData.js'
import { Mark } from './AudiencesRoom.jsx'
import { startStarSky } from './homeStars.js'
import { still, rng } from './audiencesData.js'

/* "What you get back", Figma 298:2 (layout 2, rebuilt Nov 25 after "cluttered, not structured") + states 300:2 /
   300:318 / 300:638 + keyframe 301:28. One window, two panels (the audiences picker recipe): the four studies on
   the left, the result on the right: the question, Planetarium's call, then the people as a 10x10 matrix (giga.ai's
   "each dot = 1%" card) with a legend.
   Every square is a person. Before a study plays they are faint stars in the result panel; when it plays they fall
   into the matrix, sorted by what they answered, then the call lands and one of them speaks (left panel). The next
   study re-sorts the same crowd. Desktop: the section pins and the scroll walks the four studies (giga.ai's sticky
   story, Sid Nov 24). Phones, short screens, reduced motion: no pin, the studies are tabs (autoplay until a click).
   People are drawn on one canvas (DOM squares with Web Animations hitched on every re-sort); motion is pre-sampled
   per frame and interruptible. Everything else: transform + opacity. */

const N = 100
const GAP = 6
const DWELL = 9600 // autoplay: ms per study
const STEP_VH = 0.72 // pinned: scroll per study, in screens
const STAR = 2

function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const X = (t) => ((ax * t + bx) * t + cx) * t
  const Y = (t) => ((ay * t + by) * t + cy) * t
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx
  return (x) => {
    let t = x
    for (let i = 0; i < 6; i++) { const e = X(t) - x, d = dX(t); if (Math.abs(e) < 1e-4 || !d) break; t -= e / d }
    return Y(Math.min(1, Math.max(0, t)))
  }
}
const travel = bezier(0.45, 0, 0.25, 1) // --ease-travel: sets off from rest, travels, settles
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t

// where each person waits as a star: normalised spots over the upper result panel (mapped to its size)
const HOMES = (() => {
  const r = rng(53)
  return Array.from({ length: N }, () => ({ u: r(), v: r(), o: 0.22 + r() * 0.42 }))
})()
// a different shuffle per study, so the crowd really re-sorts
const ORDER = STUDIES.map((s, k) => {
  const r = rng(101 + k * 7)
  return Array.from({ length: N }, (_, i) => i).sort(() => r() - 0.5)
})
const TONES = {
  green: ['75,214,154', 1], 'green-line': ['75,214,154', 0], orange: ['255,153,84', 1], 'orange-line': ['255,153,84', 0],
  blue: ['94,171,255', 1], muted: ['255,255,255', 0.28], indigo: ['124,131,255', 1], grey: ['255,255,255', 0.24],
}

function offsetIn(el, anc) {
  let x = 0, y = 0
  while (el && el !== anc) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent }
  return { x, y }
}
const matrixSize = (f) => {
  const total = f.groups.reduce((a, g) => a + g.n, 0)
  const rows = Math.ceil(total / f.cols)
  return { w: f.cols * (f.cell + GAP) - GAP, h: rows * (f.cell + GAP) - GAP }
}

function makeStars(w, h) {
  const r = rng(77), out = []
  const n = Math.round(((w * h) / (1440 * 900)) * 90)
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = r()
    const kind = q < 0.04 ? 2 : q < 0.2 ? 1 : 0
    const o = kind === 2 ? 0.7 + r() * 0.2 : kind === 1 ? 0.36 + r() * 0.2 : 0.12 + r() * 0.18
    out.push({ x, y, o, kind, far: kind === 0 && r() < 0.5, rgb: x < w / 2 ? '214,240,255' : '230,224,255' })
  }
  return out
}

function WybWindow({ onAsk, switcher }) {
  const rootRef = useRef(null)
  const panelRef = useRef(null)
  const listRef = useRef(null)
  const skyRef = useRef(null)
  const cvRef = useRef(null)
  const people = useRef([])
  const timers = useRef([])
  const want = useRef(-1)
  const userPicked = useRef(false) // read by the autoplay observer
  const [picked, setPicked] = useState(false) // same flag for render: the timed progress line stops
  const countRaf = useRef(0)
  const draw = useRef({ raf: 0, dpr: 1, w: 736, h: 624, dim: [1, 1, 1, 1], hover: null })
  const progRef = useRef(null)
  const rowTops = useRef(null)
  const [shown, setShown] = useState(-1) // study on the stage (-1: nobody has asked yet, people are stars)
  const [phase, setPhase] = useState(0) // -1 leaving, 0 idle, 1 asked, 2 call, 3 voice
  const [hover, setHover] = useState(null)
  const [mode, setMode] = useState({ pinned: false, wide: true, s: 1, vh: 0 })
  const modeRef = useRef(mode)
  const shownRef = useRef(shown)
  useEffect(() => { modeRef.current = mode }, [mode])
  useEffect(() => { shownRef.current = shown }, [shown])

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }

  /* ---- the people: one canvas over the result panel. A person holds its resting pose; `fl` is the flight in
     progress, sampled every frame, so a new flight starts from wherever it is. ---- */
  const home = (i) => {
    const d = draw.current, h = HOMES[i]
    return { x: Math.round(32 + h.u * (d.w - 64)), y: Math.round(72 + h.v * Math.max(80, Math.min(d.h * 0.5, 300))), o: h.o }
  }
  const pose = (p, now) => {
    const f = p.fl
    if (!f) return p
    const u = (now - f.t0) / f.dur
    if (u <= 0) return { x: f.x0, y: f.y0, w: f.w0, sig: f.g0, b: f.b0, tone: f.tone0 }
    if (u >= 1) { p.fl = null; return p }
    const e = travel(u), k = 1 - e
    const both = Math.min(f.g0, f.g1) // changing its answer: it turns back into a star on the way
    return {
      x: k * k * f.x0 + 2 * k * e * f.cx + e * e * p.x,
      y: k * k * f.y0 + 2 * k * e * f.cy + e * e * p.y,
      w: lerp(f.w0, p.w, smooth(0.15, 0.95, e)) * (1 - 0.6 * both * Math.sin(Math.PI * e)),
      sig: f.g0 * (1 - smooth(0.04, 0.4, e)) + f.g1 * smooth(0.6, 0.96, e),
      b: lerp(f.b0, p.b, e) + 0.3 * both * Math.sin(Math.PI * e),
      tone: e < 0.5 ? f.tone0 : p.tone,
    }
  }
  const fly = (p, t, delay, dur, now) => {
    const c = pose(p, now)
    const x0 = c.x, y0 = c.y
    const lift = 20 + ((Math.round(x0) * 7 + Math.round(y0) * 3) % 28)
    p.fl = { t0: now + delay, dur, x0, y0, w0: c.w, g0: c.sig, b0: c.b, tone0: c.tone, g1: t.sig, cx: lerp(x0, t.x, 0.3), cy: Math.min(y0, t.y) - lift }
    Object.assign(p, t)
  }
  const shape = (ctx, x, y, w, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, w, r); else ctx.rect(x, y, w, w) }
  const paint = (now) => {
    const cv = cvRef.current
    if (!cv) return false
    const d = draw.current, ctx = cv.getContext('2d')
    ctx.setTransform(d.dpr, 0, 0, d.dpr, 0, 0)
    ctx.clearRect(0, 0, d.w, d.h)
    let busy = false
    for (let g = 0; g < 4; g++) {
      const to = d.hover === null || d.hover === g ? 1 : 0.24
      d.dim[g] += (to - d.dim[g]) * 0.24
      if (Math.abs(to - d.dim[g]) > 0.01) busy = true; else d.dim[g] = to
    }
    for (const p of people.current) {
      const q = pose(p, now)
      if (p.fl) busy = true
      const a = p.g >= 0 ? d.dim[p.g] : d.hover === null ? 1 : 0.24
      const w = q.w
      const x = p.fl ? q.x : Math.round(q.x), y = p.fl ? q.y : Math.round(q.y)
      const sa = (1 - q.sig) * q.b * a
      if (sa > 0.004) { ctx.globalAlpha = Math.min(1, sa); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, w) }
      if (q.sig > 0.004) {
        const [rgb, solid] = TONES[q.tone] || TONES.muted
        const r = w > 24 ? 4 : 2
        ctx.globalAlpha = Math.min(1, q.sig * a)
        if (solid) { ctx.fillStyle = `rgba(${rgb},${solid})`; shape(ctx, x, y, w, r); ctx.fill() }
        else {
          ctx.fillStyle = `rgba(${rgb},0.14)`; shape(ctx, x, y, w, r); ctx.fill()
          ctx.strokeStyle = `rgba(${rgb},0.72)`; ctx.lineWidth = 1; shape(ctx, x + 0.5, y + 0.5, w - 1, Math.max(0, r - 0.5)); ctx.stroke()
        }
      }
    }
    ctx.globalAlpha = 1
    return busy
  }
  const kick = () => {
    const d = draw.current
    if (d.raf) return
    const loop = (now) => { d.raf = 0; if (paint(now)) d.raf = requestAnimationFrame(loop) }
    d.raf = requestAnimationFrame(loop)
  }

  // the answers are in: count each group's squares as they land (DOM text, no re-render)
  const countUp = (panel, groups, unit) => {
    cancelAnimationFrame(countRaf.current)
    const els = groups.map((_, g) => panel.querySelector(`[data-wb-count="${g}"]`))
    const t0 = performance.now()
    const tick = (now) => {
      let busy = false
      groups.forEach((lands, g) => {
        const n = lands.filter((t) => t <= now - t0).length
        if (n < lands.length) busy = true
        if (els[g]) els[g].textContent = unit === '%' ? `${n}%` : String(n)
      })
      if (busy) countRaf.current = requestAnimationFrame(tick)
    }
    countRaf.current = requestAnimationFrame(tick)
  }

  /* play the study now on the stage: measure the matrix, send each person to their square (or back to the sky).
     The matrix fills in a diagonal wave from its top-left corner, in reading order. calm: jump to the end. */
  const launch = useCallback((calm = still()) => {
    const k = shownRef.current, panel = panelRef.current
    if (k < 0 || !panel) return
    const study = STUDIES[k], f = study.field
    const box = panel.querySelector('.wb-matrix')
    if (!box) return
    const o = offsetIn(box, panel)
    const order = ORDER[k]
    const r = rng(900 + k)
    const groups = f.groups.map(() => [])
    const now = performance.now()
    let j = 0, end = 0
    const used = new Set()
    f.groups.forEach((g, gi) => {
      for (let i = 0; i < g.n; i++, j++) {
        const p = people.current[order[j]]
        used.add(order[j])
        const col = j % f.cols, row = Math.floor(j / f.cols)
        const t = { x: o.x + col * (f.cell + GAP), y: o.y + row * (f.cell + GAP), w: f.cell, sig: 1, b: 0.9, tone: g.tone }
        p.g = gi
        if (calm) { p.fl = null; Object.assign(p, t); groups[gi].push(0) }
        else {
          const delay = (row + col) * 34 + r() * 120, dur = 900 + r() * 260
          fly(p, t, delay, dur, now)
          groups[gi].push(delay + dur * 0.92)
          end = Math.max(end, delay + dur)
        }
      }
    })
    people.current.forEach((p, i) => {
      if (used.has(i)) return
      // not part of this study: back to the sky (the website only had 20 visitors; the rest fade out)
      const h = home(i)
      const t = { x: h.x, y: h.y, w: STAR, sig: 0, b: f.unit === '%' ? h.o : 0 }
      p.g = -1
      if (calm) { p.fl = null; Object.assign(p, t) }
      else if (p.fl || p.sig > 0.01 || Math.abs(p.b - t.b) > 0.01 || p.x !== t.x || p.y !== t.y) fly(p, t, r() * 240, 820 + r() * 260, now)
    })
    if (calm) paint(now); else kick()
    countUp(panel, groups.map((g) => g.sort((a, b) => a - b)), f.unit)
    return end
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (phase !== 1) return
    const calm = still()
    const end = launch(calm)
    clearTimers()
    if (calm || end === undefined) { setPhase(3); return } // eslint-disable-line react-hooks/set-state-in-effect
    later(() => setPhase(2), Math.max(900, end * 0.62))
    later(() => setPhase(3), Math.max(1300, end * 0.62 + 520))
  }, [shown, phase, launch])

  // switch to study k: the words leave (160 ms, accelerating), then the new ones arrive and the crowd re-sorts
  const go = useCallback((k) => {
    if (k === want.current) return
    want.current = k
    clearTimers()
    setHover(null)
    // the rows glide to their new places (FLIP): remember where they are now
    if (listRef.current) rowTops.current = [...listRef.current.children].map((el) => el.getBoundingClientRect().top)
    // the ref is read by launch() in a layout effect, before any passive effect could sync it: set it here
    const show = () => { shownRef.current = k; setShown(k); setPhase(1) }
    if (shownRef.current < 0 || still()) { show(); return }
    setPhase(-1)
    later(show, 180)
  }, [])

  // FLIP the study rows after a switch: from where they were to where they are, 420 ms ease-out
  useLayoutEffect(() => {
    const list = listRef.current, before = rowTops.current
    if (!list || !before) return
    rowTops.current = null
    if (still()) return
    ;[...list.children].forEach((el, i) => {
      const dy = before[i] - el.getBoundingClientRect().top
      if (Math.abs(dy) > 0.5) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    })
  }, [shown])

  // ---- the canvas follows the result panel's size; people re-seat without motion on a resize -----------------
  useLayoutEffect(() => {
    const panel = panelRef.current, cv = cvRef.current
    if (!panel || !cv) return
    people.current = HOMES.map((_, i) => ({ x: 0, y: 0, w: STAR, sig: 0, b: HOMES[i].o, tone: 'muted', g: -1, fl: null }))
    let first = true
    const size = () => {
      const d = draw.current
      d.dpr = Math.min(2, window.devicePixelRatio || 1)
      d.w = panel.clientWidth; d.h = panel.clientHeight
      cv.width = Math.round(d.w * d.dpr); cv.height = Math.round(d.h * d.dpr)
      cv.style.width = `${d.w}px`; cv.style.height = `${d.h}px`
      if (first || shownRef.current < 0) {
        people.current.forEach((p, i) => { const h = home(i); Object.assign(p, { x: h.x, y: h.y, fl: null }) })
        first = false
        paint(performance.now())
      } else launch(true)
    }
    size()
    const ro = new ResizeObserver(() => size())
    ro.observe(panel)
    const d = draw.current
    return () => { ro.disconnect(); cancelAnimationFrame(d.raf); d.raf = 0 }
  }, [launch]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { draw.current.hover = hover; kick() }, [hover]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---- layout mode: pinned (desktop) or not; scale the window to fit a short screen ----------------------------
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      const scroller = root.closest('.hm-root')
      const vw = scroller ? scroller.clientWidth : window.innerWidth
      const vh = scroller ? scroller.clientHeight : window.innerHeight
      const wide = vw >= 1100
      const pinned = wide && vh >= 640 && !still() && !!root.closest('.hm-root:not(.is-phone)')
      const s = wide ? Math.min(1, (vh - 80 - 24) / 736, (vw - 48) / 1120) : 1
      setMode((m) => (m.pinned === pinned && m.wide === wide && m.vh === vh && Math.abs(m.s - s) < 0.001 ? m : { pinned, wide, s: Math.max(0.6, s), vh }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root.closest('.hm-root') || document.documentElement)
    return () => ro.disconnect()
  }, [])

  // pinned: the scroll through the section walks the four studies; the open study's line shows how far
  useEffect(() => {
    const root = rootRef.current
    if (!root || !mode.pinned) return
    const scroller = root.closest('.hm-root')
    if (!scroller) return
    let raf = 0
    const read = () => {
      raf = 0
      const vh = scroller.clientHeight
      const top = root.getBoundingClientRect().top - scroller.getBoundingClientRect().top
      const span = root.offsetHeight - vh
      const p = Math.min(1, Math.max(0, -top / span))
      root.classList.toggle('is-docked', top < 80) // the layout chip steps out from under the sticky nav
      if (top < vh * 0.45) {
        const k = Math.min(3, Math.floor(p * 3.999))
        go(k)
        if (progRef.current) progRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0.04, p * 4 - k)).toFixed(3)})`
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    read()
    return () => { scroller.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [mode.pinned, go, shown])

  // not pinned: start when it is on screen, then autoplay until someone picks a study
  useEffect(() => {
    const root = rootRef.current
    if (!root || mode.pinned) return
    let iv = 0, seen = false
    const io = new IntersectionObserver(([e]) => {
      clearInterval(iv)
      if (!e.isIntersecting) return
      if (!seen) { seen = true; go(Math.max(0, want.current)) }
      if (userPicked.current || still()) return
      iv = setInterval(() => go((want.current + 1) % STUDIES.length), DWELL)
    }, { threshold: 0.35 })
    io.observe(root)
    return () => { io.disconnect(); clearInterval(iv) }
  }, [mode.pinned, go])

  const pick = (k) => {
    if (modeRef.current.pinned) {
      const root = rootRef.current, scroller = root.closest('.hm-root')
      const vh = scroller.clientHeight
      const at = root.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      scroller.scrollTo({ top: Math.round(at + ((k + 0.02) / 4) * (root.offsetHeight - vh)), behavior: 'smooth' })
      return
    }
    userPicked.current = true
    setPicked(true)
    go(k)
  }

  // ---- own sky inside the pin (the page sky stops where this section starts, see Home.jsx PageStars) ------------
  useEffect(() => {
    const host = skyRef.current, root = rootRef.current
    if (!host || !root) return
    const pointer = { x: 0, y: 0, on: false }
    let sky = null, key = '', visible = false, timer = 0
    const build = () => {
      const w = host.clientWidth, h = host.clientHeight
      if (!w || !h || `${w}x${h}` === key) return
      key = `${w}x${h}`
      sky?.stop()
      sky = startStarSky(host, { stars: makeStars(w, h), w, h, pointer, still: still() })
      sky.pause(!visible)
    }
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(build, sky ? 240 : 0) })
    ro.observe(host)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sky?.pause(!visible) })
    io.observe(root)
    const move = (e) => {
      if (e.pointerType === 'touch') return
      const r = host.getBoundingClientRect()
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.on = true
    }
    const out = () => { pointer.on = false }
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', out)
    return () => { ro.disconnect(); io.disconnect(); clearTimeout(timer); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', out); sky?.stop() }
  }, [])

  useEffect(() => () => { clearTimers(); cancelAnimationFrame(countRaf.current) }, [])

  const study = STUDIES[Math.max(0, shown)]
  const active = Math.max(0, shown)
  const f = study.field
  const ms = matrixSize(f)
  const stepPx = mode.vh ? Math.round(mode.vh * STEP_VH) : 0
  const hoverOn = (g) => ({ onPointerEnter: (e) => { if (e.pointerType !== 'touch') setHover(g) }, onPointerLeave: () => setHover(null) })

  return (
    <section
      ref={rootRef}
      className={`wb-root ${mode.pinned ? 'is-pinned' : ''} ${mode.wide ? 'is-wide' : 'is-narrow'}`}
      style={mode.pinned ? { height: mode.vh + 3 * stepPx, '--wb-s': mode.s } : { '--wb-s': mode.s }}
    >
      {switcher && <div className="wb-switch">{switcher}</div>}
      <div className="wb-pin">
        <div ref={skyRef} className="wb-sky" aria-hidden />
        <div className="wb-frame">
          <div className="wb-inner" style={{ '--wb-s': mode.s }}>
            <header className="wb-header">
              <h2 className="wb-heading">What you get back</h2>
              <p className="wb-subhead">Four real studies and what came back from each. Pick&nbsp;what&nbsp;you&nbsp;would&nbsp;bring.</p>
            </header>

            <div className="wb-window" data-phase={phase}>
              {/* the four studies; the open one says what you give and what you get */}
              <div className="wb-panel wb-studies">
                <div ref={listRef} className="wb-list" role="tablist" aria-label="Studies">
                  {STUDIES.map((s, i) => {
                    const on = i === active
                    return (
                      <button key={s.id} type="button" role="tab" aria-selected={on} className={`wb-study ${on ? 'is-on' : ''}`} onClick={() => pick(i)}>
                        <span className="wb-study-name">{s.tab}</span>
                        {on && (
                          <span className="wb-study-more">
                            <span className="wb-give"><span className="wb-mono wb-muted">You give it</span><span>{s.give}</span></span>
                            <span className="wb-give"><span className="wb-mono wb-muted">You get back</span><span>{s.get}</span></span>
                          </span>
                        )}
                        {on && (
                          <span className="wb-study-track" aria-hidden>
                            <span
                              key={mode.pinned ? 'pin' : `t${shown}`}
                              ref={progRef}
                              className={`wb-study-prog ${!mode.pinned && shown >= 0 && !picked ? 'is-timed' : ''}`}
                            />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
                <figure className="wb-voice" key={`v${shown}`}>
                  <figcaption className="wb-voice-who">
                    <span style={{ color: study.voice.outcome ? '#9e9e9e' : study.voice.tint }}>{study.voice.group}</span>
                    {study.voice.outcome && <span style={{ color: study.voice.outcome[1] }}>{study.voice.outcome[0]}</span>}
                  </figcaption>
                  <blockquote>“{study.voice.quote}”</blockquote>
                </figure>
              </div>

              {/* the result: the question, the call, then the people */}
              <div ref={panelRef} className="wb-panel wb-result" data-hover={hover === null ? undefined : hover}>
                <canvas ref={cvRef} className="wb-people" aria-hidden />
                <div className="wb-flow" key={shown}>
                  <div className="wb-ask"><span className="wb-muted">You</span><span>{study.question}</span></div>
                  <div className="wb-call">
                    <div className="wb-rec"><Mark size={16} op={1} /><span className="wb-rec-label">{study.label}</span><span className="wb-conf">{study.confidence}</span></div>
                    <h3 className="wb-headline">{study.headline}</h3>
                    <p className="wb-why">{study.why}</p>
                  </div>
                  <i className="wb-rule" />
                  <div className="wb-answers">
                    <div className="wb-mcol">
                      <span className="wb-mono wb-muted">{f.scale}</span>
                      <div className="wb-matrix" style={{ width: ms.w, height: ms.h }}>
                        {f.ring && Array.from({ length: f.ring.to - f.ring.from }, (_, i) => {
                          const j = f.ring.from + i
                          return <i key={j} className="wb-ring" style={{ left: (j % f.cols) * (f.cell + GAP) - 2, top: Math.floor(j / f.cols) * (f.cell + GAP) - 2, width: f.cell + 4, height: f.cell + 4 }} />
                        })}
                      </div>
                    </div>
                    <div className="wb-legend">
                      <div className="wb-legend-rows">
                        {f.groups.map((g, gi) => (
                          <div key={g.label} className={`wb-leg ${hover === gi ? 'is-hover' : ''}`} {...hoverOn(gi)}>
                            <i className={`wb-sw is-${g.tone} ${g.n === 0 ? 'is-none' : ''}`} />
                            <span className="wb-leg-v" data-wb-count={gi}>{f.unit === '%' ? '0%' : '0'}</span>
                            <span className="wb-leg-l">{g.label}</span>
                          </div>
                        ))}
                        {f.ring && (
                          <div className="wb-leg wb-leg-ring">
                            <i className="wb-sw is-ring" />
                            <span className="wb-leg-v">{f.ring.v}</span>
                            <span className="wb-leg-l">{f.ring.label}</span>
                          </div>
                        )}
                      </div>
                      {f.note && <p className="wb-note"><span className="wb-muted">{f.note[0]}</span><span className="wb-bright">{f.note[1]}</span></p>}
                    </div>
                  </div>
                </div>
                <div className="wb-foot">
                  <div className="wb-meta">{study.meta.map(([t, v], i) => <span key={i} className={v ? 'wb-bright' : 'wb-muted'}>{t}</span>)}</div>
                  <button type="button" className="wb-cta" onClick={() => onAsk?.()}>
                    <span className="wb-cta-flow" aria-hidden><span /></span>
                    <span>Full report</span>
                    <span className="wb-cta-arrow" aria-hidden>↗</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* The section, with a layout switch for reviewers (top right, as on the audiences section; Nov 25, Rishabh):
   Layout 1 = "Hand it over" (WybHandOver.jsx, Figma 309:2 row "Layout 1"), the default.
   Layout 2 = "One window" (above, Figma 298:2 + states, row "Layout 2"). The pick is remembered per browser. */
const LAYOUTS = [
  { id: 'handover', label: 'Layout 1', hint: 'Hand it over: the creative, then the report' },
  { id: 'window', label: 'Layout 2', hint: 'One window: four studies, one result' },
]
export default function WhatYouGetBack({ onAsk }) {
  const [layout, setLayout] = useSectionLayout('wyb', LAYOUTS)
  const switcher = <LayoutSwitch options={LAYOUTS} value={layout} onChange={setLayout} />
  return layout === 'window' ? <WybWindow onAsk={onAsk} switcher={switcher} /> : <WybHandOver onAsk={onAsk} switcher={switcher} />
}
