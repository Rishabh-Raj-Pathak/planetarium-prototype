import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './getback.css'
import { AskCta } from './AudiencesRoom.jsx'
import { TABS, FIRST, SKY, ASSET, FILES } from './getbackData.js'
import { playScene, exitScene, startTether, still, EASE } from './getbackMotion.js'

/* "What you get back", the landing page's third section, option 5 (Figma website file, frame 486:1575, and the four
   tab states in 571:64, Dec 1).
   Left: four steps on a rail, the open one with a line on what it does. The orbit's thread carries on into the rail
   (orbitThread.js) and its light comes to rest on the open step. Right: the study as it looks in the product: the Data
   tab behind, soft and faded, the Overview card lifted in front of it, and what two people said pinned to the card.
   Each step's card shows its proof its own way: a price ladder, two offers, an ad in a feed, a product page.
   Motion (getbackMotion.js): the stage plays its entrance the first time it is well up the screen, on a step change,
   and again when the open step is clicked. Steps move on by themselves, one turn of DUR ms each (the entrance, then
   time to read it); the light runs down the rail to the next step, its lit stretch reaching back to the rail's top.
   The quotes hang on a tether and can be pulled. */

const DUR = 7000 // one step's turn: its entrance (~3.8 s) and about 3 s to read the card
const RUN = 400 // the lit stretch behind the light, drawn this long and scaled to reach from the rail's top
const cx = (...c) => c.filter(Boolean).join(' ')
const ease = (b) => `cubic-bezier(${b.join(', ')})`
const READY = TABS.map((t, i) => (t.stage ? i : -1)).filter((i) => i >= 0)
const nextReady = (i) => READY[(READY.indexOf(i) + 1) % READY.length]

// words as their own spans so a line can write itself in; the spaces stay text so wrapping is untouched
function Words({ text }) {
  const w = text.split(' ')
  return w.map((s, i) => (
    <Fragment key={i}>
      <span className="gb-w">{s}</span>
      {i < w.length - 1 ? ' ' : ''}
    </Fragment>
  ))
}

// Text the light lights up: a dim copy and, over it, a lit copy whose words fade in from the thread's side as the
// light reaches it (opacity only). The lit copy is hidden from screen readers; both wrap the same.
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

// the ad as it ran (Figma 496:55 / 496:79): the photo, the scrim, the brand, the copy and its button
function Ad({ ad }) {
  return (
    <div className="gb-ad">
      <img className="gb-ad-photo" alt="" src={ASSET('ad-photo.webp')} width="167" height="102" draggable="false" />
      <span className="gb-ad-scrim" />
      <span className="gb-ad-brand">washed.</span>
      {ad.tag && <span className="gb-ad-tag">{ad.tag}</span>}
      <span className={cx('gb-ad-copy', !ad.was && 'is-low')}>
        <span className="gb-ad-name">Wash Away 4-Pack</span>
        <span className="gb-ad-price"><b>{ad.price}</b>{ad.was && <s>{ad.was}</s>}</span>
      </span>
      <span className="gb-ad-cta">Shop now</span>
    </div>
  )
}

/* A share bar (496:65, 572:208, 573:228): the track, its faint empty dots, the fill, bright dots over it. Grey fills
   (the prices that aren't the answer) have no glow. */
function Bar({ b, w, empty }) {
  const e = b.empty || [empty, 4, w - 8]
  const inset = 'inset 0 -2px 4px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.32)'
  return (
    <div className="gb-bar" style={{ width: w }}>
      <img className="gb-dots" alt="" src={ASSET(e[0])} style={{ left: e[1], width: e[2] }} />
      <span className="gb-fill-clip">
        <span className="gb-fill" data-w={b.w} style={{ width: b.w, background: b.fill, boxShadow: b.glow ? `0 0 10px rgba(${b.glow},0.2), ${inset}` : inset }} />
      </span>
      <img className="gb-dots gb-lit" alt="" src={ASSET(b.lit[0])} style={{ left: 4, width: b.lit[1] }} />
    </div>
  )
}

// The motion reads these hooks (getbackMotion.js): data-deal (dealt in reading order), data-deal-sub (settles just
// after its parent), data-bar (holds a bar that fills while its number counts), data-rise (comes in as its bar starts),
// data-after (comes in once the numbers are in), .gb-pre / .gb-win (the winner lights up once the numbers are in).

function Version({ v }) {
  return (
    <div className={cx('gb-ver', v.win && 'is-win')} data-deal data-bar>
      {v.win && <><span className="gb-pre" aria-hidden /><span className="gb-win" aria-hidden /></>}
      {v.stars && (
        <span className="gb-ver-sky" aria-hidden>
          {v.stars.map(([x, y, k]) => <i key={`${x}-${y}`} className={`is-${k}`} style={{ left: x, top: y }} />)}
        </span>
      )}
      <Ad ad={v.ad} />
      <div className="gb-meta" data-deal-sub>
        <span className="gb-meta-k">{v.name}</span>
        <span className="gb-meta-v">{v.what}</span>
      </div>
      <div className="gb-share">
        <div className="gb-share-row" data-rise><span className="gb-num" data-n={v.v}>{v.v}%</span><span className="gb-share-k">{v.label}</span></div>
        <Bar b={v.bar} w={161} />
      </div>
    </div>
  )
}

// Two offers (495:66): the two versions side by side
function Versions({ p }) {
  return <div className="gb-vers">{p.versions.map((v) => <Version key={v.id} v={v} />)}</div>
}

// A price (572:204): one row per price, the sweet spot lit, your own price in pink
function Ladder({ p }) {
  return (
    <div className="gb-ladder">
      {p.rows.map((r) => (
        <div key={r.price} className={cx('gb-rung', r.win && 'is-win', (r.win || r.bright) && 'is-bright')} data-deal data-bar>
          {r.win && <><span className="gb-pre" aria-hidden /><span className="gb-win" aria-hidden /></>}
          <div className="gb-rung-price">
            <span className="gb-rung-p">{r.price}</span>
            {r.sub && <span className="gb-rung-sub">{r.sub}</span>}
          </div>
          <Bar b={r.bar} w={212} empty={p.empty} />
          <div className="gb-rung-share" data-rise><span className="gb-num" data-n={r.v}>{r.v}%</span></div>
        </div>
      ))}
      <p className="gb-ladder-note" data-after>{p.note}</p>
    </div>
  )
}

// Two ads (573:204): the winning ad as it ran in the feed, and how many stopped on each
function Feed({ p }) {
  const s = p.post
  return (
    <div className="gb-feed">
      <div className="gb-post is-win" data-deal>
        <span className="gb-pre" aria-hidden /><span className="gb-win" aria-hidden />
        <div className="gb-post-head">
          <img className="gb-post-brand" alt="" src={ASSET('ads-brand.webp')} width="18" height="18" draggable="false" />
          <span className="gb-post-names"><span className="gb-post-name">{s.brand}</span><span className="gb-post-meta">{s.meta}</span></span>
        </div>
        <div className="gb-post-media">
          <img alt="" src={ASSET('ads-video.webp')} width="156" height="196" draggable="false" />
          <span className="gb-post-scrim" />
          <span className="gb-post-len">{s.length}</span>
          <span className="gb-post-cap">{s.caption}</span>
        </div>
      </div>
      <div className="gb-rates">
        <p className="gb-rates-k" data-deal>{p.label}</p>
        {p.rates.map((r) => (
          <div key={r.name} className={cx('gb-rate', r.win && 'is-win')} data-deal data-bar>
            <div className="gb-rate-top">
              <img className="gb-rate-thumb" alt="" src={ASSET(r.thumb)} width="28" height="35" draggable="false" />
              <span className="gb-rate-name"><span className="gb-rate-k">{r.name}</span><span className="gb-rate-v">{r.what}</span></span>
              <span className="gb-num" data-n={r.v} data-rise>{r.v}%</span>
            </div>
            <Bar b={r.bar} w={210} empty={p.empty} />
          </div>
        ))}
        <p className="gb-rates-note" data-after>{p.note}</p>
      </div>
    </div>
  )
}

// A website (574:204): the product page in a browser, the shipping line marked and pinned where people left
function Site({ p }) {
  return (
    <div className="gb-site" data-deal>
      <div className="gb-site-bar">
        <img alt="" src={ASSET('site-dots.svg')} width="31" height="7" />
        <span className="gb-site-url">{p.url}</span>
      </div>
      <div className="gb-site-page">
        <span className="gb-site-logo">washed.</span>
        <span className="gb-site-nav">{'Shop     Bundles     Journal'}</span>
        <img className="gb-site-img" alt="" src={ASSET('site-product.webp')} width="150" height="146" draggable="false" />
        <span className="gb-site-name">{p.name}</span>
        <span className="gb-site-line">{p.line}</span>
        <span className="gb-site-price">{p.price}</span>
        <span className="gb-site-ship"><span className="gb-site-mark" data-mark aria-hidden /><span className="gb-site-ship-t">{p.ship}</span></span>
        <span className="gb-site-cta">{p.cta}</span>
        {/* the pin's 12px dot sits in a 48px bake that holds its glow (574:223) */}
        <img className="gb-site-pin" data-pin alt="" src={ASSET('site-pin.webp')} width="48" height="48" draggable="false" />
        <span className="gb-site-left" data-callout><b>{p.left[0]}</b><span>{p.left[1]}</span></span>
      </div>
    </div>
  )
}

const PROOF = { ladder: Ladder, versions: Versions, feed: Feed, site: Site }

function Card({ c }) {
  const Proof = PROOF[c.proof.kind]
  return (
    <div className="gb-card" style={{ left: c.x, top: c.y, width: c.w }}>
      <div className="gb-card-body">
        <div className="gb-asked">
          <span className="gb-asked-k"><img alt="" src={ASSET('chat.svg')} width="14" height="14" />Asked</span>
          <span className="gb-q">
            <span className="gb-q-ghost" aria-hidden>{c.asked}</span>
            <span className="gb-q-live"><span className="gb-q-typed" data-text={c.asked}>{c.asked}</span><i className="gb-caret" /></span>
          </span>
        </div>
        <p className="gb-head"><Words text={c.headline} /></p>
        <Proof p={c.proof} />
      </div>
      <div className="gb-next">
        <span className="gb-do"><img alt="" src={ASSET('bulb.svg')} width="12" height="12" />Do this first</span>
        <span className="gb-next-t">{c.next}</span>
      </div>
    </div>
  )
}

function Quote({ q }) {
  return (
    <div className="gb-quote" style={{ left: q.x, top: q.y }} title="Pull me">
      <div className={cx('gb-bubble', q.one && 'is-one')} style={q.one ? { minWidth: q.w } : { width: q.w }}>
        <p className="gb-qt-group">{q.group}</p>
        <p className="gb-qt-text"><Words text={`“${q.quote}”`} /></p>
      </div>
      {/* the 32px render holds the 28px face and its ring */}
      <img className="gb-face" alt="" src={ASSET(q.face)} width="32" height="32" draggable="false" />
    </div>
  )
}

function Scene({ st, sceneRef }) {
  return (
    <div ref={sceneRef} className="gb-scene">
      {st.dash && (
        <div className="gb-layer gb-layer-dash" aria-hidden>
          <div className="gb-dash">
            <img className="gb-dash-sharp" alt="" src={ASSET(`${st.dash}-sharp.webp`)} width="712" height="580" draggable="false" />
            <img className="gb-dash-soft" alt="" src={ASSET(`${st.dash}-soft.webp`)} width="712" height="580" draggable="false" />
          </div>
        </div>
      )}
      <div className="gb-layer gb-layer-card"><Card c={st.card} /></div>
      {st.quotes.map((q) => <Quote key={q.group} q={q} />)}
    </div>
  )
}

// a little off its face, where a quote swings in from
const KICK = [[8, -10], [10, 12]]

export default function GetBack({ onAsk }) {
  const [tab, setTab] = useState(FIRST) // the open step
  const [shown, setShown] = useState(FIRST) // what is on the stage (lags `tab` by the exit)
  const [play, setPlay] = useState(0) // bumped to play the stage again
  const [seen, setSeen] = useState(false)
  const [fit, setFit] = useState({ s: 1, stack: false })
  const rootRef = useRef(null), stageRef = useRef(null), bodyRef = useRef(null), sceneRef = useRef(null)
  const railRef = useRef(null), headRef = useRef(null), runRef = useRef(null)
  const rects = useRef(null)
  const tether = useRef(null)
  const live = useRef({ inView: false, hover: false, hidden: false, threaded: true })
  const turnAnim = useRef(null) // the light's run to the next step: [the head, its lit stretch]
  const steps = () => [...(railRef.current?.querySelectorAll(':scope > .gb-tab') || [])] // (the rail's first child is its line)
  const playing = useRef(0) // when the stage's entrance ends (performance.now() ms)
  const swapping = useRef(0)
  const reduced = useRef(still())
  const fitRef = useRef(fit)
  useEffect(() => { fitRef.current = fit }, [fit])
  const restart = useRef(null) // back to the first step (set below, once select exists)
  const [turn, setTurn] = useState(0) // bumped to start the open step's turn over
  const picked = useRef(false) // someone chose a step themselves

  // Turns (once several steps have their stage) run only while the section is on screen, the orbit's light has
  // arrived, nobody is pointing at the rail or the stage, and the tab is visible.
  function syncTurn() {
    const as = turnAnim.current
    if (!as) return
    const L = live.current
    const run = L.inView && L.threaded && !L.hover && !L.hidden
    for (const a of as) {
      if (run && a.playState === 'paused') a.play()
      else if (!run && a.playState === 'running') a.pause()
    }
  }
  // the orbit's light comes down the thread to the open step (orbitThread.js clears .is-awaiting when it arrives);
  // until then the step waits, dim. Phones and reduced motion have no thread, so it is never awaited there.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const on = () => {
      const was = live.current.threaded
      live.current.threaded = !el.classList.contains('is-awaiting')
      // scrolled back up into the orbit: back to the first step with a whole turn waiting (unless one was picked)
      if (!live.current.threaded && was && !picked.current && READY.length > 1) restart.current?.()
      syncTurn()
    }
    el.addEventListener('gbthread', on)
    on()
    return () => el.removeEventListener('gbthread', on)
  }, [])

  // decode the stage's pictures at idle, so the entrance never waits on an image decode
  useEffect(() => {
    const keep = []
    const go = () => FILES.forEach((f) => { const im = new Image(); im.src = ASSET(f); keep.push(im); im.decode?.().catch(() => {}) })
    const id = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200)
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  // The stage is a fixed 862x600 composition (Figma 491:2), never scaled up. Desktop: its right edge sits 80px past
  // the column (the frame's edge at 1440), and it scales down from the column's right edge when the column is too
  // narrow for the steps and the card side by side (the card starts 706px in from the column's right edge; the
  // steps take 372 + a 40 gap). Stacked (<= 1000): it scales to the column, the card's left edge on it.
  useLayoutEffect(() => {
    const el = bodyRef.current
    if (!el) return
    const mq = window.matchMedia('(max-width: 1000px)')
    const measure = () => {
      const w = el.clientWidth
      const stack = mq.matches
      const s = stack ? Math.min(1, w / 700) : Math.min(1, (w - 412) / 706)
      setFit((f) => (Math.abs(f.s - s) < 0.001 && f.stack === stack ? f : { s: Math.max(0.3, s), stack }))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    mq.addEventListener?.('change', measure)
    measure()
    return () => { ro.disconnect(); mq.removeEventListener?.('change', measure) }
  }, [])

  // seen = the stage's top is a fifth of the way up the screen (being looked at, not arriving; animation.md §3);
  // in view = any of the section on screen
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    if (reduced.current || !('IntersectionObserver' in window)) { setSeen(true); return }
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); once.disconnect() } }, { rootMargin: '0px 0px -20% 0px' })
    once.observe(el)
    const watch = new IntersectionObserver((es) => { live.current.inView = es[es.length - 1].isIntersecting; syncTurn() })
    watch.observe(rootRef.current)
    const onVis = () => { live.current.hidden = document.hidden; syncTurn() }
    document.addEventListener('visibilitychange', onVis)
    return () => { once.disconnect(); watch.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  // the tether runs for the life of the section
  useEffect(() => {
    if (reduced.current || !stageRef.current) return
    tether.current = startTether(stageRef.current, { scale: () => fitRef.current.s })
    return () => tether.current?.stop()
  }, [])

  const select = useCallback((i) => {
    if (!TABS[i]?.stage) return
    if (i === tab) {
      // the open step again: play its stage again, never on top of itself (animation.md §1.14)
      if (seen && !reduced.current && performance.now() > playing.current) setPlay((k) => k + 1)
      return
    }
    // FLIP: where every step sits now, so the layout change can glide (useLayoutEffect below)
    rects.current = [...(railRef.current?.children || [])].map((el) => el.getBoundingClientRect().top)
    setTab(i)
    const n = ++swapping.current
    if (!seen || reduced.current) { setShown(i); return }
    exitScene(sceneRef.current).then(() => { if (n === swapping.current) setShown(i) })
  }, [tab, seen])
  useEffect(() => {
    restart.current = () => { if (tab !== READY[0]) select(READY[0]); else setTurn((k) => k + 1) }
  }, [tab, select])

  // steps glide to their new places; the newly opened one's line settles in
  useLayoutEffect(() => {
    const prev = rects.current
    rects.current = null
    if (!prev || reduced.current) return
    const els = [...(railRef.current?.children || [])]
    els.forEach((el, i) => {
      const d = prev[i] - el.getBoundingClientRect().top
      if (Math.abs(d) > 0.5) el.animate([{ transform: `translate3d(0, ${d}px, 0)` }, { transform: 'none' }], { duration: 460, easing: ease(EASE.move) })
    })
    const open = railRef.current?.querySelector('.gb-desc')
    open?.animate([{ opacity: 0, transform: 'translate3d(0, -4px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 120, easing: ease(EASE.out), fill: 'backwards' })
  }, [tab])

  // the stage plays its entrance once it is seen, for each step, and on a replay
  useLayoutEffect(() => {
    if (!seen || reduced.current) return
    const scene = sceneRef.current
    if (!scene) return
    tether.current?.reset()
    const p = playScene(scene, { seed: shown + 1 + play })
    playing.current = performance.now() + p.end
    const ks = p.quotes.map((t, i) => setTimeout(() => tether.current?.kick(i, KICK[i] || [0, 0]), t))
    return () => { ks.forEach(clearTimeout); p.cancel(); playing.current = 0 }
  }, [shown, seen, play])

  // the lit stretch behind the light reaches from the rail's top down to the open step's node (Figma 571:64: none on
  // A price, 116 on Two offers, 228 on Two ads, 340 on A website). Drawn RUN px long, scaled from its foot.
  const runLen = useRef(0)
  useLayoutEffect(() => {
    const el = steps()[tab], tl = railRef.current?.querySelector('.gb-tl'), run = runRef.current
    if (!el || !tl || !run) return
    runLen.current = Math.max(0, el.offsetTop + 8 - tl.offsetTop) // the node sits 8px down the step (.gb-node)
    run.style.transform = `scaleY(${runLen.current / RUN})`
  }, [tab, fit])

  // the open step's turn (only once several steps have a stage): the light runs down the rail from this step to the
  // next one's, linear (progress, animation.md §2.1), moved by px on the compositor, its lit stretch growing with it;
  // the next step opens as it lands. From the last step it fades where it is and the first step opens.
  useEffect(() => {
    const head = headRef.current, run = runRef.current
    if (!head || !run || !seen || reduced.current || READY.length < 2) return
    const els = steps()
    const nx = nextReady(tab)
    const dy = nx > tab && els[nx] && els[tab] ? els[nx].offsetTop - els[tab].offsetTop : 0
    const opt = { duration: DUR, easing: 'linear', fill: 'forwards' }
    const b = head.animate([
      { transform: 'translate3d(0, 0, 0)', opacity: 1 },
      { opacity: 1, offset: 0.96 },
      { transform: `translate3d(0, ${dy}px, 0)`, opacity: dy ? 1 : 0 },
    ], opt)
    const L = runLen.current
    const r = run.animate([{ transform: `scaleY(${L / RUN})` }, { transform: `scaleY(${(L + dy) / RUN})` }], opt)
    turnAnim.current = [b, r]
    syncTurn()
    let alive = true
    b.finished.then(() => { if (alive && live.current.threaded) select(nx) }, () => {})
    return () => { alive = false; b.cancel(); r.cancel(); turnAnim.current = null }
  }, [tab, seen, select, turn])

  const onKey = (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (!d || READY.length < 2) return
    e.preventDefault()
    const n = READY[(READY.indexOf(tab) + d + READY.length) % READY.length]
    picked.current = true
    select(n)
    steps()[n]?.focus()
  }
  const hover = (on) => (e) => { if (e.pointerType !== 'touch') { live.current.hover = on; syncTurn() } }
  const st = TABS[shown].stage

  return (
    <section ref={rootRef} className="gb-root" aria-labelledby="gb-heading">
      {/* on the desktop landing page the page's own star sky runs on behind this section (Home.jsx PageStars) */}
      <div className="gb-sky" aria-hidden>
        {SKY.map(([x, y, o], i) => <i key={i} className={i % 3 === 0 ? 'is-tw' : ''} style={{ left: x, top: y, opacity: o, animationDelay: `${-i * 1.7}s` }} />)}
      </div>
      <div className="gb-inner">
        <header className="gb-header">
          <Lit as="h2" id="gb-heading" className="gb-heading lit-pass" text="What you get back" />
          <Lit as="p" className="gb-subhead lit-pass" text="A real study, as it appears in the product: the answer, the proof behind it, and what to do next." />
        </header>
        <div ref={bodyRef} className={cx('gb-body', fit.stack && 'is-stack')} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
          <div className="gb-left">
            <div ref={railRef} className="gb-rail" role="tablist" aria-label="Studies" onKeyDown={onKey}>
              {/* the rail: the orbit's thread carried on (orbitThread.js draws it in, then hands it to this line) */}
              <span className="gb-tl" aria-hidden />
              {TABS.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={i === tab}
                  aria-disabled={!t.stage || undefined}
                  tabIndex={i === tab ? 0 : -1}
                  className={cx('gb-tab', i === tab && 'is-on', !t.stage && 'is-soon')}
                  onClick={() => { picked.current = true; select(i) }}
                >
                  {/* where this step sits on the rail (orbitThread.js lights it as its light passes) */}
                  <span className="gb-node" aria-hidden />
                  {i === tab && (
                    <span className="gb-trail" aria-hidden>
                      <span ref={headRef} className="gb-trail-head"><i ref={runRef} className="gb-trail-run" /></span>
                    </span>
                  )}
                  <span className="gb-type">{t.type}</span>
                  <Lit className="gb-question" text={t.question} />
                  {i === tab && t.desc && <span className="gb-desc">{t.desc}</span>}
                </button>
              ))}
            </div>
            <AskCta className="gb-cta" onAsk={onAsk} links={false} label="See the full report" />
          </div>
          <div className="gb-fit" style={fit.stack ? { height: 600 * fit.s } : undefined}>
            <div
              ref={stageRef}
              className={cx('gb-stage', !seen && 'is-wait')}
              style={{ '--s': fit.s }}
              role="tabpanel"
              aria-label={TABS[tab].question}
            >
              <Scene key={`${shown}-${play}`} st={st} sceneRef={sceneRef} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
