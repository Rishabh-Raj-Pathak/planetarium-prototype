import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './what-you-get-back.css'
import { STUDIES } from './wybData.js'
import { Mark } from './AudiencesRoom.jsx'
import { startStarSky } from './homeStars.js'
import { still, rng } from './audiencesData.js'

/* "What you get back", Figma 285:2 (layout 2) + states 289:2 / 289:480 / 289:958 + motion keyframes 292:2 / 292:642.
   Every square is a person. Before a study plays they are faint stars over the stage; when it plays they fall
   and sort themselves into what they answered, then Planetarium's call lands and one of them speaks. The next
   study re-sorts the same crowd (on the website test only 20 of them visit; the rest go back to the sky).
   Desktop: the section pins and the scroll walks through the four studies (giga.ai's sticky story, Sid Nov 24).
   Phones, short screens, reduced motion: no pin, the tabs switch it (autoplay until someone picks one).
   Motion: transform + opacity only, Web Animations with pre-sampled paths, interruptible (commitStyles). */

const N = 100
const BASE = 12 // a person is a 12px square; a star is the same square at 2px
const W = 640, H = 622 // the stage, Figma 285:128
const DWELL = 9600 // autoplay: ms per study
const STEP_VH = 0.72 // pinned: scroll per study, in screens

// cubic-bezier as a function (animation.md 5.4), for pre-sampled flights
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

// where each person waits in the sky: a band over the stage, mostly above the answers
const HOMES = (() => {
  const r = rng(53)
  return Array.from({ length: N }, () => ({ x: Math.round(8 + r() * 620), y: Math.round(88 + r() * 300), o: 0.22 + r() * 0.42 }))
})()
// a different shuffle per study, so the crowd really re-sorts (the same person can pick B, then not buy)
const ORDER = STUDIES.map((s, k) => {
  const r = rng(101 + k * 7)
  return Array.from({ length: N }, (_, i) => i).sort(() => r() - 0.5)
})

function offsetIn(el, anc) {
  let x = 0, y = 0
  while (el && el !== anc) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent }
  return { x, y }
}

/* slots for a study, in stage px: one per person who answers, with the group it belongs to and when it should land
   (piles fill from the bottom, left pile first; tracks fill left to right) */
function slotsFor(study, stage) {
  const f = study.field, out = []
  const r = rng(7 + study.id.length * 13)
  if (f.kind === 'piles') {
    f.cols.forEach((c, g) => {
      const box = stage.querySelector(`[data-pile="${g}"]`)
      if (!box) return
      const o = offsetIn(box, stage)
      for (let i = 0; i < c.n; i++) {
        const row = Math.floor(i / f.per)
        out.push({ x: o.x + (i % f.per) * f.step, y: o.y + f.h - f.cell - row * f.step, s: f.cell / BASE, tone: c.tone, g, delay: g * 110 + row * 58 + r() * 150 })
      }
    })
  } else {
    f.rows.forEach((v, g) => {
      const box = stage.querySelector(`[data-track="${g}"]`)
      if (!box) return
      const o = offsetIn(box, stage)
      for (let i = 0; i < v.n; i++) {
        const col = Math.floor(i / 4)
        out.push({ x: o.x + col * 16, y: o.y + 48 - (i % 4) * 16, s: 1, tone: v.lead ? 'blue' : 'muted', g, delay: g * 90 + col * 24 + r() * 110 })
      }
    })
  }
  return out
}

function PinSky({ hostRef }) {
  return <div ref={hostRef} className="wb-sky" aria-hidden />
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

function Field({ study, hover, setHover }) {
  const f = study.field
  const on = (g) => ({ onPointerEnter: (e) => { if (e.pointerType !== 'touch') setHover(g) }, onPointerLeave: () => setHover(null) })
  return (
    <div className="wb-field">
      <div className="wb-field-head">
        <span>{f.label}</span>
        <span className="wb-mono">{f.scale}</span>
      </div>
      {f.kind === 'piles' ? (
        <>
          <div className="wb-piles">
            {f.cols.map((c, g) => (
              <div key={c.label} className={`wb-col ${hover === g ? 'is-hover' : ''}`} {...on(g)}>
                <div className="wb-pile" data-pile={g} style={{ width: f.per * f.step - 4, height: f.h }}>
                  {c.n === 0 && <span className="wb-nobody" style={{ width: f.cell, height: f.cell }} />}
                </div>
                <div className="wb-col-words">
                  <span className="wb-value-row">
                    <span className="wb-value" data-wb-count={g}>0{f.unit === '%' ? '%' : ''}</span>
                    {f.unit !== '%' && <span className="wb-of">{f.unit}</span>}
                  </span>
                  <span className="wb-answer">{c.label}</span>
                </div>
              </div>
            ))}
          </div>
          {f.totals && (
            <div className="wb-totals">
              {f.totals.map((t) => (
                <div key={t.l} className={`wb-total is-${t.tone}`}>
                  <i className="wb-bracket" />
                  <span className="wb-total-row"><span className="wb-total-v">{t.v}</span><span className="wb-muted">{t.l}</span></span>
                  {t.sub && <span className="wb-total-sub"><span className="wb-bright">{t.sub[0]}</span><span className="wb-muted">{t.sub[1]}</span></span>}
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="wb-versions">
          {f.rows.map((v, g) => (
            <div key={v.id} className={`wb-version ${hover === g ? 'is-hover' : ''}`} {...on(g)}>
              <div className="wb-ad">
                <span className="wb-mono">In a social feed</span>
                <span className="wb-ad-copy">{v.copy}</span>
              </div>
              <div className="wb-picked">
                <span className="wb-value-row">
                  <span className="wb-value" data-wb-count={g}>0%</span>
                  <span className="wb-muted wb-version-id">Version {v.id}</span>
                </span>
                <div className="wb-track" data-track={g}>
                  {Array.from({ length: 100 }, (_, i) => <i key={i} style={{ left: Math.floor(i / 4) * 16, top: 48 - (i % 4) * 16 }} />)}
                </div>
              </div>
            </div>
          ))}
          {/* a version needs 68% (17 columns of 4) to be called the winner */}
          <div className="wb-win" style={{ left: 240 + (f.win / 4) * 16 - 2 }} aria-hidden>
            <i />
            <span className="wb-mono">{f.win}% to call a winner</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function WhatYouGetBack({ onAsk }) {
  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const skyRef = useRef(null)
  const people = useRef([])
  const timers = useRef([])
  const want = useRef(-1)
  const userPicked = useRef(false)
  const countRaf = useRef(0)
  const [shown, setShown] = useState(-1) // study on the stage (-1: nobody has asked yet, people are stars)
  const [phase, setPhase] = useState(0) // -1 leaving, 0 idle, 1 asked, 2 call, 3 voice
  const [hover, setHover] = useState(null)
  const [mode, setMode] = useState({ pinned: false, wide: true, s: 1 })
  const modeRef = useRef(mode)
  modeRef.current = mode
  const shownRef = useRef(shown)
  shownRef.current = shown
  const progRefs = useRef([])

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }

  /* ---- the people: one canvas, 100 squares. (A DOM square with three Web Animations each ran at ~36 fps with
     300 ms hitches on every re-sort; the page's stars learned the same lesson, Nov 23.) A person holds its resting
     pose; `fl` is the flight in progress, sampled every frame, so a new flight starts from wherever it is. ---- */
  const cvRef = useRef(null)
  const draw = useRef({ raf: 0, dpr: 1, dim: [1, 1, 1, 1], hover: null })

  const pose = (p, now) => {
    const f = p.fl
    if (!f) return p
    const u = (now - f.t0) / f.dur
    if (u <= 0) return { x: f.x0, y: f.y0, s: f.s0, sig: f.g0, b: f.b0, tone: f.tone0 }
    if (u >= 1) { p.fl = null; return p }
    const e = travel(u), k = 1 - e
    const both = Math.min(f.g0, f.g1) // changing its answer: it turns back into a star on the way
    return {
      x: k * k * f.x0 + 2 * k * e * f.cx + e * e * p.x,
      y: k * k * f.y0 + 2 * k * e * f.cy + e * e * p.y,
      s: lerp(f.s0, p.s, smooth(0.15, 0.95, e)) * (1 - 0.5 * both * Math.sin(Math.PI * e)),
      sig: f.g0 * (1 - smooth(0.04, 0.4, e)) + f.g1 * smooth(0.6, 0.96, e),
      b: lerp(f.b0, p.b, e) + 0.3 * both * Math.sin(Math.PI * e),
      tone: e < 0.5 ? f.tone0 : p.tone,
    }
  }
  /* one flight from the current pose to the target (x, y, s, sig: 1 landed in its answer colour / 0 a star, b: the
     star's brightness, tone), along a gentle arc: it lifts a little, travels, and settles into place */
  const fly = (p, t, delay, dur, now) => {
    const c = pose(p, now)
    const x0 = c.x, y0 = c.y
    const lift = 26 + ((Math.round(x0) * 7 + Math.round(y0) * 3) % 30)
    p.fl = { t0: now + delay, dur, x0, y0, s0: c.s, g0: c.sig, b0: c.b, tone0: c.tone, g1: t.sig, cx: lerp(x0, t.x, 0.35), cy: Math.min(y0, t.y) - lift }
    Object.assign(p, { x: t.x, y: t.y, s: t.s, sig: t.sig, b: t.b, tone: t.tone || p.tone })
  }
  const TONES = { green: ['75,214,154', 1], 'green-line': ['75,214,154', 0], orange: ['255,153,84', 1], 'orange-line': ['255,153,84', 0], blue: ['94,171,255', 1], muted: ['255,255,255', 0.36], indigo: ['124,131,255', 1], grey: ['255,255,255', 0.24] }
  const shape = (ctx, x, y, w, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, w, r); else ctx.rect(x, y, w, w) }
  const paint = (now) => {
    const cv = cvRef.current
    if (!cv) return false
    const d = draw.current, ctx = cv.getContext('2d')
    ctx.setTransform(d.dpr, 0, 0, d.dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    let busy = false
    // hover an answer: everyone else dims (eased, ~120 ms)
    for (let g = 0; g < 4; g++) {
      const to = d.hover === null || d.hover === g ? 1 : 0.24
      d.dim[g] += (to - d.dim[g]) * 0.24
      if (Math.abs(to - d.dim[g]) > 0.01) busy = true; else d.dim[g] = to
    }
    for (const p of people.current) {
      const q = pose(p, now)
      if (p.fl) busy = true
      const a = p.g >= 0 ? d.dim[p.g] : d.hover === null ? 1 : 0.24
      const w = q.s * BASE
      const x = p.fl ? q.x : Math.round(q.x), y = p.fl ? q.y : Math.round(q.y)
      const sa = (1 - q.sig) * q.b * a
      if (sa > 0.004) { ctx.globalAlpha = Math.min(1, sa); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, w) }
      if (q.sig > 0.004) {
        const [rgb, solid] = TONES[q.tone] || TONES.muted
        const r = (p.big ? 0.2 : 1 / 6) * w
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
  // the frame loop runs only while something moves
  const kick = () => {
    const d = draw.current
    if (d.raf) return
    const loop = (now) => { d.raf = 0; if (paint(now)) d.raf = requestAnimationFrame(loop) }
    d.raf = requestAnimationFrame(loop)
  }

  useLayoutEffect(() => {
    people.current = HOMES.map((h) => ({ x: h.x, y: h.y, s: 2 / BASE, sig: 0, b: h.o, tone: 'muted', g: -1, big: false, fl: null }))
    const cv = cvRef.current
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      draw.current.dpr = dpr
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      paint(performance.now())
    }
    size()
    const mq = window.matchMedia?.(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    mq?.addEventListener?.('change', size)
    return () => { mq?.removeEventListener?.('change', size); cancelAnimationFrame(draw.current.raf); draw.current.raf = 0 }
  }, [])
  useEffect(() => { draw.current.hover = hover; kick() }, [hover])

  // the answers are in: count each group's squares as they land (DOM text, no re-render)
  const countUp = (stage, groups, unit) => {
    cancelAnimationFrame(countRaf.current)
    const els = groups.map((_, g) => stage.querySelector(`[data-wb-count="${g}"]`))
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

  /* play the study now on the stage: measure its slots, send each person to theirs (or back to the sky) */
  const launch = useCallback(() => {
    const k = shownRef.current, stage = stageRef.current
    if (k < 0 || !stage) return
    const study = STUDIES[k]
    const slots = slotsFor(study, stage)
    const order = ORDER[k]
    const calm = still()
    const r = rng(900 + k)
    const groups = (study.field.kind === 'piles' ? study.field.cols : study.field.rows).map(() => [])
    let end = 0
    const now = performance.now()
    order.forEach((pi, j) => {
      const p = people.current[pi]
      if (!p) return
      const slot = slots[j]
      if (slot) {
        const t = { x: slot.x, y: slot.y, s: slot.s, sig: 1, b: 0.9, tone: slot.tone }
        p.g = slot.g
        p.big = slot.s > 1
        if (calm) { p.fl = null; Object.assign(p, t); groups[slot.g].push(0) }
        else {
          const dur = 940 + r() * 280
          fly(p, t, slot.delay, dur, now)
          groups[slot.g].push(slot.delay + dur * 0.92)
          end = Math.max(end, slot.delay + dur)
        }
      } else {
        // not part of this study: back to the sky (the website only had 20 visitors; the rest fade out)
        const h = HOMES[pi]
        const t = { x: h.x, y: h.y, s: 2 / BASE, sig: 0, b: study.field.unit === '%' ? h.o : 0 }
        p.g = -1
        if (calm) { p.fl = null; Object.assign(p, t) }
        else if (p.fl || p.sig > 0.01 || Math.abs(p.b - t.b) > 0.01 || p.x !== h.x || p.y !== h.y) fly(p, t, r() * 240, 820 + r() * 260, now)
      }
    })
    if (calm) paint(now); else kick()
    countUp(stage, groups.map((g) => g.sort((a, b) => a - b)), study.field.unit)
    clearTimers()
    if (calm) { setPhase(3); return }
    later(() => setPhase(2), Math.max(900, end * 0.66))
    later(() => setPhase(3), Math.max(1300, end * 0.66 + 520))
  }, [])

  useLayoutEffect(() => { if (phase === 1) launch() }, [shown, phase, launch])

  // switch to study k: the words leave (160 ms, accelerating), then the new ones arrive and the crowd re-sorts
  const go = useCallback((k) => {
    if (k === want.current) return
    want.current = k
    clearTimers()
    setHover(null)
    if (shownRef.current < 0 || still()) { setShown(k); setPhase(1); return }
    setPhase(-1)
    later(() => { setShown(k); setPhase(1) }, 180)
  }, [])

  // ---- layout mode: pinned (desktop) or not; scale to fit ------------------------------------------------------
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      const scroller = root.closest('.hm-root')
      const vw = scroller ? scroller.clientWidth : window.innerWidth
      const vh = scroller ? scroller.clientHeight : window.innerHeight
      const wide = vw >= 1100
      const pinned = wide && vh >= 640 && !still() && !!root.closest('.hm-root:not(.is-phone)')
      const s = wide ? Math.min(1, (vh - 72 - 40) / H, (vw - 48) / 1120) : Math.min(1, (Math.min(vw, 672) - 32) / W)
      setMode((m) => (m.pinned === pinned && m.wide === wide && m.vh === vh && Math.abs(m.s - s) < 0.001 ? m : { pinned, wide, s: Math.max(0.5, s), vh }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root.closest('.hm-root') || document.documentElement)
    return () => ro.disconnect()
  }, [])

  // pinned: the scroll through the section walks the four studies; the active tab's line shows how far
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
      if (top < vh * 0.45) {
        const k = Math.min(3, Math.floor(p * 3.999))
        go(k)
        const bar = progRefs.current[k]
        if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0.04, p * 4 - k)).toFixed(3)})`
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    read()
    return () => { scroller.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [mode.pinned, go])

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
      // scroll to that study's stretch of the pin; the scroll listener does the rest
      const root = rootRef.current, scroller = root.closest('.hm-root')
      const vh = scroller.clientHeight
      const at = root.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      scroller.scrollTo({ top: Math.round(at + ((k + 0.02) / 4) * (root.offsetHeight - vh)), behavior: 'smooth' })
      return
    }
    userPicked.current = true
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
  const stepPx = mode.vh ? Math.round(mode.vh * STEP_VH) : 0
  const ROW = 57, OPEN = 190 // rail rows, Figma 236:3 / 236:16

  return (
    <section
      ref={rootRef}
      className={`wb-root is-clear ${mode.pinned ? 'is-pinned' : ''} ${mode.wide ? 'is-wide' : 'is-narrow'}`}
      style={mode.pinned ? { height: mode.vh + 3 * stepPx } : undefined}
    >
      <div className="wb-pin">
        <PinSky hostRef={skyRef} />
        <div className="wb-frame">
          <div className="wb-inner" style={{ '--wb-s': mode.s }}>
            <div className="wb-story">
              <header className="wb-header">
                <h2 className="wb-heading">What you get back</h2>
                <p className="wb-subhead">Four real studies and what came back from&nbsp;each. Pick what you would&nbsp;bring.</p>
              </header>
              <div className="wb-rail" role="tablist" aria-label="Studies">
                {STUDIES.map((s, i) => {
                  const y = i <= active ? i * ROW : OPEN + (i - 1) * ROW
                  const on = i === active
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      className={`wb-tab ${on ? 'is-on' : ''} ${i === active + 1 ? 'is-after' : ''}`}
                      style={{ transform: `translateY(${y}px)` }}
                      onClick={() => pick(i)}
                    >
                      <span className="wb-tab-line" />
                      <span className="wb-tab-name">
                        <span className="wb-tab-small">{s.tab}</span>
                        <span className="wb-tab-big">{s.tab}</span>
                      </span>
                      <span className="wb-tab-more">
                        <span className="wb-give"><span className="wb-mono wb-muted">You give it</span><span>{s.give}</span></span>
                        <span className="wb-give wb-get"><span className="wb-mono wb-muted">You get back</span><span>{s.get}</span></span>
                      </span>
                      <span className="wb-tab-track">
                        <span key={mode.pinned ? 'pin' : `t${shown}`} ref={(el) => { progRefs.current[i] = el }} className={`wb-tab-prog ${!mode.pinned && on && shown >= 0 && !userPicked.current ? 'is-timed' : ''}`} />
                      </span>
                    </button>
                  )
                })}
                <span className="wb-rail-end" style={{ transform: `translateY(${OPEN + 3 * ROW}px)` }} />
              </div>
            </div>

            <div className="wb-stage-fit" style={!mode.wide ? { height: H * mode.s } : undefined}>
              <div
                ref={stageRef}
                className="wb-stage"
                data-phase={phase}
                data-hover={hover === null ? undefined : hover}
                style={!mode.wide ? { transform: `scale(${mode.s})` } : undefined}
              >
                <canvas ref={cvRef} className="wb-people" aria-hidden />

                <div className="wb-flow" key={shown}>
                  <div className="wb-ask">
                    <div className="wb-bubble"><span className="wb-muted">You</span><span className="wb-question">{study.question}</span></div>
                    <div className="wb-meta">{study.meta.map(([t, v], i) => <span key={i} className={v ? 'wb-bright' : 'wb-muted'}>{t}</span>)}</div>
                  </div>
                  <div className="wb-call">
                    <div className="wb-rec"><Mark size={16} op={1} /><span className="wb-rec-label">{study.label}</span><span className="wb-conf">{study.confidence}</span></div>
                    <h3 className="wb-headline">{study.headline}</h3>
                    <p className="wb-why">{study.why}</p>
                  </div>
                  <Field study={study} hover={hover} setHover={setHover} />
                </div>

                <figure className="wb-voice" key={`v${shown}`}>
                  <figcaption className="wb-voice-who">
                    <span style={{ color: study.voice.outcome ? '#9e9e9e' : study.voice.tint }}>{study.voice.group}</span>
                    {study.voice.outcome && <span style={{ color: study.voice.outcome[1] }}>{study.voice.outcome[0]}</span>}
                  </figcaption>
                  <blockquote>“{study.voice.quote}”</blockquote>
                </figure>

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
    </section>
  )
}
