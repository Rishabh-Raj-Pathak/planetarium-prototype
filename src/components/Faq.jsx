import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './faq.css'
import { PlanetMark } from './AudiencesOrbit.jsx'
import { CARD, GROUPS, HEADING, PITCH, QUESTIONS, ROW0, STARS, SUB } from './faqData.js'
import { CSS_EASE, startFaq, still } from './faqMotion.js'

/* "Ask the hard questions first", the landing page's FAQ as a star chart (Figma website file, Desktop - 1 693:177;
   states and motion notes in 697:177, Dec 3). Near the end of the page the visitor has seen what Planetarium does and
   what it costs; what stops them now are the hard questions. The 11 questions of the live site's FAQ are stars in
   three constellations, in the order buyers ask them: before you trust it, before your first test, before you pay
   (serial position: trust opens the chart, money closes it; Miller: 5, 4 and 2). The open question is lit, and its
   answer runs down to one card under the chart, so only one answer is ever open (Hick). Every row, star included, is
   the target (Fitts), and it answers within 100 ms (Doherty): the label goes white and the star flares at once, the
   card swaps when the light lands. Anything else goes to "Talk to a person", the unlit star.

   Motion: faqMotion.js. Under 1000 wide (the chart would scale under 0.78) it is an accordion with the same copy. */

const cx = (...c) => c.filter(Boolean).join(' ')
const groupOf = (i) => QUESTIONS[i].g
const INDEX = GROUPS.map((_, g) => QUESTIONS.map((q, i) => (q.g === g ? i : -1)).filter((i) => i >= 0))
const posIn = (i) => INDEX[groupOf(i)].indexOf(i)

function Chevron() {
  return (
    <svg className="fq-chev" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M4.5 2.5 L7.5 6 L4.5 9.5" stroke="#9e9e9e" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* the lines of an answer, as the card's 552 px column breaks them (measured once the fonts are in), so each line can
   rise on its own */
function measure(box) {
  return [...box.children].map((p) => {
    const node = p.firstChild
    const text = node?.textContent || ''
    const range = document.createRange()
    const lines = []
    let start = 0, top = null
    for (let k = 0; k < text.length; k++) {
      if (text[k] === ' ') continue
      range.setStart(node, k)
      range.setEnd(node, k + 1)
      const r = range.getClientRects()[0]
      if (!r) continue
      if (top === null) top = r.top
      else if (r.top > top + 4) { lines.push(text.slice(start, k).trim()); start = k; top = r.top }
    }
    lines.push(text.slice(start).trim())
    // no stub of a last line ("for them."): the line before gives it a word, as in the frames ("winner for them.")
    const n = lines.length
    if (n > 1 && lines[n - 1].length < 16) {
      const cut = lines[n - 2].lastIndexOf(' ')
      if (cut > 0) { lines[n - 1] = `${lines[n - 2].slice(cut + 1)} ${lines[n - 1]}`; lines[n - 2] = lines[n - 2].slice(0, cut) }
    }
    return lines
  })
}

function Answer({ i, lines }) {
  const Q = QUESTIONS[i]
  return (
    <>
      <div className="fq-qa">
        <h3 className="fq-cq" data-rise>{Q.q}</h3>
        <p className="fq-ca">
          {lines ? lines.map((l, k) => <span key={k} className="fq-line" data-rise>{l}</span>) : <span className="fq-line is-free" data-rise>{Q.a}</span>}
        </p>
      </div>
      {Q.link && (
        <a className="fq-link" data-rise href={Q.link.href}>
          <span>{Q.link.label}</span>
          <Chevron />
        </a>
      )}
    </>
  )
}

/* ---- under 1000 wide: the same questions as an accordion, one open at a time, the first open */
function Stack({ onAsk, uid }) {
  const [open, setOpen] = useState(0)
  const toggle = (i) => setOpen((o) => (o === i ? -1 : i))
  const onKey = (e, i) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i) }
  }
  return (
    <section className="fq-root is-stack" aria-labelledby={`${uid}h`}>
      <div className="fq-s-head">
        <h2 id={`${uid}h`} className="fq-h">{HEADING}</h2>
        <p className="fq-sub">{SUB}</p>
      </div>
      {GROUPS.map((G, g) => (
        <div key={G.name} className="fq-s-group" role="group" aria-labelledby={`${uid}g${g}`}>
          <h3 id={`${uid}g${g}`} className="fq-name" style={{ color: `rgb(${G.c0.join(',')})` }}>{G.name}</h3>
          <ul className="fq-s-list">
            {INDEX[g].map((i) => {
              const Q = QUESTIONS[i]
              const on = open === i
              return (
                <li key={i} className={cx('fq-s-item', on && 'is-open')}>
                  <h4 className="fq-s-qh">
                    <button type="button" id={`${uid}b${i}`} className="fq-s-q" aria-expanded={on} aria-controls={`${uid}p${i}`} onClick={() => toggle(i)} onKeyDown={(e) => onKey(e, i)}>
                      <span>{Q.q}</span>
                      <svg className="fq-s-chev" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                        <path d="M2.5 4.5 L6 7.5 L9.5 4.5" stroke="#9e9e9e" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </h4>
                  <div id={`${uid}p${i}`} role="region" aria-labelledby={`${uid}b${i}`} className="fq-s-panel" hidden={!on}>
                    <p className="fq-ca">{Q.a}</p>
                    {Q.link && <a className="fq-link" href={Q.link.href}><span>{Q.link.label}</span><Chevron /></a>}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      <button type="button" className="fq-talk is-stack" onClick={() => onAsk?.()} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAsk?.() } }}>
        <span className="fq-talk-l">Something else?</span>
        <span className="fq-talk-a"><span className="fq-talk-t">Talk to a person</span><Chevron /></span>
      </button>
    </section>
  )
}

export default function Faq({ onAsk }) {
  const uid = useId()
  const rootRef = useRef(null)
  const measureRef = useRef(null)
  const cardInRef = useRef(null)
  const swapRef = useRef(null)
  const oldRef = useRef(null)
  const btnRefs = useRef([])
  const ctl = useRef(null)
  const [stack, setStack] = useState(false)
  const [reduced] = useState(() => still())
  const [picked, setPicked] = useState(0)
  const [shown, setShown] = useState(0)
  const [leaving, setLeaving] = useState(null)
  const [lines, setLines] = useState(null)
  const shownRef = useRef(0)
  const landed = useRef(reduced) // has an answer's light landed yet (before that, a pick opens its answer at once)

  // under 1000 wide the chart would scale its 16 px questions under 12.5 px: the accordion instead
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el?.parentElement) return
    const host = el.parentElement
    const fit = () => { const w = host.clientWidth; if (w >= 200) setStack(w < 1000) } // a collapsed or hidden page (0 or 1 px) isn't a phone
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(host)
    return () => ro.disconnect()
  }, [])

  // the card's answers, broken into lines as the 552 px column breaks them
  useEffect(() => {
    if (stack) return
    let live = true
    const run = () => { if (live && measureRef.current) setLines(measure(measureRef.current)) }
    if (document.fonts?.ready) document.fonts.ready.then(run)
    else run()
    return () => { live = false }
  }, [stack])

  const land = useCallback((i) => {
    landed.current = true
    if (i === shownRef.current) return
    setLeaving(shownRef.current)
    shownRef.current = i
    setShown(i)
  }, [])

  useLayoutEffect(() => {
    if (stack) return
    const root = rootRef.current
    const c = startFaq({
      root,
      initial: 0,
      onPhase: (p) => { root.dataset.phase = p },
      onLand: land,
    })
    ctl.current = c
    return () => { c.destroy(); ctl.current = null }
  }, [stack, land])

  // the card follows its answer: the height on a spring, the new lines rise 8 px 40 ms apart while the old ones go
  const first = useRef(true)
  useLayoutEffect(() => {
    if (stack || !cardInRef.current) return
    const h = cardInRef.current.offsetHeight
    if (first.current) { first.current = false; ctl.current?.cardHeight(h, true); return }
    ctl.current?.cardHeight(h)
  }, [shown, lines, stack])

  const rise = useRef([])
  useLayoutEffect(() => {
    if (stack || leaving === null) return
    rise.current.forEach((a) => a?.cancel())
    const items = swapRef.current ? [...swapRef.current.querySelectorAll('[data-rise]')] : []
    rise.current = reduced
      ? [swapRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: CSS_EASE.fadeIn, fill: 'backwards' })]
      : items.map((el, k) => el.animate(
        [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }],
        { duration: 400, delay: 40 * k, easing: CSS_EASE.out, fill: 'backwards' },
      ))
    const old = oldRef.current
    const out = old?.animate([{ opacity: +getComputedStyle(old).opacity }, { opacity: 0 }], { duration: reduced ? 240 : 120, easing: CSS_EASE.accel, fill: 'forwards' })
    let live = true
    if (out) out.finished.then(() => { if (live) setLeaving(null) }, () => {})
    else setLeaving(null)
    return () => { live = false }
  }, [leaving, shown, stack, reduced])

  const pick = (i) => {
    const done = rootRef.current?.dataset.phase === 'done'
    if (i === picked && done) return
    setPicked(i)
    // a pick before the first answer has landed (the chart still drawing, or just finished by this click's focus):
    // the chart finishes at once and the card opens on this question
    if (!done || !landed.current) { shownRef.current = i; setShown(i) }
    ctl.current?.pick(i)
  }

  const onRowKey = (e, i) => {
    let to = null
    const g = groupOf(i), k = posIn(i)
    if (e.key === 'ArrowDown') to = (i + 1) % QUESTIONS.length
    else if (e.key === 'ArrowUp') to = (i - 1 + QUESTIONS.length) % QUESTIONS.length
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const ng = (g + (e.key === 'ArrowRight' ? 1 : GROUPS.length - 1)) % GROUPS.length
      to = INDEX[ng][Math.min(k, INDEX[ng].length - 1)]
    } else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = QUESTIONS.length - 1
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); return }
    if (to === null) return
    e.preventDefault()
    btnRefs.current[to]?.focus()
    pick(to)
  }

  if (stack) return <Stack onAsk={onAsk} uid={uid} />

  const litG = groupOf(picked)
  const dim = picked !== shown && !reduced
  return (
    <section ref={rootRef} className="fq-root" aria-labelledby={`${uid}h`} data-phase={reduced ? 'done' : 'pre'} data-lit={litG}
      onFocus={() => ctl.current?.finish()}>
      <div className="fq-sky" aria-hidden />
      <div className="fq-stage">
        <img className="fq-base" src="/home/faq/base.webp" alt="" draggable="false" decoding="async" />
        <canvas className="fq-cv" aria-hidden />
        <i className="fq-seen" data-fq-seen aria-hidden />

        {/* 693:179 */}
        <div className="fq-copy">
          <h2 id={`${uid}h`} className="fq-h">{HEADING}</h2>
          <p className="fq-sub">{SUB}</p>
        </div>

        {GROUPS.map((G, g) => (
          <div key={G.name} className="fq-group" role="group" aria-labelledby={`${uid}g${g}`}>
            <h3 id={`${uid}g${g}`} className="fq-name" data-fq-name style={{ left: G.x, color: `rgb(${G.c0.join(',')})` }}>{G.name}</h3>
            <ul className="fq-list">
              {INDEX[g].map((i, k) => {
                const [sx, sy] = STARS[i]
                const top = ROW0 + PITCH * k - 8
                const on = picked === i
                return (
                  <li key={i} className={cx('fq-li', on && 'is-open')} data-g={g} data-fq-row style={{ left: G.x, top }}>
                    <button ref={(el) => { btnRefs.current[i] = el }} type="button" className="fq-row"
                      aria-controls={`${uid}a`} aria-current={on ? 'true' : undefined}
                      onClick={() => pick(i)} onKeyDown={(e) => onRowKey(e, i)}>
                      <span className="fq-star" aria-hidden style={{ left: sx - G.x - 32, top: sy - top - 32, opacity: 1 - 0.1 * k }}>
                        <span className="fq-tw" style={{ animationDuration: `${3 + ((i * 5) % 7) / 2}s`, animationDelay: `${-((i * 1.7) % 6).toFixed(1)}s` }}>
                          <i className="fq-sp fq-sp-s" />
                          <i className={`fq-sp fq-sp-l is-${G.sprite}`} />
                        </span>
                        <i className={`fq-sp fq-hot is-${G.sprite}`} />
                      </span>
                      <i className="fq-flare" data-g={g} aria-hidden style={{ left: sx - G.x - 80, top: sy - top - 100 }} />
                      <span className="fq-q">{QUESTIONS[i].q}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}

        {/* 693:239: the unlit star, a question that isn't on the chart yet */}
        <button type="button" className="fq-talk" data-fq-talk
          onClick={() => onAsk?.()}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAsk?.() } }}
          onMouseEnter={() => ctl.current?.talk(true)} onMouseLeave={() => ctl.current?.talk(false)}
          onFocus={() => ctl.current?.talk(true)} onBlur={() => ctl.current?.talk(false)}>
          <span className="fq-talk-l">Something else?</span>
          <span className="fq-talk-a"><span className="fq-talk-t">Talk to a person</span><Chevron /></span>
        </button>

        {/* the light on the answer path */}
        <i className="fq-comet" aria-hidden />
        <i className="fq-comet" aria-hidden />

        {/* 693:246: the answer card */}
        <div className="fq-card" data-fq-card style={{ left: CARD.x, top: CARD.y, width: CARD.w }}>
          <i className="fq-cb fq-cb-top" aria-hidden />
          <i className="fq-cb fq-cb-mid" aria-hidden />
          <i className="fq-cb fq-cb-bot" aria-hidden />
          <span className="fq-tl" data-tl={groupOf(shown)} aria-hidden><i /><i /><i /></span>
          <div ref={cardInRef} className="fq-card-in">
            <div className="fq-sender">
              <span className="fq-mark"><PlanetMark /></span>
              <span>Planetarium</span>
            </div>
            <div className="fq-swapwrap">
              <div ref={swapRef} id={`${uid}a`} className={cx('fq-swap', dim && 'is-dim')} aria-live="polite" aria-atomic="true">
                <Answer i={shown} lines={lines?.[shown]} />
              </div>
              {leaving !== null && (
                <div ref={oldRef} className={cx('fq-swap fq-swap-old', !reduced && 'is-dim')} aria-hidden inert>
                  <Answer i={leaving} lines={lines?.[leaving]} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* the answers as the card's column breaks them */}
      <div ref={measureRef} className="fq-measure" aria-hidden>
        {QUESTIONS.map((Q) => <p key={Q.q} className="fq-ca">{Q.a}</p>)}
      </div>
    </section>
  )
}
