import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './saydo.css'
import { ASSET, COPY, DOTS, LENS, PEOPLE, STARS, TRACES, WIN } from './sayDoData.js'
import { createLens, still } from './sayDoMotion.js'

/* "They say one thing. They do another.", the landing page's fourth section: the objection handler after the
   report ("why trust simulated people?"). Figma website file, section 413:2 "Say vs do: the lens, dark product":
   rest 413:27, hover 413:199, end 413:373, note 413:3. Four people sit round a product page; each says one thing in a
   survey. A magnifier reads the page and shows what that person did in the test: their dotted trail lit, the survey
   line struck through, an "In the test" chip under it. The frame is laid out in its own 1280 px and scaled to fit.
   Motion: sayDoMotion.js. */

const cx = (...c) => c.filter(Boolean).join(' ')
const PHONE_W = 860 // under this the bubbles no longer fit round the page: they stack under it

// the product page (413:51), in the frame's px. The lens shows a 1.36x copy of it (zoom, so its text is crisp)
function Page({ copy }) {
  return (
    <div className="sd-page">
      <div className="sd-pg-bar" />
      <i className="sd-pg-dot" style={{ left: 16 }} /><i className="sd-pg-dot" style={{ left: 30 }} /><i className="sd-pg-dot" style={{ left: 44 }} />
      <span className="sd-pg-back">‹</span>
      <span className="sd-pg-url" />
      <span className="sd-pg-urlt">nightform.co/cedar-smoke</span>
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
      {!copy && <i className="sd-fog" />}
      <i className="sd-pg-edge" />
    </div>
  )
}

const Stop = ({ at: [x, y], cls }) => (
  <g className={cls}>
    <circle cx={x} cy={y} r="9.5" fill="none" />
    <circle cx={x} cy={y} r="3" />
  </g>
)

// the trails (413:84): white and faint, drawn in dot by dot from each avatar once seen (each dot fades in on the
// ease-pen clock, 0.42 s a leg, people 120 ms apart: note 413:12). Blue (#5EABFF) at the end is the frame's own path
// faded in over them. No masks: a drawing frame repaints only the dots that change.
function Trails() {
  return (
    <svg className="sd-traces" width="1280" height="900" viewBox="0 0 1280 900" fill="none" aria-hidden>
      {PEOPLE.map((p, i) => (
        <g key={p.id} style={{ '--i': i }}>
          {p.traces.map((t, k) => (
            <g key={t} className="sd-dots">
              {DOTS[t].map(([x, y, d], n) => <circle key={n} cx={x} cy={y} r="1.1" style={{ transitionDelay: `${160 + i * 120 + k * 420 + d}ms` }} />)}
            </g>
          ))}
          {p.traces.map((t) => <path key={t} className="sd-tr sd-tr-b" d={TRACES[t].d} />)}
          <g className="sd-stop" style={{ transitionDelay: `${160 + i * 120 + 380}ms` }}>
            <Stop at={p.stop} cls="sd-stop-w" />
            <Stop at={p.stop} cls="sd-stop-b" />
          </g>
        </g>
      ))}
    </svg>
  )
}

// the copy inside the lens (magnified page 413:131): the page without its fog, the trail being read in #2E6BE6,
// the others faint (#2A1A14 at 25%, as in the frame)
function MagTrails() {
  return (
    <svg className="sd-traces" width="1280" height="900" viewBox="0 0 1280 900" fill="none" aria-hidden>
      {PEOPLE.map((p) => (
        <g key={p.id} className={`sd-mt sd-mt-${p.id}`}>
          <g className="sd-mt-dim">
            {p.traces.map((t) => <path key={t} className="sd-tr" d={TRACES[t].d} />)}
            <Stop at={p.stop} />
          </g>
          <g className="sd-mt-lit">
            {p.traces.map((t) => <path key={t} className="sd-tr" d={TRACES[t].d} />)}
            <Stop at={p.stop} />
          </g>
        </g>
      ))}
    </svg>
  )
}

function Face({ src, size, dim }) {
  return (
    <span className={cx('sd-face', size === 28 && 'is-sm', dim && 'is-dim')}>
      <img decoding="async" alt="" src={ASSET(src)} draggable="false" />
    </span>
  )
}

function Said({ p }) {
  return (
    <span className="sd-bubble-in">
      <span className="sd-meta">In a survey</span>
      <span className="sd-said"><span className="sd-said-t">{p.said}</span></span>
    </span>
  )
}

function Did({ p }) {
  return (
    <>
      <Face src={p.chip} size={28} dim={p.chipDim} />
      <span className="sd-chip-copy">
        <span className="sd-chip-meta">In the test</span>
        <span className="sd-chip-did">{p.did}</span>
      </span>
    </>
  )
}

function Hint() {
  return (
    <p className="sd-hint">
      <span className="sd-hint-a">{COPY.hint}</span>
      <span className="sd-hint-b">{COPY.proof}</span>
    </p>
  )
}

function Link({ onAsk }) {
  return (
    <button type="button" className="sd-link" onClick={onAsk}>
      <span>{COPY.link}</span>
      <img decoding="async" className="sd-link-arrow" alt="" src={ASSET('arrow.svg')} width="28" height="28" />
    </button>
  )
}

function Asked() {
  return (
    <div className="sd-asked">
      <span className="sd-asked-k"><img decoding="async" alt="" src={ASSET('chat.svg')} width="14" height="14" />Asked</span>
      <span className="sd-asked-q">{COPY.asked}</span>
    </div>
  )
}

export default function SayDo({ onAsk }) {
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef(null)
  const fitRef = useRef(null)
  const winRef = useRef(null)
  const lensRef = useRef(null)
  const visRef = useRef(null)
  const magRef = useRef(null)
  const ctl = useRef(null)
  const geo = useRef({ s: 1, win: WIN.desk })
  const [phone, setPhone] = useState(false)
  const win = phone ? WIN.phone : WIN.desk

  // scale the frame to its column; under PHONE_W show the scene only and stack the people under it
  useLayoutEffect(() => {
    const fit = fitRef.current
    if (!fit) return
    const measure = () => {
      const w = fit.clientWidth
      const ph = w < PHONE_W
      setPhone(ph)
      const W = ph ? WIN.phone : WIN.desk
      const s = Math.min(1, w / W.w)
      geo.current = { s, win: W }
      fit.style.height = `${Math.round(W.h * s)}px`
      winRef.current.style.transform = s < 1 ? `scale(${s})` : ''
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(fit)
    return () => ro.disconnect()
  }, [phone])

  useEffect(() => {
    const root = rootRef.current
    const c = createLens({
      root, lens: lensRef.current, vis: visRef.current, mag: magRef.current,
      toFrame: (x, y) => {
        const r = winRef.current.getBoundingClientRect()
        const { s, win: W } = geo.current
        return { x: (x - r.left) / s + W.x, y: (y - r.top) / s + W.y }
      },
    })
    ctl.current = c
    // decode the photos off the main thread before the section scrolls in, so its first paint doesn't wait on them
    const near = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return
      near.disconnect()
      root.querySelectorAll('img').forEach((im) => im.decode?.().catch(() => {}))
      if (!still()) c.warm()
    }, { rootMargin: '0px 0px 150% 0px' })
    near.observe(root)
    if (still() || !('IntersectionObserver' in window)) { c.endNow(); return () => { near.disconnect(); c.destroy() } }
    // play once, the first time its top is a fifth of the way up the screen (being read, not arriving)
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { c.play(); once.disconnect() } }, { rootMargin: '0px 0px -20% 0px' })
    once.observe(fitRef.current)
    let inView = false
    const sync = () => c.pause(!inView || document.hidden)
    const watch = new IntersectionObserver((es) => { inView = es[es.length - 1].isIntersecting; sync() })
    watch.observe(root)
    document.addEventListener('visibilitychange', sync)
    return () => { near.disconnect(); once.disconnect(); watch.disconnect(); document.removeEventListener('visibilitychange', sync); c.destroy() }
  }, [phone])

  const go = (id) => () => ctl.current?.goTo(id)
  const pe = {
    onPointerEnter: (e) => ctl.current?.onEnter(e),
    onPointerMove: (e) => ctl.current?.onMove(e),
    onPointerLeave: (e) => ctl.current?.onLeave(e),
  }

  return (
    <section ref={rootRef} className={cx('sd-root', phone && 'is-phone')} aria-labelledby={`${uid}h`}>
      <div className="sd-sky" aria-hidden>
        {STARS.map(([x, y, o], i) => <i key={i} style={{ left: x, top: y, opacity: o }} />)}
      </div>
      <div className="sd-inner">
        <header className="sd-header">
          <h2 id={`${uid}h`} className="sd-heading">{COPY.heading}</h2>
          {/* two sentences, each starting its own line as in the frame */}
          <p className="sd-subhead">{COPY.subhead.split(/(?<=\.) /).map((t) => <span key={t}>{t}</span>)}</p>
        </header>
        {phone && <div className="sd-m-asked"><Asked /></div>}

        <div ref={fitRef} className="sd-fit">
          <div ref={winRef} className="sd-win" style={{ width: win.w, height: win.h }} {...pe}>
            <div className="sd-frame" style={{ left: -win.x, top: -win.y }}>
              {!phone && <div className="sd-at" style={{ left: 80, top: 240 }}><Asked /></div>}

              <div className="sd-scene">
                <div className="sd-page-at"><Page /></div>
                <Trails />
              </div>

              <div className="sd-people">
                {PEOPLE.map((p, i) => (
                  <div key={p.id} className={cx('sd-person', `is-${p.side}`)} data-p={p.id} style={{ left: p.x, top: p.y, '--i': i }}>
                    {!phone && (
                      <button type="button" className="sd-bubble" onClick={go(p.id)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) ctl.current?.goTo(p.id) }} aria-label={`In a survey: ${p.said} In the test: ${p.did}`}>
                        <Said p={p} />
                      </button>
                    )}
                    <button type="button" className="sd-face-btn" style={{ left: p.faceX }} onClick={go(p.id)} tabIndex={-1} aria-hidden>
                      <Face src={p.face} dim={p.faceDim} />
                    </button>
                  </div>
                ))}
                {PEOPLE.map((p) => (
                  <button key={p.id} type="button" className="sd-stop-btn" style={{ left: p.stop[0] - 16, top: p.stop[1] - 16 }} onClick={go(p.id)} tabIndex={-1} aria-hidden />
                ))}
              </div>

              {!phone && PEOPLE.map((p, i) => (
                <div key={p.id} className="sd-chip" data-p={p.id} style={{ left: p.chipX, top: p.chipY, '--i': i }} aria-hidden>
                  <Did p={p} />
                </div>
              ))}

              {/* the lens (413:128): above everything it passes, so nothing under it is lifted onto a layer */}
              <div ref={lensRef} className="sd-lens" aria-hidden>
                <div ref={visRef} className="sd-lens-vis">
                  <img decoding="async" className="sd-lens-shadow" alt="" src={ASSET('contact-shadow.webp')} />
                  <div className="sd-glass">
                    <div ref={magRef} className="sd-mag">
                      <div className="sd-mag-zoom" style={{ zoom: LENS.zoom }}>
                        <div className="sd-page-at"><Page copy /></div>
                        <MagTrails />
                      </div>
                    </div>
                  </div>
                  <i className="sd-bezel" />
                  <img decoding="async" className="sd-rim" alt="" src={ASSET('rim.svg')} />
                  <i className="sd-edge" />
                </div>
              </div>

              {!phone && (
                <>
                  <div className="sd-at" style={{ left: 80, top: 818 }}><Hint /></div>
                  <div className="sd-at" style={{ left: 1004, top: 808 }}><Link onAsk={onAsk} /></div>
                </>
              )}
            </div>
          </div>
        </div>

        {phone && (
          <div className="sd-m">
            <div className="sd-m-list">
              {PEOPLE.map((p, i) => (
                <div key={p.id} className="sd-m-row" data-p={p.id} style={{ '--i': i }}>
                  <button type="button" className="sd-bubble is-l" onClick={go(p.id)} aria-label={`In a survey: ${p.said} In the test: ${p.did}`}>
                    <Said p={p} />
                    <span className="sd-m-face"><Face src={p.face} dim={p.faceDim} /></span>
                  </button>
                  <div className="sd-chip" aria-hidden><Did p={p} /></div>
                </div>
              ))}
            </div>
            <Hint />
            <Link onAsk={onAsk} />
          </div>
        )}
      </div>
    </section>
  )
}
