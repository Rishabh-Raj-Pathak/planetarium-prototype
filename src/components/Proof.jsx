import { memo, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './proof.css'
import { AskCta } from './AudiencesRoom.jsx'
import { A, ART, ASSET, B, C, CAPTION_AT, CHAPTERS, CTA, HEADING, LAYERS, SUBHEAD } from './proofData.js'
import { drawCometsStill, startProof } from './proofMotion.js'

/* "Called before the answers came in", the landing section after "A crowd, never a person" (Figma website file,
   Desktop - 1 frame 677:177, chapter frames and motion notes in section 684:177, Dec 3). After the crowd the visitor
   asks: fine, but is it right? The answer is three public checks, each shown with its misses: 1,500 A/B tests called
   before the results (A), Amazon's October sale forecast a week ahead (B), and six AI models asked the same question (C).

   One 1440x900 stage, centred and scaled down to fit (never up). The chapters autoplay, 7 s each, and a click jumps
   (proofMotion.js). Under 760 wide: the three chapters stacked at their end states. */

const cx = (...c) => c.filter(Boolean).join(' ')
const pos = (x, y, w, h) => ({ left: x, top: y, ...(w != null ? { width: w } : null), ...(h != null ? { height: h } : null) })
const box = ([x, y, w, h]) => pos(x, y, w, h)
const F = 56 // a strand's window: its soft right edge

function Img({ f, style, k, className }) {
  return <img className={cx('pf-img', className)} data-k={k} alt="" src={ASSET(f)} style={style} draggable="false" decoding="async" />
}

/* ---- the three pictures, in 1440x900 frame px. `live` adds what only the motion uses. */
function SceneA({ live }) {
  return (
    <>
      <div className="pf-art">
        {live && (
          <div className="pf-live" data-k="live">
            <Img f="a-haze.webp" k="haze" style={box(LAYERS.aHaze)} />
            <Img f="a-line.webp" k="line" style={box(LAYERS.aLine)} />
            <canvas className="pf-dots" data-k="dots" style={box([ART.x, ART.y, ART.w, ART.h])} />
          </div>
        )}
        <Img f="a-full.webp" k="full" className="pf-full" style={box([ART.x, ART.y, ART.w, ART.h])} />
      </div>
      <p className="pf-ann is-lit" data-k="lineLabel" style={pos(A.lineLabel.x, A.lineLabel.y)}>{A.lineLabel.text}</p>
      {A.tags.map((t) => <span key={t.key} className={`pf-tag is-${t.key}`} data-k={`tag-${t.key}`} style={pos(t.x, t.y)}>{t.text}</span>)}
      <p className="pf-ann" data-k="less" style={pos(A.less.x, A.less.y)}>{A.less.text}</p>
      <p className="pf-ann" data-k="more" style={{ right: 1440 - A.more.right, top: A.more.y }}>{A.more.text}</p>
      <i className="pf-axis" data-k="axis" style={pos(A.axis.x, A.axis.y, A.axis.w)} />
    </>
  )
}

function SceneB({ live }) {
  return (
    <>
      <div className="pf-art">
        <Img f="b-band.webp" k="band" style={box(LAYERS.bBand)} />
        {LAYERS.bLanes.map(([x, y, w, h], i) => (
          <div key={i} className="pf-win" data-k="lane" style={pos(x, y, w + F, h)}>
            <Img f={`b-lane${i}.webp`} style={pos(0, 0, w, h)} />
          </div>
        ))}
        <Img f="b-node.webp" k="node" style={{ ...box(LAYERS.bNode), transformOrigin: `${B.node[0] - LAYERS.bNode[0]}px ${B.node[1] - LAYERS.bNode[1]}px` }} />
        {live && B.lanes.map((y) => <i key={y} className="pf-bhead" data-k="bhead" />)}
      </div>
      {B.lanes.map((_, i) => <i key={i} className="pf-mark" data-k="mark" style={pos(B.mark.x, B.mark.y + i * B.mark.step)} />)}
      {B.measures.map((m, i) => (
        <div key={m.label} className="pf-measure" data-k="measure" style={pos(B.measureAt.x, B.measureAt.y + i * B.mark.step)}>
          <p className="pf-ann">{m.label}</p>
          <p className="pf-vals">
            <span className="pf-v">{m.real}</span>
            <span>real,</span>
            <span className="pf-v">{m.forecast}</span>
            <span>forecast</span>
          </p>
        </div>
      ))}
      {B.times.map((t) => <p key={t.key} className={cx('pf-ann', t.lit && 'is-lit')} data-k={`time-${t.key}`} style={pos(t.x, t.y)}>{t.text}</p>)}
    </>
  )
}

function SceneC({ live }) {
  const stillRef = useRef(null)
  // the stacked view draws the comets where the frame has them, once, at its own scale
  useLayoutEffect(() => {
    if (live) return
    const cv = stillRef.current
    if (!cv) return
    const draw = () => drawCometsStill(cv, Math.min(2, (window.devicePixelRatio || 1) * (cv.getBoundingClientRect().width / C.box.w || 1)))
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(cv.closest('.pf-sview') || cv)
    return () => ro.disconnect()
  }, [live])
  const origin = (x, y) => `${C.cx - x}px ${C.cy - y}px`
  return (
    <>
      <div className="pf-art">
        {LAYERS.cRings.map((r, i) => <Img key={i} f={`c-ring${i}.webp`} k="ring" style={{ ...box(r), transformOrigin: origin(r[0], r[1]) }} />)}
        <Img f="c-core.webp" k="core" style={{ ...box(LAYERS.cCore), transformOrigin: origin(LAYERS.cCore[0], LAYERS.cCore[1]) }} />
        <canvas ref={live ? undefined : stillRef} className="pf-comets" data-k="comets" style={pos(C.box.x, C.box.y, C.box.w, C.box.h)} />
      </div>
      <p className="pf-ann" data-k="coreLabel" style={pos(C.core.x, C.core.y)}>{C.core.text}</p>
      {C.models.map((m) => (
        <p key={m.name} className={cx('pf-model', m.me && 'is-me')} data-k="model" style={pos(m.label[0], m.label[1])}>
          <span>{m.name}</span>
          <span className="pf-err">{m.error}</span>
        </p>
      ))}
    </>
  )
}

const SCENES = [SceneA, SceneB, SceneC]

function Scene({ i, live }) {
  const S = SCENES[i]
  return (
    <div className="pf-ch" data-ch={i} aria-hidden>
      <S live={live} />
      <p className="pf-ann" data-k="cap" style={pos(CAPTION_AT.x, CAPTION_AT.y)}>{CHAPTERS[i].caption}</p>
    </div>
  )
}

/* what each picture shows, for screen readers (the pictures themselves are hidden from them) */
const SR = [
  [...A.tags.map((t) => t.text), CHAPTERS[0].caption],
  [...B.measures.map((m) => `${m.label}: ${m.real} real, ${m.forecast} forecast`), CHAPTERS[1].caption],
  [C.core.text, ...C.models.map((m) => `${m.name}: ${m.error} error`), CHAPTERS[2].caption],
]

function Stat({ c }) {
  return (
    <>
      <div className="pf-stat">
        <p className="pf-num">{c.number}</p>
        <p className="pf-mean">{c.meaning}</p>
      </div>
      <p className="pf-src">{c.source}</p>
    </>
  )
}

/* under 760 wide: a chapter's picture at its end state, the frame's x 540 to 1440 and y 160 to 800 (everything the
   pictures hold, so nothing is cut) scaled to the column */
const VIEW = { x: 540, y: 160, w: 900, h: 640 }
function StackView({ i }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => el.style.setProperty('--k', String(el.clientWidth / VIEW.w))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="pf-sview" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }} aria-hidden>
      <div className="pf-sview-in">
        <div className="pf-sview-at" style={{ transform: `translate(${-VIEW.x}px, ${-VIEW.y}px)` }}>
          <Scene i={i} live={false} />
        </div>
      </div>
    </div>
  )
}

/* the stage's fit: scale s (never up), its place in the section, the section's height */
function measureFit(el) {
  const W = el.parentElement?.clientWidth || window.innerWidth
  const V = el.closest('.hm-root')?.clientHeight || window.innerHeight
  const s = Math.min(1, W / 1440, V / 900)
  const h = Math.max(900 * s, Math.min(V, 900 * s * 1.2))
  return { s, x: Math.round((W - 1440 * s) / 2), y: Math.round((h - 900 * s) / 2), h: Math.round(h), stack: W < 760 }
}

/* memo: Home re-renders on its own state (the composer, the scroll); nothing here depends on it */
export default memo(function Proof({ onAsk }) {
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const ctl = useRef(null)
  const panelsRef = useRef([])
  const tabsRef = useRef([])
  const [fit, setFit] = useState(null)
  const [cur, setCur] = useState(0)
  const [hs, setHs] = useState(null)
  const [glide, setGlide] = useState(false)

  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setFit((f) => {
      const n = measureFit(el)
      return f && f.s === n.s && f.x === n.x && f.y === n.y && f.h === n.h && f.stack === n.stack ? f : n
    })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el.parentElement)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  const stack = !!fit?.stack
  const ready = !!fit && !stack

  useEffect(() => {
    if (!ready) return
    const c = startProof({ root: rootRef.current, stage: stageRef.current, onChapter: setCur })
    ctl.current = c
    return () => { c.destroy(); ctl.current = null; setCur(0) }
  }, [ready])

  useEffect(() => { if (ready) ctl.current?.layout(fit.s) }, [ready, fit])

  // the chapter copies share one cell; the CTA glides to sit 40 under the current one
  useLayoutEffect(() => {
    if (!ready) return
    const els = panelsRef.current.filter(Boolean)
    const read = () => setHs((p) => { const n = els.map((e) => e.offsetHeight); return p && p.every((v, i) => v === n[i]) ? p : n })
    read()
    // it glides from the next frame on (not into its first place)
    const raf = requestAnimationFrame(() => setGlide(true))
    const ro = new ResizeObserver(read)
    els.forEach((e) => ro.observe(e))
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [ready])

  const pick = useCallback((i) => ctl.current?.go(i, { user: true }), [])
  const onKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? CHAPTERS.length - 1 : d ? (cur + d + CHAPTERS.length) % CHAPTERS.length : -1
    if (to < 0) return
    e.preventDefault()
    pick(to)
    tabsRef.current[to]?.focus()
  }

  if (stack) {
    return (
      <section ref={rootRef} className="pf-root is-stack" aria-labelledby={`${uid}h`}>
        <div className="pf-copy">
          <h2 id={`${uid}h`} className="pf-h">{HEADING}</h2>
          <p className="pf-sub">{SUBHEAD}</p>
        </div>
        {CHAPTERS.map((c, i) => (
          <div key={c.id} className="pf-sstop">
            <h3 className="pf-slabel">{c.label}</h3>
            <div className="pf-panel">
              <Stat c={c} />
            </div>
            <StackView i={i} />
            <p className="pf-scap">{c.caption}</p>
            <ul className="pf-sr">{SR[i].map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        ))}
        <AskCta className="pf-cta" onAsk={onAsk} links={false} label={CTA} />
      </section>
    )
  }

  const hMax = hs ? Math.max(...hs) : 0
  const lift = hs ? hs[cur] - hMax : 0
  return (
    <section
      ref={rootRef}
      className="pf-root"
      aria-labelledby={`${uid}h`}
      style={fit ? { height: fit.h, backgroundSize: `${1280 * fit.s}px ${900 * fit.s}px`, backgroundPosition: `${fit.x}px ${fit.y}px` } : undefined}
    >
      <div ref={stageRef} className="pf-stage" style={fit ? { transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.s})` } : { visibility: 'hidden' }}>
        {/* the picture; what moves on it is proofMotion's. The empty box under it takes the hover. */}
        <div className="pf-viz" data-hover style={box([ART.x, ART.y, ART.w, ART.h])} />
        {[0, 1, 2].map((i) => <Scene key={i} i={i} live />)}

        {/* the left column (80, 96): heading and sub, the chapters, the current chapter's copy, the way in */}
        <div className="pf-left">
          <div className="pf-copy">
            <h2 id={`${uid}h`} className="pf-h">{HEADING}</h2>
            <p className="pf-sub">{SUBHEAD}</p>
          </div>
          <div className="pf-tabs" role="tablist" aria-label="Checks" data-hover onKeyDown={onKey}>
            {CHAPTERS.map((c, i) => (
              <button
                key={c.id}
                ref={(el) => { tabsRef.current[i] = el }}
                type="button"
                role="tab"
                id={`${uid}t${i}`}
                aria-selected={i === cur}
                aria-controls={`${uid}p${i}`}
                tabIndex={i === cur ? 0 : -1}
                className={cx('pf-tab', i === cur && 'is-on')}
                style={{ width: c.w }}
                onClick={() => pick(i)}
              >
                <span className="pf-tab-l">{c.label}</span>
                <span className="pf-track" aria-hidden><i className="pf-fill" /></span>
              </button>
            ))}
          </div>
          <div className="pf-cell">
            {CHAPTERS.map((c, i) => (
              <div
                key={c.id}
                ref={(el) => { panelsRef.current[i] = el }}
                role="tabpanel"
                id={`${uid}p${i}`}
                aria-labelledby={`${uid}t${i}`}
                aria-hidden={i !== cur}
                className={cx('pf-panel', i === cur && 'is-on')}
              >
                <Stat c={c} />
                <ul className="pf-sr">{SR[i].map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            ))}
          </div>
          <div className={cx('pf-cta-at', glide && 'is-glide')} style={{ transform: `translate3d(0, ${lift}px, 0)` }}>
            <AskCta className="pf-cta" onAsk={onAsk} links={false} label={CTA} />
          </div>
        </div>
      </div>
    </section>
  )
})
