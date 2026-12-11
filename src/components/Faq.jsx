import { Fragment, memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './faq.css'
import FrameSky from './FrameSky.jsx'
import PrimaryCta from './PrimaryCta.jsx'
import { COUNT, GROUPS } from './faqData.js'

/* "FAQ", the landing page's eighth section (Figma website file: 1177:885 in Desktop - 1, 1440 x 1260; states and notes
   in 1179:890). By now the visitor wonders whether a simulated audience can be trusted (Zac: people don't trust
   synthetic data yet). Left, like onboarding: the question, the reason to trust it, one next step (Book a demo, the
   only colour on the left: Von Restorff), pinned while the questions scroll past. Right: plain rows on the hero's guide
   line, the whole row is the target (Fitts), grouped the way buyers ask, eight on screen and three behind See all
   (serial position, Miller, Hick).

   Motion (note 1179:1457, animation.md; transform and opacity only):
   - Planetarium answers the way the product does: three dots by its name for 160 ms, the first sentence comes up in
     white, then the rest follows line by line, each line rising 8px, 40 ms apart, on --ease-out. The first answer
     arrives once, when the section is seen.
   - One answer is open at a time. The layout changes at once; every row slides from where it was on one spring
     (response 0.38, damping 0.92), and the answers are revealed and folded away by a mask that moves with them
     (counter-moving it and its content), so no height is ever animated. A new click carries on from where things are.
   - The light in the divider drains from the old row and runs in from the left on the new one in 320 ms. Hover
     brightens the row's line in 160 ms.
   - Reduced motion: no dots, no slide; answers crossfade in 240 ms.
   Layout: the 1440 frame, zoomed under 1440 (CSS zoom keeps layout real), single column at 1000 and under. */

const cx = (...c) => c.filter(Boolean).join(' ')
const W = 1440
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const MORE = GROUPS.reduce((n, g) => n + g.items.filter((i) => i.more).length, 0)

// the frame's stars (1177:1025), repeated a frame down so the sky keeps going when the list grows past 1260
const SKY = [[1204,392,.2],[798,8,.2],[1384,1084,.2],[366,54,.2],[822,1180,.28],[880,182,.2],[80,390,.2],[240,190,.28],[1170,846,.2],[170,362,.36],[116,750,.2],[438,766,.2],[776,762,.28],[850,168,.36],[856,990,.2],[1350,514,.28],[614,552,.28],[1380,524,.2],[74,512,.28],[1042,742,.28],[694,614,.2],[436,844,.2],[1332,1154,.36],[960,804,.2],[1112,372,.36],[378,192,.28],[212,560,.2],[714,334,.2],[586,2,.2],[412,156,.2],[1142,678,.28],[592,724,.36],[476,632,.2],[1176,206,.2],[728,22,.2],[1424,152,.28],[866,242,.28],[686,1002,.2]]
const STARS = [...SKY, ...SKY.map(([x, y, a]) => [x, y + 1260, a])]

// a damped spring from 0 to 1, sampled at 120 Hz for Web Animations (animation.md 5.1 and 5.3)
const SPRING = { response: 0.38, damping: 0.92 }
function springPath({ response, damping }) {
  const w0 = (2 * Math.PI) / response, k = damping * w0, wd = w0 * Math.sqrt(1 - damping * damping), b = (k * -1) / wd
  const x = (t) => 1 + Math.exp(-k * t) * (-1 * Math.cos(wd * t) + b * Math.sin(wd * t))
  const out = []
  for (let n = 0; n < 240; n++) {
    const v = x(n / 120)
    out.push(v)
    if (n > 12 && Math.abs(v - 1) < 0.0006) break
  }
  out[out.length - 1] = 1
  return out
}
const PATH = springPath(SPRING)
const DUR = (PATH.length - 1) * (1000 / 120)
const move = (el, f) => el.animate(PATH.map((p) => ({ transform: f(p) })), { duration: DUR, easing: 'linear' })

const Mark = () => <img src="/home/icons/planetarium-mark-14.svg" width="14" height="14" alt="" />

// the detail text, a span per word so the lines can arrive one by one (Faq measures where each word wrapped)
const Words = ({ text }) => text.split(' ').map((w, i) => <Fragment key={i}><span className="fq-w">{w}</span>{' '}</Fragment>)

function Answer({ item, id }) {
  return (
    <div className="fq-answer" id={id} role="region" aria-label={item.q}>
      <div className="fq-sender">
        <Mark />
        <span className="fq-sender-name">Planetarium</span>
        <span className="fq-typing" aria-hidden><i /><i /><i /></span>
      </div>
      <div className="fq-content">
        <div className="fq-body">
          <p className="fq-short">{item.short}</p>
          <p className="fq-detail"><Words text={item.detail} /></p>
        </div>
        {item.link && (
          <a className="fq-link fq-w" href={item.link.href} target="_blank" rel="noreferrer">
            <span>{item.link.label}</span><img className="fq-go" src="/home/faq/chevron-down.svg" width="16" height="16" alt="" />
          </a>
        )}
      </div>
    </div>
  )
}

function Row({ item, open, leaving, onToggle, fresh }) {
  const aid = `fq-a-${item.id}`
  return (
    <div className={cx('fq-row', open && 'is-open', fresh && 'is-fresh')} data-flip={item.id}>
      <h3 className="fq-q">
        <button type="button" className="fq-qbtn" aria-expanded={open} aria-controls={open ? aid : undefined} onClick={() => onToggle(item.id)}>
          <span className="fq-qtext">{item.q}</span>
          <img className="fq-toggle" src="/home/faq/toggle.svg" width="8.803" height="28" alt="" />
        </button>
      </h3>
      {(open || leaving) && (
        <div className={cx('fq-mask', leaving && 'is-leaving')} data-mask={item.id}>
          <div className="fq-mask-in"><Answer item={item} id={open ? aid : undefined} /></div>
        </div>
      )}
      <span className="fq-line" aria-hidden />
      <span className="fq-lightbox" aria-hidden><span className="fq-light"><i className="fq-glow" /><i className="fq-core" /></span></span>
    </div>
  )
}

function Faq({ onAsk }) {
  const rootRef = useRef(null)
  const listRef = useRef(null)
  const [fit, setFit] = useState({ z: 1, stack: false })
  const [isStill] = useState(still)
  const [open, setOpen] = useState('real') // state 1: the first question starts open
  const [all, setAll] = useState(false)
  const [leaving, setLeaving] = useState(null) // the answer folding away
  const [fresh, setFresh] = useState(null) // rows that just appeared (See all)
  const before = useRef(null) // where everything was, measured just before a change
  const running = useRef([])
  const arrive = useRef(null) // the answer to play in: its id, set by a click or the first sight

  // the 1440 frame zoomed to the column under 1440 (never up); 1000 and under, one column
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth
      const stack = w <= 1000
      const z = stack ? 1 : Math.min(1, w / W)
      setFit((f) => (Math.abs(f.z - z) < 0.0005 && f.stack === stack ? f : { z, stack }))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [])

  // where every row, label and link sits now (on screen, so a move in flight is measured where it is)
  const snapshot = () => {
    const m = new Map()
    listRef.current?.querySelectorAll('[data-flip]').forEach((el) => m.set(el.dataset.flip, el.getBoundingClientRect().top))
    return m
  }
  const change = useCallback((fn) => {
    if (!isStill) before.current = snapshot()
    for (const a of running.current) a.cancel()
    running.current = []
    fn()
  }, [isStill])

  const now = useRef({ open, all })
  now.current = { open, all }

  const toggle = useCallback((id) => change(() => {
    const cur = now.current.open
    const next = cur === id ? null : id
    arrive.current = next
    setFresh(null)
    setLeaving(isStill ? null : cur)
    setOpen(next)
  }), [change, isStill])

  const toggleAll = useCallback(() => change(() => {
    const next = !now.current.all
    const cur = now.current.open
    const hidden = GROUPS.some((g) => g.items.some((i) => i.id === cur && i.more))
    arrive.current = null
    setLeaving(null)
    setFresh(next ? new Set(GROUPS.flatMap((g) => g.items.filter((i) => i.more).map((i) => i.id))) : null)
    if (!next && hidden) setOpen(null)
    setAll(next)
  }), [change])

  // after a change: each thing slides from where it was; the opening answer is revealed and the old one folded away
  // by moving their masks with the rows; then the new answer arrives line by line
  useLayoutEffect(() => {
    const list = listRef.current
    const was = before.current
    before.current = null
    if (!list) return
    const zoom = fit.stack ? 1 : fit.z
    const anims = []
    if (was) {
      list.querySelectorAll('[data-flip]').forEach((el) => {
        const from = was.get(el.dataset.flip)
        if (from === undefined) return
        const d = (from - el.getBoundingClientRect().top) / zoom
        if (Math.abs(d) < 0.5) return
        anims.push(move(el, (p) => `translateY(${(d * (1 - p)).toFixed(2)}px)`))
      })
      list.querySelectorAll('[data-mask]').forEach((mask) => {
        const inner = mask.firstElementChild
        const h = mask.offsetHeight
        const out = mask.classList.contains('is-leaving')
        anims.push(move(mask, (p) => `translateY(${(-h * (out ? p : 1 - p)).toFixed(2)}px)`))
        anims.push(move(inner, (p) => `translateY(${(h * (out ? p : 1 - p)).toFixed(2)}px)`))
      })
    }
    running.current = anims
    const done = anims.length ? Promise.all(anims.map((a) => a.finished)) : Promise.resolve()
    done.then(() => { running.current = []; setLeaving(null) }, () => {})
    // the answer arriving: each word learns which line it fell on, so the lines rise one after another
    const id = arrive.current
    arrive.current = null
    if (id && !isStill) play(list, id)
  }, [open, all, fit.z, fit.stack, isStill])

  // the first answer arrives once, when the questions are seen (animation.md: a fifth of the way up the screen)
  useEffect(() => {
    if (isStill) return
    const list = listRef.current
    if (!list || !('IntersectionObserver' in window)) return
    list.classList.add('is-waiting')
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return
      io.disconnect()
      list.classList.remove('is-waiting')
      play(list, 'real')
    }, { rootMargin: '0px 0px -20% 0px' })
    io.observe(list)
    return () => { io.disconnect(); list.classList.remove('is-waiting') }
  }, [isStill])

  const shown = (i) => all || !i.more

  return (
    <section ref={rootRef} className={cx('fq-root', fit.stack && 'is-stack', isStill && 'is-still')} aria-labelledby="fq-heading">
      <div className="fq-stage" style={{ '--z': fit.z }}>
        <FrameSky className="fq-sky" stars={STARS} frameW={1440} frameH={2520} view=".fq-root" area=".fq-root" />
        <div className="fq-intro">
          <div className="fq-main">
            <header className="fq-header">
              <h2 id="fq-heading" className="fq-heading">Can you trust a simulated audience?</h2>
              <p className="fq-subhead">We test it against things that already happened and publish the misses.</p>
            </header>
            <div className="fq-actions">
              <PrimaryCta onClick={() => onAsk?.()}>Book a demo</PrimaryCta>
              <a className="fq-link" href="https://askplanetarium.com/accuracy" target="_blank" rel="noreferrer">
                <span>See every check</span><img className="fq-go" src="/home/faq/chevron-down.svg" width="16" height="16" alt="" />
              </a>
            </div>
          </div>
          <div className="fq-foot">
            <p className="fq-ask"><span>Question not on the list?</span> <a href="#" onClick={(e) => e.preventDefault()}>Write to us</a></p>
            <p>A person replies within two business days.</p>
          </div>
        </div>

        <div ref={listRef} className="fq-questions">
          {GROUPS.map((g) => (
            <div key={g.label} className="fq-group">
              <p className="fq-label" data-flip={`label:${g.label}`}>{g.label}</p>
              <div className="fq-rows">
                {g.items.filter(shown).map((item) => (
                  <Row key={item.id} item={item} open={open === item.id} leaving={leaving === item.id && open !== item.id}
                    fresh={fresh?.has(item.id)} onToggle={toggle} />
                ))}
              </div>
            </div>
          ))}
          <button type="button" className={cx('fq-all', all && 'is-all')} data-flip="all" onClick={toggleAll} aria-expanded={all}>
            <span>{all ? 'Show fewer' : `See all ${COUNT} questions`}</span>
            <img src="/home/faq/chevron-down.svg" width="16" height="16" alt="" />
          </button>
          <span className="fq-sr" aria-live="polite">{all ? `${MORE} more questions shown` : ''}</span>
        </div>
      </div>
    </section>
  )
}

// Planetarium answers: the row's words learn their line, then the arriving class plays the dots, the first sentence
// and the lines (faq.css). Read every word's position first, then write (one layout read).
function play(list, id) {
  const row = list.querySelector(`[data-flip="${id}"]`)
  const ans = row?.querySelector('.fq-answer')
  if (!ans) return
  const words = [...ans.querySelectorAll('.fq-w')]
  const tops = words.map((w) => w.offsetTop)
  let line = -1, last = null
  const lines = tops.map((t) => { if (last === null || t - last > 4) { line++; last = t } return line })
  words.forEach((w, i) => w.style.setProperty('--l', lines[i]))
  ans.classList.remove('is-arriving')
  void ans.offsetWidth
  ans.classList.add('is-arriving')
}

export default memo(Faq)
