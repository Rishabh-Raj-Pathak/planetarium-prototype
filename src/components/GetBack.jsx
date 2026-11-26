import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './getback.css'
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

const DUR = 11000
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

function AdCard({ c }) {
  return (
    <div className={cx('gb-cre gb-ad', c.w > 180 && 'is-wide')} style={{ left: c.x, top: c.y, width: c.w }}>
      <div className="gb-ad-head">
        <span className="gb-ad-av">w.</span>
        <span className="gb-ad-name"><span className="gb-ad-brand">washed.</span><span className="gb-ad-sp">Sponsored</span></span>
        {c.chipIn === 'header' && <><span className="gb-grow" /><span className="gb-chip">{c.chip}</span></>}
      </div>
      <div className="gb-ad-img" style={{ height: c.ph }}>
        <img alt="" src={ASSET(c.photo)} draggable="false" />
        <span className="gb-ad-shade" />
        {c.chipIn === 'image' && <span className="gb-chip gb-chip-on">{c.chip}</span>}
      </div>
      <div className="gb-ad-cap">{c.caption}</div>
      <div className="gb-ad-cta">
        {c.url ? <span className="gb-ad-url">{c.url}</span> : (
          <span className="gb-ad-price"><span className="gb-ad-now">{c.price}</span>{c.was && <span className="gb-ad-was">{c.was}</span>}</span>
        )}
        {c.shop && <span className="gb-ad-shop">Shop now</span>}
      </div>
    </div>
  )
}

function SiteCard() {
  return (
    <div className="gb-cre gb-site">
      <div className="gb-site-bar">
        <img alt="" src={ASSET('dot.svg')} /><img alt="" src={ASSET('dot.svg')} /><img alt="" src={ASSET('dot.svg')} />
        <span className="gb-site-url">getwashedaway.com</span>
        <span className="gb-site-bal" />
      </div>
      <div className="gb-site-hero">
        <img alt="" src={ASSET('photo-site.webp')} draggable="false" />
        <span className="gb-site-shade" />
        <span className="gb-site-nav"><span className="gb-site-logo">washed.</span><span className="gb-site-links"><span>Shop</span><span>Ritual</span></span></span>
        <span className="gb-site-copy">
          <span className="gb-site-h">Wash away what’s weighing on you</span>
          <span className="gb-site-btn">Shop the ritual</span>
        </span>
      </div>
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
    <div className="gb-card" style={{ gap: card.gap }}>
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
      <div className="gb-bubble">
        <p className="gb-rv-group" style={{ color: r.tint }}>{r.group}</p>
        <p className="gb-rv-q"><Words text={`“${r.quote}”`} /></p>
      </div>
      <img alt="" className="gb-avatar" src={ASSET('avatar.webp')} width="66" height="66" draggable="false" />
    </div>
  )
}

// where the review swings in from: a little off its avatar corner
const KICK = { tl: [-10, -14], tr: [10, -14], br: [12, 12], bl: [-12, 12] }

function Scene({ t, sceneRef }) {
  return (
    <div ref={sceneRef} className="gb-scene">
      <div className="gb-layer gb-layer-cre">
        <div className="gb-give">
          {t.creative.kind === 'site' ? <SiteCard /> : t.creative.cards.map((c, i) => <AdCard key={i} c={c} />)}
        </div>
      </div>
      <div className="gb-layer gb-layer-card"><Card card={t.card} /></div>
      <span className="gb-fade" aria-hidden />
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
  const railRef = useRef(null), progRef = useRef(null), headRef = useRef(null)
  const rects = useRef(null)
  const tether = useRef(null)
  const live = useRef({ inView: false, hover: false, hidden: false, threaded: true })
  const progAnim = useRef(null)
  const swapping = useRef(0)
  const reduced = useRef(still())
  const scaleRef = useRef(1)
  useEffect(() => { scaleRef.current = scale }, [scale])
  // the light on the timeline runs only while someone can see it, isn't pointing at the section, and the orbit's
  // thread has arrived (orbitThread.js: until then the timeline is still being drawn in from the orbit)
  function syncProg() {
    const list = progAnim.current
    if (!list) return
    const L = live.current
    const run = L.inView && !L.hover && !L.hidden && L.threaded
    for (const a of list) {
      if (run && a.playState === 'paused') a.play()
      else if (!run && a.playState === 'running') a.pause()
    }
  }
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const on = () => { live.current.threaded = !el.classList.contains('is-awaiting'); syncProg() }
    el.addEventListener('gbthread', on)
    on()
    return () => el.removeEventListener('gbthread', on)
  }, [])

  // decode every tab's pictures at idle, so a tab change never waits on an image decode mid-entrance
  useEffect(() => {
    const files = ['atmos.webp', 'avatar.webp', 'photo-price.webp', 'photo-offers.webp', 'photo-ads-a.webp', 'photo-ads-b.webp', 'photo-site.webp', 'arc-0.webp', 'arc-1.webp', 'arc-2.webp', 'track.webp', 'dotted-ring.webp', 'ruler.svg', 'tank-a-empty.svg', 'tank-a-lit.svg', 'tank-b-empty.svg', 'tank-b-lit.svg', 'sw-0.svg', 'sw-1.svg', 'sw-2.svg', 'dot.svg']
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

  // seen = its top is a fifth of the way up the screen (being read, not arriving); in view = any of it on screen
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    if (reduced.current || !('IntersectionObserver' in window)) { setSeen(true); return }
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); once.disconnect() } }, { rootMargin: '0px 0px -20% 0px' })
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

  // the open question's turn: light runs down the timeline from its node to the next one, then that question opens.
  // Linear on purpose (animation.md 2.1: progress), the head and its trail on one clock, both on the compositor.
  useEffect(() => {
    const el = progRef.current, head = headRef.current
    if (!el || !head || !seen || reduced.current) return
    const o = { duration: DUR, easing: 'linear', fill: 'forwards' }
    const a = el.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], o)
    // the head is only its own small glow, moved by the trail's length in px (a full-height box moved by a percentage
    // made the GPU treat the whole strip as moving and cost a ~400 ms hitch the first time the section played)
    const h = el.parentElement?.offsetHeight || 0
    const b = head.animate([{ transform: 'translate3d(0, 0, 0)', opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.97 }, { transform: `translate3d(0, ${h}px, 0)`, opacity: 0 }], o)
    progAnim.current = [a, b]
    syncProg()
    a.finished.then(() => select((tab + 1) % TABS.length), () => {})
    return () => { a.cancel(); b.cancel(); progAnim.current = null }
  }, [tab, seen, select])

  const onKey = (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (tab + d + TABS.length) % TABS.length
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
          <h2 id="gb-heading" className="gb-heading">What you get back</h2>
          <p className="gb-subhead">A real study, shown as it appears in the product. Pick a tab to see another.</p>
        </header>
        <div className="gb-body" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
          <div className="gb-left">
            {/* the timeline: the orbit's thread carried on (orbitThread.js draws it in, then hands it to this line) */}
            <span className="gb-tl" aria-hidden />
            <div ref={railRef} className="gb-rail" role="tablist" aria-label="Studies" onKeyDown={onKey}>
              {TABS.map((t, i) => (
                <button key={t.id} type="button" role="tab" aria-selected={i === tab} tabIndex={i === tab ? 0 : -1} className={cx('gb-tab', i === tab && 'is-on')} onClick={() => select(i)}>
                  <span className="gb-node" aria-hidden />
                  {i === tab && (
                    <span className="gb-trail" aria-hidden>
                      <i ref={progRef} className="gb-trail-fill" />
                      <span ref={headRef} className="gb-trail-head" />
                    </span>
                  )}
                  <span className="gb-type">{t.type}</span>
                  <span className="gb-question">{t.question}</span>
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
            <button type="button" className="gb-link" onClick={onAsk}>Full report <span className="gb-link-arrow">↗</span></button>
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
