import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cx, still, topOf, watch } from '../../homepage/util.js'
import { bezier } from '../../components/tripEase.js'
import { createStory, restAt } from '../story.js'
import { BOX, C, GO, MSTEP, NAMES, PIN, SPECK_LIST, align, drawDial } from './showMotion.js'
import { SHOWS } from './ShowWindows.jsx'
import '../../components/cantest.css'
import './showit.css'

/* "Show it anything" (Figma 47:4602 light with 47:6035's tabs, 47:7890 dark with 47:9658's). The homepage's planet dial
   (components/CanTest.jsx) with six names: the screen holds while the wheel turns the planet 8 degrees a name, and the name
   on the needle lights a trace into a glimpse of the real product. The dial keeps that section's motion: the same swap,
   trace run and beats, on transform and opacity only.
   - pinned: a stop between two names settles on the nearer one (story.js), so the needle is never left between them.
   - the names are a tablist; a click or an arrow key scrolls the page to that name.
   - reduced motion: the scroll picks the tab, the dial stands on it, panels crossfade in 200 ms.
   - one column: the dial lies on its side above the glimpse; slide it, tap a name or swipe the glimpse.
   Laws: Hick (one thing at a time), Jakob (tabs), Von Restorff (one lit name). */

const NAV = 80, BAND = [64, 858]          // the band from the heading to the lifted cards' feet, centred under the nav
const MX0 = 130, MX1 = 420, PXT = 150     // on its side: how much of the planet shows, and how far a finger moves per name
const easeOut = bezier(0.22, 1, 0.36, 1)
const last = NAMES - 1

const TABS = [
  { id: 'ad', name: 'An ad', line: 'Image, video, post or copy. See how each audience splits and\u00a0what\u00a0the comments would say.', x: 434 },
  { id: 'message', name: 'A message', line: ['Headlines, taglines, claims and emails.', 'See which one to run, and with\u00a0whom.'], x: 492 },
  { id: 'concept', name: 'A concept', line: ['Two to six versions, side by side.', 'Get a recommendation and how sure\u00a0it\u00a0is.'], x: 482 },
  { id: 'price', name: 'A price', line: 'See who would buy, who would want it cheaper, and\u00a0why.', x: 448 },
  { id: 'page', name: 'A page', line: ['Send simulated visitors through a live URL.', 'See where they stall and what to fix\u00a0first.'], x: 446 },
  { id: 'statement', name: 'A statement', line: ['A rebrand, a collab, an announcement.', 'See who rallies and who\u00a0turns.'], x: 506 },
]

const Stops = ({ id, list, ...p }) => <radialGradient id={id} gradientUnits="userSpaceOnUse" {...p}>{list.map(([o, a]) => <stop key={o} offset={o} stopOpacity={a} />)}</radialGradient>
const CORE = [[0, 1], [0.05, 0.935], [0.14, 0.704], [0.26, 0.484], [0.38, 0.33], [0.5, 0.209], [0.62, 0.121], [0.75, 0.055], [0.88, 0.016], [1, 0]]
const GLOW = [[0, 0.66], [0.08, 0.495], [0.2, 0.33], [0.35, 0.198], [0.5, 0.11], [0.65, 0.055], [0.8, 0.016], [1, 0]]
const HAZE = [[0, 0.308], [0.12, 0.176], [0.28, 0.088], [0.45, 0.038], [0.65, 0.011], [1, 0]]

// The lit name's light, remounted each time a name reaches the needle: it runs from the name to the window, flares where it
// lands, then climbs the window's left edge and over its top. On An ad it climbs the front phone and its r60 corner.
function Trace({ tab }) {
  const t = TABS[tab], ad = t.id === 'ad', d = ad ? 'M640 516V396A60 60 0 0 1 700 336H956' : 'M640 516V352A16 16 0 0 1 656 336H1040', g = { cx: 640, cy: 516, r: ad ? 320 : 440 }
  return (
    <div className={cx('ct-run', ad && 'is-ad')} style={{ '--x': t.x, '--to': 640 }}>
      <span className="ct-beam" /><span className="ct-tglow" style={{ left: 600 }} />
      <span className="ct-pop sh-bloom" style={{ left: 634, top: 496 }} /><span className="ct-pop sh-flare" style={{ left: 630, top: 506 }} />
      <svg className="ct-edge sh-edge" width="1440" height="936" fill="none" aria-hidden="true">
        <defs><Stops id="sh-core" list={CORE} {...g} /><Stops id="sh-glow" list={GLOW} {...g} /><Stops id="sh-haze" list={HAZE} {...g} /></defs>
        {[[18, 0.3], [12, 0.4], [7, 0.5]].map(([w, o]) => <path key={w} className="is-far" d={d} stroke="url(#sh-haze)" strokeWidth={w} opacity={o} />)}
        <path className="is-far" d={d} stroke="url(#sh-glow)" strokeWidth="5" opacity="0.4" /><path className="is-far" d={d} stroke="url(#sh-glow)" strokeWidth="3" opacity="0.6" />
        <path className="is-near" d={d} stroke="url(#sh-core)" strokeWidth="1.5" />
      </svg>
      <span className="ct-down is-glow" style={{ left: 638, top: 516, width: 4, height: 160 }} /><span className="ct-down is-core" style={{ left: 639, top: 516, width: 2, height: 160 }} />
    </div>
  )
}

// One name's panel. `place` is on, ahead or behind, which sets where it rests and so which way it moves. Its glimpse plays
// each time the name is reached, once the show box is well in view.
const Panel = memo(function Panel({ i, place, reduced, seen, dark }) {
  const t = TABS[i], [Win, Lift] = SHOWS[t.id], on = place === 'on', p = { play: on && seen && !reduced, armed: !reduced, dark }
  return (
    <div id={`sh-panel-${t.id}`} role="tabpanel" aria-labelledby={`sh-tab-${t.id}`} className={cx('ct-panel', `is-${place}`, `ct-p-${t.id}`)} inert={!on} aria-hidden={!on || undefined}>
      <h3 className="ct-title ct-x">{t.name}</h3>
      <p className="ct-line ct-x">{Array.isArray(t.line) ? t.line.map((l) => <span key={l}>{l} </span>) : t.line}</p>
      <div className="ct-showbox"><div className="ct-show"><div className="ct-x ct-xwin"><Win {...p} /></div><div className="ct-x ct-xlift"><Lift {...p} /></div></div></div>
    </div>
  )
})

export default function ShowIt({ geo, theme }) {
  const { desk, h: V, w: W } = geo, dark = theme === 'dark', stack = !desk
  const root = useRef(null), light = useRef(null), lines = useRef(null), names = useRef([]), box = useRef(null), side = useRef(null)
  const dial = useRef({ arms: [], specks: [] }).current
  const [reduced] = useState(still), [active, setActive] = useState(0), [seen, setSeen] = useState(false), [dir, setDir] = useState(1)
  const now = useRef(0), top = useRef(0), md = useRef({ t: 0, raf: 0, drag: null, dragged: 0 }).current
  const pick = (k) => { if (k === now.current) return; setDir(k > now.current ? 1 : -1); now.current = k; setActive(k) }

  const band = BAND[1] - BAND[0], s = Math.min(1, W / 1440, (V - NAV - 32) / band)
  const ox = Math.round((W - 1440 * s) / 2), oy = Math.round(NAV + (V - NAV - band * s) / 2 - BAND[0] * s)

  // the canvas for the turning lines, at the screen's own sharpness
  useLayoutEffect(() => {
    const k = (stack ? 1 : s) * Math.min(2, window.devicePixelRatio || 1), c = lines.current
    c.width = Math.round(BOX.w * k); c.height = Math.round(BOX.h * k)
    Object.assign(dial, { ctx: c.getContext('2d', { willReadFrequently: true }), dark, k })
    drawDial(dial, stack ? md.t : now.current, stack ? MSTEP : undefined)
  }, [dark, s, stack]) // eslint-disable-line react-hooks/exhaustive-deps

  // the first light waits until the glimpse is on screen
  useEffect(() => {
    if (seen) return
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect() } }, { rootMargin: '0px 0px -30% 0px' })
    io.observe(root.current.querySelector('.is-on .ct-showbox'))
    return () => io.disconnect()
  }, [seen, stack])
  // loops stop off screen; and once the section is near, every glimpse's pictures are decoded while the page is idle
  useEffect(() => watch(root.current, (on) => { if (!root.current) return; if (on) delete root.current.dataset.off; else root.current.dataset.off = '' }), [stack])
  useEffect(() => {
    if (!seen) return
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200)), imgs = [...root.current.querySelectorAll('img')]
    let alive = true
    const next = () => { if (alive && imgs.length) imgs.shift().decode?.().catch(() => {}).finally(() => idle(next)) }
    idle(next)
    return () => { alive = false }
  }, [seen, stack, theme])

  // held screen: each frame reads the page's place and turns the dial
  useEffect(() => {
    if (stack) return
    const el = root.current, sc = el.closest('.hp-root'), story = createStory(GO, { omega: 11 })
    const read = () => { top.current = topOf(el, sc) }
    read()
    const ro = new ResizeObserver(read); ro.observe(sc.firstElementChild)
    let raf = 0, on = false, was = 0, shown = NaN
    const place = (t) => {
      let k = now.current
      if (t > k + 0.54 || t < k - 0.54) k = Math.round(t) // half way through a turn, with a little give so it can't flicker
      if (k !== now.current) pick(k)
      if (t === shown) return
      shown = t
      drawDial(dial, reduced ? k : t)
      if (light.current) light.current.style.opacity = (reduced ? 1 : align(t, k)).toFixed(3)
    }
    const P = (t) => (((sc.__smooth?.at ? sc.__smooth.at(t) : sc.scrollTop) - top.current) / V) * 100
    const frame = (t) => {
      raf = on ? requestAnimationFrame(frame) : 0
      const dt = Math.max(0, Math.min(0.05, (t - was) / 1000)); was = t
      place(reduced ? story.rest(P(t)) : story.tick(P(t), t, dt))
    }
    const off = watch(el, (v) => { on = v; if (on && !raf) { was = performance.now(); raf = requestAnimationFrame(frame) } })
    drawDial(dial, now.current)
    return () => { on = false; cancelAnimationFrame(raf); off(); ro.disconnect() }
  }, [stack, reduced, V, W])

  // one column: the dial turns to the lit name, or follows the finger while it is slid; past the ends it gives, then stops
  const drawM = (t) => drawDial(dial, t, MSTEP)
  const tweenTo = (k) => {
    cancelAnimationFrame(md.raf)
    if (reduced) { md.t = k; drawM(k); return }
    const from = md.t, t0 = performance.now(), dur = Math.min(900, 420 + 200 * Math.abs(k - from))
    const step = (t) => { const u = Math.min(1, Math.max(0, t - t0) / dur); md.t = from + (k - from) * easeOut(u); drawM(md.t); md.raf = u < 1 ? requestAnimationFrame(step) : 0 }
    md.raf = requestAnimationFrame(step)
  }
  useEffect(() => { if (stack && !md.drag) tweenTo(active) }, [active, stack]) // eslint-disable-line react-hooks/exhaustive-deps
  const give = (x) => x / (1 + x * 2.5)
  const down = (e) => { if (e.button > 0) return; cancelAnimationFrame(md.raf); md.drag = { x: e.clientX, t0: md.t, moved: false, id: e.pointerId, trail: [[e.clientX, e.timeStamp]] } }
  const move = (e) => {
    const d = md.drag
    if (!d || e.pointerId !== d.id) return
    const dx = e.clientX - d.x
    if (!d.moved) { if (Math.abs(dx) < 6) return; d.moved = true; e.currentTarget.setPointerCapture?.(e.pointerId) }
    let t = d.t0 - dx / PXT
    if (t < 0) t = -give(-t); else if (t > last) t = last + give(t - last)
    md.t = t; drawM(t)
    d.trail.push([e.clientX, e.timeStamp]); if (d.trail.length > 6) d.trail.shift()
    pick(Math.max(0, Math.min(last, Math.round(t))))
  }
  const up = (e) => {
    const d = md.drag
    if (!d || e.pointerId !== d.id) return
    md.drag = null
    if (!d.moved) { tweenTo(now.current); return }
    md.dragged = performance.now()
    const [ax, at] = d.trail[0], [bx, bt] = d.trail[d.trail.length - 1], v = (bx - ax) / Math.max(16, bt - at) // a flick carries on
    const k = Math.max(0, Math.min(last, Math.round(md.t - (v * 140) / PXT)))
    pick(k); tweenTo(k)
  }
  const swipe = useRef(null)
  const touch = (e) => { const p = e.touches[0]; swipe.current = { x: p.clientX, y: p.clientY } }
  const untouch = (e) => {
    const a = swipe.current, p = e.changedTouches[0]; swipe.current = null
    if (!a || !p) return
    const dx = p.clientX - a.x, dy = p.clientY - a.y
    if (Math.abs(dx) >= 48 && Math.abs(dx) >= Math.abs(dy) * 1.5) pick(Math.max(0, Math.min(last, now.current + (dx < 0 ? 1 : -1))))
  }
  useLayoutEffect(() => {
    if (!stack) return
    const w = box.current.clientWidth, ds = Math.min(1, Math.max(0.78, w / 460))
    side.current.style.transform = `matrix(0, ${ds}, ${ds}, 0, ${(w / 2 - C[1] * ds).toFixed(2)}, ${(-MX0 * ds).toFixed(2)})`
    box.current.style.setProperty('--ds', ds)
    box.current.style.height = `${Math.round((MX1 - MX0) * ds)}px`
    md.t = now.current; drawM(md.t)
    return () => cancelAnimationFrame(md.raf)
  }, [stack, W]) // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (k) => {
    if (stack) { if (performance.now() - md.dragged > 400) pick(k); return }
    const sc = root.current.closest('.hp-root'), y = top.current + (restAt(GO, PIN, k) / 100) * V
    if (sc.__smooth?.to) sc.__smooth.to(y); else sc.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
  }
  const key = (e) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? last : by ? Math.max(0, Math.min(last, now.current + by)) : null
    if (to === null) return
    e.preventDefault(); choose(to); names.current[to]?.focus({ preventScroll: true })
  }

  const head = <h2 id="sh-h" className="hp-h2 sh-h">Show it anything.</h2>
  const dialIn = (
    <>
      <span className="sh-planet"><img src={`/site/show/planet-${dark ? 'd' : 'l'}.webp`} width="307" height="734" alt="" draggable="false" decoding="async" /></span>
      <canvas ref={lines} className="sh-lines" style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }} aria-hidden="true" />
      {SPECK_LIST.map((_, i) => <span key={i} ref={(el) => { dial.specks[i] = el }} className="ct-speck" />)}
      <div className="sh-needle" aria-hidden="true">
        <svg width="340" height="936" fill="none"><defs><linearGradient id="sh-limb" x1="0" y1="457" x2="0" y2="575" gradientUnits="userSpaceOnUse"><stop stopOpacity="0" /><stop offset="0.32" stopOpacity="0.55" /><stop offset="0.5" /><stop offset="0.68" stopOpacity="0.55" /><stop offset="1" stopOpacity="0" /></linearGradient></defs>
          {[[7, 0.16], [4, 0.3], [1.5, 1]].map(([w, o]) => <path key={w} className={w < 2 ? 'is-near' : 'is-far'} d="M295.200 457.500A360 360 0 0 1 295.200 574.500" stroke="url(#sh-limb)" strokeWidth={w} opacity={o} />)}
        </svg>
        <span className="sh-bloom" style={{ left: 294, top: 496 }} /><span className="sh-flare" style={{ left: 300, top: 506, transform: 'scaleX(-1)' }} /><span className="ct-nglow" /><span className="ct-nbeam" />
      </div>
      <div className="ct-names" role="tablist" aria-label="What you can show it" aria-orientation={stack ? 'horizontal' : 'vertical'} style={{ left: C[0], top: C[1] }}>
        {TABS.map((t, k) => (
          <div key={t.id} ref={(el) => { dial.arms[k] = el }} className="ct-arm">
            <button ref={(el) => { names.current[k] = el }} type="button" role="tab" id={`sh-tab-${t.id}`} aria-controls={`sh-panel-${t.id}`} aria-selected={k === active} tabIndex={k === active ? 0 : -1}
              className={cx('ct-name', `is-d${Math.min(4, Math.abs(k - active))}`, k === active && 'is-on')} onClick={() => choose(k)} onKeyDown={key}>{t.name}</button>
          </div>
        ))}
      </div>
    </>
  )
  const panels = TABS.map((t, i) => <Panel key={t.id} i={i} place={i === active ? 'on' : i > active ? 'ahead' : 'behind'} reduced={reduced} seen={seen} dark={dark} />)
  const cls = cx('hp-sec sh ct-root', stack ? 'is-stack' : 'is-pin', reduced && 'is-still')

  if (stack) {
    const cw = Math.min(720, W - 40)
    return (
      <section ref={root} className={cls} aria-labelledby="sh-h">
        <div className={cx('sh-col', cw < 560 && 'is-narrow')} style={{ width: cw, '--vis': `${cw}px` }}>
          {head}
          <div ref={box} className="ct-mdialbox" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className="ct-mdialclip"><div ref={side} className="ct-dial ct-mdial">{dialIn}</div></div>
            {seen && <div key={active} className={cx('ct-mray', TABS[active].id === 'ad' && 'is-ad')} aria-hidden="true"><span className="ct-mray-line" /><span className="ct-mray-glow" /><span className="ct-mray-land" /><span className="ct-mray-edge" /></div>}
          </div>
          <div className={cx('ct-mpanels', dir < 0 ? 'is-back' : 'is-fwd')} onTouchStart={touch} onTouchEnd={untouch}>{panels}</div>
        </div>
      </section>
    )
  }
  return (
    <section ref={root} className={cls} aria-labelledby="sh-h" style={{ height: Math.round(V * (1 + PIN / 100)) }}>
      <div className="sh-pin" style={{ height: V }}>
        <div className="ct-stage sh-stage" style={{ zoom: s, left: ox / s, top: oy / s, '--ct-dx': `${(-ox / s).toFixed(2)}px` }}>
          <div className="ct-dial" style={{ transform: `translateX(${(-ox / s).toFixed(2)}px)` }}>{dialIn}</div>
          {head}{panels}
          <div ref={light} className="ct-light" aria-hidden="true">{seen && <Trace key={active} tab={active} />}</div>
        </div>
      </div>
    </section>
  )
}
