import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './saydo.css'
import { AskCta } from './AudiencesRoom.jsx'
import { ASSET, COPY, PEOPLE, STARS, STAGE, WINX, ZP, ZM, spotXY } from './sayDoData.js'
import { createLens, still } from './sayDoMotion.js'

/* "They say one thing. They do another.", the landing page's fourth section: the objection handler after the
   report ("why trust simulated people?"). Figma website file, section 413:2 (dark nightform page).
   Nov 27 rework: one product page in a Safari-style window, nothing round it. Four spots on the page catch the lens
   (they breathe until found, then show that person's face). On a spot, the person's cursor plays inside the glass and
   one card opens beside the lens: the survey line struck through, then what they did in the test. The lens tours the
   four spots once when seen; a mouse takes it over at any moment, a tap on a face sends it there.
   Motion: sayDoMotion.js. */

const cx = (...c) => c.filter(Boolean).join(' ')
const PHONE_W = 860 // under this the card can't sit beside the lens: it moves under the window

// Safari's compact toolbar (dark), drawn in the page's px
function Toolbar() {
  return (
    <div className="sd-tb">
      <span className="sd-tb-lights"><i className="is-r" /><i className="is-y" /><i className="is-g" /></span>
      <svg className="sd-tb-ic" style={{ left: 70 }} width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="2.2" stroke="currentColor" strokeWidth="1.1" /><path d="M6.2 3.2v9.6" stroke="currentColor" strokeWidth="1.1" /></svg>
      <svg className="sd-tb-ic" style={{ left: 98 }} width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M9.8 3.6L5.6 8l4.2 4.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <svg className="sd-tb-ic is-off" style={{ left: 118 }} width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6.2 3.6L10.4 8l-4.2 4.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span className="sd-tb-url">
        <svg width="9" height="10" viewBox="0 0 9 10" fill="none"><rect x="0.6" y="4.2" width="7.8" height="5.2" rx="1.3" fill="currentColor" /><path d="M2.3 4.4V3a2.2 2.2 0 014.4 0v1.4" stroke="currentColor" strokeWidth="1.1" /></svg>
        <span>nightform.co</span>
        <svg className="sd-tb-reload" width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M10 6a4 4 0 11-1.2-2.85M10 1.8v2.4H7.6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <svg className="sd-tb-ic" style={{ left: 618 }} width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2.4v7.2M5.4 4.8L8 2.2l2.6 2.6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /><path d="M5.2 6.6H4.4a1 1 0 00-1 1v5a1 1 0 001 1h7.2a1 1 0 001-1v-5a1 1 0 00-1-1h-.8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" /></svg>
      <svg className="sd-tb-ic" style={{ left: 646 }} width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3.4v9.2M3.4 8h9.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
      <svg className="sd-tb-ic" style={{ left: 674 }} width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2.2" y="4.6" width="9" height="9" rx="1.8" stroke="currentColor" strokeWidth="1.1" /><path d="M5 2.6h6.6a1.8 1.8 0 011.8 1.8V11" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" /></svg>
    </div>
  )
}

// a spot on the page: breathes until found, then shows whose it was
function Spot({ p }) {
  return (
    <span className={cx('sd-spot', `sd-spot-${p.id}`)} style={{ left: p.mk[0], top: p.mk[1] }}>
      <i className="sd-spot-ring" /><i className="sd-spot-dot" />
      <img decoding="async" className="sd-spot-face" alt="" src={ASSET(p.face)} draggable="false" />
    </span>
  )
}

// that person's cursor, inside the glass only
function Cursor({ p }) {
  return (
    <span className="sd-cur" data-cur={p.id}>
      <i className="sd-cur-tap" />
      <svg className="sd-cur-arrow" width="12" height="16" viewBox="0 0 12 16" fill="none"><path d="M1 1v12.2l3.2-3 2.1 4.9 2-0.9-2.1-4.8H10.6L1 1z" fill="#fff" stroke="#111" strokeWidth="0.9" strokeLinejoin="round" /></svg>
      <img decoding="async" className="sd-cur-face" alt="" src={ASSET(p.face)} draggable="false" />
    </span>
  )
}

// the product page (413:51) in its own px; the lens shows a copy of it at ZM (zoom, so its text is crisp)
function Page({ copy }) {
  return (
    <div className="sd-page">
      <Toolbar />
      <div className="sd-pg">
        <span className="sd-pg-logo">nightform</span>
        <span className="sd-pg-nav" style={{ left: 524 }}>Shop</span>
        <span className="sd-pg-nav" style={{ left: 568 }}>Scents</span>
        <span className="sd-pg-nav" style={{ left: 624 }}>Journal</span>
        <img decoding="async" className="sd-pg-photo" alt="" src={ASSET('photo.webp')} draggable="false" />
        <span className="sd-pg-crumb">Eau de parfum</span>
        <span className="sd-pg-title">Cedar Smoke</span>
        <span className="sd-pg-stars">★★★★★</span>
        <span className="sd-pg-reviews">214 reviews</span>
        <span className="sd-pg-price">$96</span>
        <span className="sd-pg-desc">Smoked cedar, vetiver and a trace of black pepper. 50 ml.</span>
        <span className="sd-pg-bag">Add to bag</span>
        <i className="sd-pg-rule" />
        <span className="sd-pg-notes-t">Notes</span>
        <span className="sd-pg-notes">Bergamot, pink pepper, cedar smoke, vetiver, amber</span>
        <span className="sd-pg-rail">You may also like</span>
        <img decoding="async" className="sd-pg-also" style={{ top: 116 }} alt="" src={ASSET('spray.webp')} draggable="false" />
        <span className="sd-pg-name" style={{ top: 236 }}>Travel spray, 10 ml</span>
        <span className="sd-pg-cost" style={{ top: 254 }}>$28</span>
        <img decoding="async" className="sd-pg-also" style={{ top: 284 }} alt="" src={ASSET('candle.webp')} draggable="false" />
        <span className="sd-pg-name" style={{ top: 404 }}>Mahogany candle</span>
        <span className="sd-pg-cost" style={{ top: 422 }}>$42</span>
      </div>
      {PEOPLE.map((p) => <Spot key={p.id} p={p} />)}
      {copy && PEOPLE.map((p) => <Cursor key={p.id} p={p} />)}
    </div>
  )
}

// the card beside the lens: what they said in a survey (struck through), then what they did in the test
function Card({ p, on }) {
  return (
    <div className={cx('sd-card', on ? 'is-in' : 'is-out')} key={p.id}>
      <img decoding="async" className="sd-card-face" alt="" src={ASSET(p.face)} draggable="false" />
      <div className="sd-card-copy">
        <span className="sd-card-row">
          <span className="sd-card-k">In a survey</span>
          <span className="sd-card-said"><span className="sd-card-said-t">{p.said}</span></span>
        </span>
        <span className="sd-card-row sd-card-did-row">
          <span className="sd-card-k is-blue">In the test</span>
          <span className="sd-card-did">{p.did}</span>
        </span>
      </div>
    </div>
  )
}

export default function SayDo({ onAsk }) {
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef(null)
  const fitRef = useRef(null)
  const innerRef = useRef(null)
  const stageRef = useRef(null)
  const lensRef = useRef(null)
  const visRef = useRef(null)
  const magRef = useRef(null)
  const ctl = useRef(null)
  const scaleRef = useRef(1)
  const [phone, setPhone] = useState(false)
  const [active, setActive] = useState(-1) // whose card is open
  const [last, setLast] = useState(-1) // whose card is showing (it stays while it leaves)
  const [found, setFound] = useState(() => new Set())
  const allFound = found.size === PEOPLE.length

  // scale the stage to its column
  useLayoutEffect(() => {
    const fit = fitRef.current
    if (!fit) return
    const measure = () => {
      const w = fit.clientWidth
      setPhone(w < PHONE_W)
      const s = Math.min(1, w / STAGE.w)
      scaleRef.current = s
      fit.style.height = `${Math.round(STAGE.h * s)}px`
      stageRef.current.style.transform = s < 1 ? `scale(${s})` : ''
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(fit)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const c = createLens({
      root: innerRef.current, lens: lensRef.current, vis: visRef.current, mag: magRef.current,
      toStage: (x, y) => {
        const r = stageRef.current.getBoundingClientRect()
        const s = scaleRef.current
        return { x: (x - r.left) / s, y: (y - r.top) / s }
      },
      onActive: (i) => {
        setActive(i)
        if (i >= 0) setLast(i)
        if (i >= 0) setFound((f) => (f.has(i) ? f : new Set(f).add(i)))
      },
    })
    ctl.current = c
    // decode the photos before the section scrolls in, so its first paint doesn't wait on them
    const near = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return
      near.disconnect()
      root.querySelectorAll('img').forEach((im) => im.decode?.().catch(() => {}))
      if (!still()) c.warm()
    }, { rootMargin: '0px 0px 150% 0px' })
    near.observe(root)
    if (still() || !('IntersectionObserver' in window)) {
      c.endNow()
      setFound(new Set(PEOPLE.map((_, i) => i)))
      return () => { near.disconnect(); c.destroy() }
    }
    // play once, the first time its top is a fifth of the way up the screen (being read, not arriving)
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { c.play(); once.disconnect() } }, { rootMargin: '0px 0px -20% 0px' })
    once.observe(fitRef.current)
    let inView = false
    const sync = () => {
      const off = !inView || document.hidden
      innerRef.current?.classList.toggle('is-off', off)
      c.pause(off)
    }
    const watch = new IntersectionObserver((es) => { inView = es[es.length - 1].isIntersecting; sync() })
    watch.observe(root)
    document.addEventListener('visibilitychange', sync)
    return () => { near.disconnect(); once.disconnect(); watch.disconnect(); document.removeEventListener('visibilitychange', sync); c.destroy() }
  }, [])

  const go = (i) => () => ctl.current?.goTo(i)
  const pe = {
    onPointerEnter: (e) => ctl.current?.onEnter(e),
    onPointerMove: (e) => ctl.current?.onMove(e),
    onPointerLeave: (e) => ctl.current?.onLeave(e),
  }
  const cur = active >= 0 ? PEOPLE[active] : null
  const shown = last >= 0 ? PEOPLE[last] : null

  return (
    <section ref={rootRef} className={cx('sd-root', phone && 'is-phone', allFound && 'is-end', ...[...found].map((i) => `f-${PEOPLE[i].id}`), cur && `a-${cur.id}`)} aria-labelledby={`${uid}h`}>
      <div className="sd-sky" aria-hidden>
        {STARS.map(([x, y, o], i) => <i key={i} style={{ left: x, top: y, opacity: o }} />)}
      </div>
      <div ref={innerRef} className="sd-inner">
        <header className="sd-header">
          <h2 id={`${uid}h`} className="sd-heading">{COPY.heading}</h2>
          {/* two sentences, each starting its own line as in the frame */}
          <p className="sd-subhead">{COPY.subhead.split(/(?<=\.) /).map((t) => <span key={t}>{t}</span>)}</p>
        </header>

        <div ref={fitRef} className="sd-fit">
          <div ref={stageRef} className="sd-stage" style={{ width: STAGE.w, height: STAGE.h }}>
            <div className="sd-win" style={{ left: WINX }} {...pe}>
              <div className="sd-win-page" style={{ zoom: ZP }}><Page /></div>
              <i className="sd-win-edge" />
              {PEOPLE.map((p, i) => {
                const [x, y] = spotXY(p)
                return <button key={p.id} type="button" className="sd-spot-btn" style={{ left: x - WINX - 28, top: y - 28 }} onClick={go(i)} tabIndex={-1} aria-hidden />
              })}
            </div>

            {/* the lens: above everything it passes, so nothing under it is lifted onto a layer */}
            <div ref={lensRef} className={cx('sd-lens', cur && 'is-hit')} aria-hidden>
              <div ref={visRef} className="sd-lens-vis">
                <img decoding="async" className="sd-lens-shadow" alt="" src={ASSET('contact-shadow.webp')} />
                <div className="sd-glass">
                  <div ref={magRef} className="sd-mag">
                    <div style={{ zoom: ZM }}><Page copy /></div>
                  </div>
                </div>
                <i className="sd-bezel" />
                <img decoding="async" className="sd-rim" alt="" src={ASSET('rim.svg')} />
                <i className="sd-edge" />
                <i className="sd-hit" />
              </div>
              {!phone && (
                <div className={cx('sd-card-at', `is-${shown?.side || 'r'}`)}>
                  {shown && <Card p={shown} on={!!cur} />}
                </div>
              )}
            </div>
          </div>
        </div>

        {phone && <div className="sd-m-card" aria-hidden>{shown && <Card p={shown} on={!!cur} />}</div>}

        <div className="sd-foot">
          <div className="sd-who">
            <div className="sd-faces" role="group" aria-label="The four people">
              {PEOPLE.map((p, i) => (
                <button key={p.id} type="button" className={cx('sd-face-btn', found.has(i) && 'is-found', active === i && 'is-on')} onClick={go(i)}
                  aria-label={`In a survey: ${p.said} In the test: ${p.did}`} aria-pressed={active === i}>
                  <img decoding="async" alt="" src={ASSET(p.face)} draggable="false" />
                </button>
              ))}
            </div>
            <p className="sd-hint" aria-live="polite">
              <span className="sd-hint-a">{COPY.hint}</span>
              <span className="sd-hint-b">{COPY.proof}</span>
            </p>
          </div>
          <AskCta className="sd-cta" onAsk={onAsk} links={false} label={COPY.link} />
        </div>
      </div>
    </section>
  )
}
