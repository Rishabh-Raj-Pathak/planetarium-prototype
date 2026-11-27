import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './getback.css'
import { AskCta } from './AudiencesRoom.jsx'
import { TABS, SKY, DONUT_STARS, ASSET } from './getbackData.js'
import { playScene, exitScene, startTether, still, EASE } from './getbackMotion.js'

/* "What you get back", the landing page's third section. Figma: website file, section 367:2 "layout 4, big questions"
   (frames 367:3 a price, 367:134 two offers, 367:288 two ads, 367:441 a website), 1280 wide.
   Left: four big-type questions (the live tab names above them); the open one shows what you give and what you get
   back, with a 2px line that runs out the tab's turn. Right: a stage with the creative that was tested, the report
   card as it shows in the product, and one person's review pinned to what it is about.
   Motion (getbackMotion.js): the stage plays its entrance the first time it is well up the screen and on every tab
   change; tabs move on by themselves every DUR ms while the section is on screen and nobody is pointing at it.
   The review hangs on a tether: it trails its anchor when the stage leans with the pointer, and can be pulled. */

const DUR = 5200 // one question's turn: long enough to read the card, short enough to see all four before scrolling on
const cx = (...c) => c.filter(Boolean).join(' ')
const ease = (b) => `cubic-bezier(${b.join(', ')})`

// words as their own spans so a line can write itself in; the spaces stay text so wrapping is untouched
// (a hyphenated word is split after its hyphen, with a zero-width space, so it can still break there like plain text)
function Words({ text }) {
  const w = text.split(' ')
  return w.map((s, i) => (
    <Fragment key={i}>
      {s.split(/(?<=-)/).map((part, j, all) => <Fragment key={j}><span className="gb-w">{part}</span>{j < all.length - 1 ? '​' : ''}</Fragment>)}
      {i < w.length - 1 ? ' ' : ''}
    </Fragment>
  ))
}

// Text the light lights up (Nov 27 pass 3, Rishabh: dim until the light passes, then it takes on its white, word by
// word from the thread's side, so the light looks like it is lighting everything it reaches). Two copies of the text
// on top of each other: the dim one, and the lit one whose words fade in (opacity only, on the compositor). The lit
// copy is hidden from screen readers; wrapping is identical because both are the same text in the same box.
function Lit({ as: Tag = 'span', text, className, ...rest }) {
  const w = text.split(' ')
  return (
    <Tag className={cx('lit', className)} {...rest}>
      <span className="lit-base">{text}</span>
      <span className="lit-top" aria-hidden>
        {w.map((word, i) => <Fragment key={i}><span className="lw" style={{ '--i': i }}>{word}</span>{i < w.length - 1 ? ' ' : ''}</Fragment>)}
      </span>
    </Tag>
  )
}

// the creatives are Figma renders (section 408:3530), each with its 60% dim baked in; placed in stage px
function Creative({ c }) {
  return (
    <div className={cx('gb-cre', c.sh && `is-${c.sh}`)} style={{ left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: c.r }}>
      <img alt="" src={ASSET(c.src)} width={c.w} height={c.h} draggable="false" />
    </div>
  )
}

const DOTS = (op) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='2' height='2' fill='white' fill-opacity='${op}'/%3E%3C/svg%3E")`

function Bars({ chart }) {
  return (
    <div className="gb-answers">
      {chart.title && <p className="gb-ans-title">{chart.title}</p>}
      <div className="gb-bars" style={{ gap: chart.gap }}>
        {chart.rows.map((r) => (
          <div key={r.label} className="gb-row">
            <div className="gb-row-head"><span className="gb-num" data-n={r.v}>{r.v}%</span><span className="gb-row-label">{r.label}</span></div>
            <div className="gb-bar">
              <span className="gb-empty" style={{ left: r.w + 4, backgroundImage: DOTS(0.07) }} />
              <span className="gb-fill-clip">
                <span
                  className="gb-fill"
                  data-w={r.w}
                  style={{
                    width: r.w,
                    background: r.c.length > 2 ? `linear-gradient(90deg, ${r.c[0]} 0%, ${r.c[1]} 50%, ${r.c[2]} 88%, ${r.c[3]} 100%)` : `linear-gradient(90deg, ${r.c[0]}, ${r.c[1]})`,
                    boxShadow: r.g
                      ? `0 0 16px rgba(${r.g},0.5), 0 0 2px rgba(${r.g},0.6), inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -2px 4px rgba(0,0,0,0.2)`
                      : 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -2px 4px rgba(0,0,0,0.2)',
                  }}
                />
              </span>
              <span className="gb-lit" style={{ width: r.w - 10, opacity: r.lit || 1 }} />
              {chart.tick && <span className="gb-tick" style={{ left: chart.tick }} />}
            </div>
          </div>
        ))}
      </div>
      {chart.legend && <div className="gb-legend-tick"><i />{chart.legend}</div>}
    </div>
  )
}

function Tanks({ chart }) {
  return (
    <div className="gb-answers">
      <p className="gb-ans-title">The answers</p>
      <div className="gb-cols">
        {chart.cols.map((c) => (
          <div key={c.name} className="gb-tank-col" data-h={c.fill}>
            <div className="gb-tank">
              <img alt="" className="gb-tank-dots" src={ASSET(c.empty[0])} style={{ top: 4, height: c.empty[1] }} />
              <div className={cx('gb-tank-rise', c.lead && 'is-lead')} style={{ top: 176 - c.fill, height: c.fill }}>
                <span className="gb-tank-fill" />
                <span className="gb-tank-line" />
              </div>
              <img alt="" className="gb-tank-dots gb-tank-lit" src={ASSET(c.lit[0])} style={{ top: 176 - c.fill + 4, height: c.lit[1] }} />
              <span className="gb-num gb-tank-num" data-n={c.v}>{c.v}%</span>
            </div>
            <div className="gb-tank-label"><span>{c.name}</span><span className="gb-tank-sub">{c.sub}</span></div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Donut({ chart }) {
  return (
    <div className="gb-answers">
      <p className="gb-ans-title">{chart.title}</p>
      <div className="gb-split">
        <div className="gb-legend">
          {chart.legend.map((l) => (
            <div key={l.label} className="gb-leg-row">
              <img alt="" src={ASSET(l.sw)} />
              <span className="gb-leg-text"><span className="gb-leg-label">{l.label}</span><span style={{ color: l.color }}>{l.value}</span></span>
            </div>
          ))}
        </div>
        <div className="gb-donut">
          <div className="gb-donut-base">
            <img alt="" src={ASSET('ruler.svg')} style={{ left: -14, top: -14, width: 224, height: 224 }} />
            <img alt="" src={ASSET('track.webp')} style={{ left: -7, top: -3, width: 210, height: 210 }} />
            <img alt="" src={ASSET('dotted-ring.webp')} style={{ left: 29, top: 29, width: 138, height: 138 }} />
          </div>
          {chart.arcs.map((a) => (
            <div key={a.src} className="gb-arc"><img alt="" src={ASSET(a.src)} style={{ left: a.x, top: a.y, width: a.w, height: a.h }} /></div>
          ))}
          <div className="gb-donut-centre"><span className="gb-donut-v">{chart.centre}</span><span className="gb-donut-s">{chart.centreSub}</span></div>
          {DONUT_STARS.map(([x, y]) => <i key={`${x}-${y}`} className="gb-dstar" style={{ left: x, top: y }} />)}
        </div>
      </div>
    </div>
  )
}

function Card({ card }) {
  const ch = card.chart
  return (
    <div className="gb-card" style={{ left: card.x, top: card.y, width: card.w, gap: card.gap, paddingLeft: card.padL ? card.padL - 1 : undefined }}>
      <div className="gb-rec">
        <div className="gb-label">
          <img alt="" src={ASSET('mark.svg')} width="16" height="16" />
          <span>{card.label}</span>
          <span className="gb-side">{card.side}</span>
        </div>
        <div className="gb-headline">
          <p className="gb-head"><Words text={card.headline} /></p>
          <p className="gb-why"><Words text={card.why} /></p>
        </div>
      </div>
      <div className="gb-asked">
        <span className="gb-asked-k"><img alt="" src={ASSET('chat.svg')} width="14" height="14" />Asked</span>
        <span className="gb-q">
          <span className="gb-q-ghost" aria-hidden>{card.asked}</span>
          <span className="gb-q-live"><span className="gb-q-typed" data-text={card.asked}>{card.asked}</span><i className="gb-caret" /></span>
        </span>
      </div>
      {ch.kind === 'bars' && <Bars chart={ch} />}
      {ch.kind === 'tanks' && <Tanks chart={ch} />}
      {ch.kind === 'donut' && <Donut chart={ch} />}
      {card.insight && (
        <div className="gb-insight"><span className="gb-insight-l">{card.insight.label}</span><span className="gb-insight-v">{card.insight.value}</span></div>
      )}
    </div>
  )
}

function Review({ r }) {
  return (
    <div className={cx('gb-review', `is-${r.corner}`)} data-anchor={r.anchor} style={{ left: r.x, top: r.y, width: r.w }} title="Pull me">
      <div className="gb-bubble" style={{ borderRadius: r.r.map((v) => `${v}px`).join(' '), padding: r.pad.map((v) => `${v}px`).join(' '), transformOrigin: ORIGIN[r.corner] }}>
        <p className="gb-rv-group" style={{ color: r.tint }}>{r.group}</p>
        <p className="gb-rv-q"><Words text={`“${r.quote}”`} /></p>
      </div>
      {/* the 66px render holds the 36px circle at (15, 11), its ring and shadow around it */}
      <img alt="" className="gb-avatar" src={ASSET('avatar.webp')} width="66" height="66" draggable="false" style={{ left: r.av[0] - 15, top: r.av[1] - 11, right: 'auto', bottom: 'auto' }} />
    </div>
  )
}

const ORIGIN = { tl: '0 0', tr: '100% 0', br: '100% 100%', bl: '0 100%' }
// where the review swings in from: a little off its avatar corner
const KICK = { tl: [-10, -14], tr: [10, -14], br: [12, 12], bl: [-12, 12] }

function Scene({ t, sceneRef }) {
  return (
    <div ref={sceneRef} className="gb-scene">
      <div className="gb-layer gb-layer-cre">
        <div className="gb-give">
          {t.creative.items.map((c) => <Creative key={c.src} c={c} />)}
        </div>
      </div>
      <div className="gb-layer gb-layer-card"><Card card={t.card} /></div>
      <span className={cx('gb-fade', t.card.fade === 'left' && 'is-left')} aria-hidden />
      <Review r={t.review} />
    </div>
  )
}

export default function GetBack({ onAsk }) {
  const [tab, setTab] = useState(0) // the open question on the left
  const [shown, setShown] = useState(0) // what is on the stage (lags `tab` by the exit)
  const [seen, setSeen] = useState(false)
  const [scale, setScale] = useState(1)
  const rootRef = useRef(null), stageRef = useRef(null), fitRef = useRef(null), sceneRef = useRef(null)
  const railRef = useRef(null), headRef = useRef(null), lastTab = useRef(-2)
  const rects = useRef(null)
  const tether = useRef(null)
  const live = useRef({ inView: false, hover: false, hidden: false, threaded: true })
  const progAnim = useRef(null)
  const swapping = useRef(0)
  const reduced = useRef(still())
  const scaleRef = useRef(1)
  useEffect(() => { scaleRef.current = scale }, [scale])
  const [turn, setTurn] = useState(0) // bumped to start the open question's turn over
  const picked = useRef(false) // someone chose a question themselves
  const restart = useRef(null)
  // The light on the timeline starts once the orbit's light has come down the thread and reached the first question
  // (orbitThread.js clears .is-awaiting then). From there it is time, not the scroll: one question per turn, top to
  // bottom (Nov 27, Rishabh: arriving from the orbit, it ran down every question at once and the tabs had already
  // moved on before you got there; go step by step, a price, then two offers, ...). Phones and reduced motion have no
  // thread, so it is never awaited there. It holds while the pointer is on a question or the stage, and while the
  // section is off screen or the tab hidden.
  function syncProg() {
    const list = progAnim.current
    if (!list) return
    const L = live.current
    const run = L.inView && L.threaded && !L.hover && !L.hidden
    for (const a of list) {
      if (run && a.playState === 'paused') a.play()
      else if (!run && a.playState === 'running') a.pause()
    }
  }
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const on = () => {
      const was = live.current.threaded
      live.current.threaded = !el.classList.contains('is-awaiting')
      // scrolled back up into the orbit: go back to the first question with a whole turn waiting, so the next arrival
      // starts at "A price" again (unless someone has picked a question themselves)
      if (!live.current.threaded && was && !picked.current) restart.current?.()
      // arriving to a turn that ran out while the light was away (a picked question): play it again
      if (live.current.threaded && !was && progAnim.current?.[0]?.playState === 'finished') setTurn((k) => k + 1)
      syncProg()
    }
    el.addEventListener('gbthread', on)
    on()
    return () => el.removeEventListener('gbthread', on)
  }, [])

  // decode every tab's pictures at idle, so a tab change never waits on an image decode mid-entrance
  useEffect(() => {
    const files = ['atmos.webp', 'avatar.webp', 'cre-price.webp', 'cre-safari.webp', 'arc-0.webp', 'arc-1.webp', 'arc-2.webp', 'track.webp', 'dotted-ring.webp', 'ruler.svg', 'tank-a-empty.svg', 'tank-a-lit.svg', 'tank-b-empty.svg', 'tank-b-lit.svg', 'sw-0.svg', 'sw-1.svg', 'sw-2.svg']
    const keep = []
    const go = () => files.forEach((f) => { const im = new Image(); im.src = ASSET(f); keep.push(im); im.decode?.().catch(() => {}) })
    const id = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200)
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  // the stage is a fixed 688x600 composition: narrow screens scale it down, never up
  useLayoutEffect(() => {
    const el = fitRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / 688)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // seen = its top is an eighth of the way up the screen; in view = any of it on screen
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    if (reduced.current || !('IntersectionObserver' in window)) { setSeen(true); return }
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); once.disconnect() } }, { rootMargin: '0px 0px -12% 0px' })
    once.observe(el)
    const watch = new IntersectionObserver((es) => { live.current.inView = es[es.length - 1].isIntersecting; syncProg() })
    watch.observe(rootRef.current)
    const onVis = () => { live.current.hidden = document.hidden; syncProg() }
    document.addEventListener('visibilitychange', onVis)
    return () => { once.disconnect(); watch.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  // the tether runs for the life of the section
  useEffect(() => {
    if (reduced.current || !stageRef.current) return
    tether.current = startTether(stageRef.current, { scale: () => scaleRef.current })
    return () => tether.current?.stop()
  }, [])

  const select = useCallback((i) => {
    if (i === tab) return
    // FLIP: where every question sits now, so the layout change can glide (useLayoutEffect below)
    rects.current = [...(railRef.current?.children || [])].map((el) => el.getBoundingClientRect().top)
    setTab(i)
    const n = ++swapping.current
    if (!seen || reduced.current) { setShown(i); return }
    exitScene(sceneRef.current).then(() => { if (n === swapping.current) setShown(i) })
  }, [tab, seen])
  // back to the first question with a fresh turn (held until the orbit's light arrives), its light fading in where
  // the orbit's light comes to rest
  useEffect(() => {
    restart.current = () => {
      lastTab.current = -2 // (not tab - 1 of the first question, so its light fades in rather than carrying on)
      if (tab !== 0) select(0)
      else setTurn((k) => k + 1)
    }
  }, [tab, select])

  // questions glide to their new places; the newly opened one's details settle in
  useLayoutEffect(() => {
    const prev = rects.current
    rects.current = null
    if (!prev || reduced.current) return
    const els = [...(railRef.current?.children || [])]
    els.forEach((el, i) => {
      const d = prev[i] - el.getBoundingClientRect().top
      if (Math.abs(d) > 0.5) el.animate([{ transform: `translate3d(0, ${d}px, 0)` }, { transform: 'none' }], { duration: 460, easing: ease(EASE.out) })
    })
    const open = railRef.current?.querySelector('.gb-open')
    open?.animate([{ opacity: 0, transform: 'translate3d(0, -4px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 120, easing: ease(EASE.out), fill: 'backwards' })
  }, [tab])

  // the stage plays its entrance once it is seen, and again for each tab
  useLayoutEffect(() => {
    if (!seen || reduced.current) return
    const scene = sceneRef.current
    if (!scene) return
    const p = playScene(scene, { seed: shown + 1 })
    tether.current?.reset()
    const k = setTimeout(() => tether.current?.reset(KICK[TABS[shown].review.corner]), p.review)
    return () => { clearTimeout(k); p.cancel() }
  }, [shown, seen])

  // the open question's turn: the light runs down the thread from its question to the next one, and that question
  // lights up as it gets there (Nov 27 pass 3, Rishabh: no ticks or lit bars beside the questions, they read as a
  // table; keep the light). Linear on purpose (animation.md 2.1: progress); the light is moved by px on the compositor
  // (a full-height box moved by a percentage cost a ~400 ms hitch the first time the section played).
  useEffect(() => {
    const head = headRef.current
    if (!head || !seen || reduced.current) return
    const h = head.parentElement?.offsetHeight || 0
    // carried on from the question before (the autoplay): the light is already here, so it doesn't fade in again
    const cont = lastTab.current === tab - 1
    lastTab.current = tab
    const b = head.animate([
      { transform: 'translate3d(0, 0, 0)', opacity: cont ? 1 : 0 },
      { opacity: 1, offset: 0.04 },
      { opacity: 1, offset: 0.96 },
      { transform: `translate3d(0, ${h}px, 0)`, opacity: tab === TABS.length - 1 ? 0 : 1 },
    ], { duration: DUR, easing: 'linear', fill: 'forwards' })
    progAnim.current = [b]
    syncProg()
    let alive = true
    // (not while the orbit's light is on its way: a turn that ends in the same frame as the scroll back up must not
    // move on after the reset to the first question)
    b.finished.then(() => { if (alive && live.current.threaded) select((tab + 1) % TABS.length) }, () => {})
    return () => { alive = false; b.cancel(); progAnim.current = null }
  }, [tab, seen, select, turn])

  const onKey = (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (tab + d + TABS.length) % TABS.length
    picked.current = true
    select(n)
    railRef.current?.children[n]?.focus()
  }
  const hover = (on) => (e) => { if (e.pointerType !== 'touch') { live.current.hover = on; syncProg() } }

  return (
    <section ref={rootRef} className="gb-root" aria-labelledby="gb-heading">
      {/* on the desktop landing page the page's own star sky runs on behind this section (Home.jsx PageStars) */}
      <div className="gb-sky" aria-hidden>
        {SKY.map(([x, y, o], i) => <i key={i} className={i % 3 === 0 ? 'is-tw' : ''} style={{ left: x, top: y, opacity: o, animationDelay: `${-i * 1.7}s` }} />)}
      </div>
      <div className="gb-inner">
        <header className="gb-header">
          <Lit as="h2" id="gb-heading" className="gb-heading lit-pass" text="What you get back" />
          <Lit as="p" className="gb-subhead lit-pass" text="A real study, shown as it appears in the product. Pick a tab to see another." />
        </header>
        <div className="gb-body" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
          <div className="gb-left">
            {/* the timeline: the orbit's thread carried on (orbitThread.js draws it in, then hands it to this line) */}
            <span className="gb-tl" aria-hidden />
            <div ref={railRef} className="gb-rail" role="tablist" aria-label="Studies" onKeyDown={onKey}>
              {TABS.map((t, i) => (
                <button key={t.id} type="button" role="tab" aria-selected={i === tab} tabIndex={i === tab ? 0 : -1} className={cx('gb-tab', i === tab && 'is-on')} onClick={() => { picked.current = true; select(i) }}>
                  {/* where this question sits on the thread (orbitThread.js lights it as its light passes) */}
                  <span className="gb-node" aria-hidden />
                  {i === tab && (
                    <span className="gb-trail" aria-hidden>
                      <span ref={headRef} className="gb-trail-head"><i className="gb-trail-run" /></span>
                    </span>
                  )}
                  <span className="gb-type">{t.type}</span>
                  <Lit className="gb-question" text={t.question} />
                  {i === tab && (
                    <span className="gb-open">
                      <span className="gb-gg">
                        <span className="gb-gg-row"><span className="gb-gg-k">You give it</span><span className="gb-gg-v">{t.give}</span></span>
                        <span className="gb-gg-row"><span className="gb-gg-k">You get back</span><span className="gb-gg-v">{t.get}</span></span>
                      </span>
                    </span>
                  )}
                </button>
              ))}
            </div>
            <AskCta className="gb-cta" onAsk={onAsk} links={false} label="Full report" />
          </div>
          <div ref={fitRef} className="gb-fit" style={{ height: 600 * scale }}>
            <div ref={stageRef} className={cx('gb-stage', !seen && 'is-wait')} style={scale < 1 ? { transform: `scale(${scale})` } : undefined} role="tabpanel" aria-label={TABS[tab].question}>
              <img alt="" className="gb-atmos" src={ASSET('atmos.webp')} />
              <Scene key={shown} t={TABS[shown]} sceneRef={sceneRef} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
