import { memo, useCallback, useDeferredValue, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './pricing.css'
import { AskCta } from './AudiencesRoom.jsx'
import {
  ASSET, AUDIENCES, FREE_TAG, HEADING, NOTES, PLANS, PLANS_LABEL, QUESTIONS, START, SUBHEAD, TEST_LABEL, TYPES, VISITORS,
  creditsFor, eachLabel, isFree, testsOn,
} from './pricingData.js'
import { liveOn, startFigure, startPlans, startSlider, still, stopAll, whenSeen } from './pricingMotion.js'

/* "Your first test is free", the landing page's seventh section (Figma website file, Desktop - 1 frame 678:177; the
   states and motion notes in section 685:177, Dec 3). Right after the proof, the visitor asks what it costs. The answer
   leads with the free first test, then lets them price the test they have in mind: the calculator on the left (what
   to test, how big), and on the right how many tests like that each plan runs a month, as lit ticks on an aurora.
   Hovering a plan opens what comes with it and its action (685:1488).

   Laws (from the frames' notes): Doherty, the answer moves with the hand; Tesler, the maths lives in the calculator,
   so plan rows only show tests a month; Hick, four test types and one number to set; Fitts, a plan's action appears
   where the pointer already is. CRO #6: the price sits next to what it buys.

   Layout: a 1440x900 stage, as in Figma, centred in a screen-tall section and scaled down to fit (never up). Under
   1000 wide: one column, the tracks scaled to it. Motion: pricingMotion.js. */

const cx = (...c) => c.filter(Boolean).join(' ')
const STACK_BELOW = 1000
const W = 1440, H = 900

const CreditsIcon = memo(function CreditsIcon() {
  return (
    <svg className="pc-icon" width="20" height="20" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M12.831 7A5.833 5.833 0 0 1 6.997 12.834 5.833 5.833 0 0 1 1.164 7 5.833 5.833 0 0 1 6.997 1.167 5.833 5.833 0 0 1 12.831 7Z" stroke="#fff" strokeWidth="0.875" />
      <path d="M5.45 5.434l-.186.041c-.717.163-1.076.244-1.161.518-.086.275.159.561.648 1.133l.127.148c.139.162.208.244.24.344.03.1.02.209 0 .426l-.02.197c-.074.763-.111 1.145.112 1.314.224.17.56.015 1.231-.294l.174-.08c.19-.088.286-.132.387-.132.101 0 .197.044.388.132l.174.08c.671.309 1.007.464 1.231.294.223-.17.186-.551.112-1.314l-.019-.197c-.021-.217-.032-.326 0-.426.031-.1.1-.182.24-.344l.126-.148c.489-.572.734-.858.648-1.133-.085-.274-.444-.355-1.161-.518l-.186-.041c-.204-.047-.306-.07-.388-.132-.081-.062-.134-.156-.239-.345l-.096-.171C7.464 4.123 7.279 3.792 7.003 3.792c-.276 0-.461.331-.83.994l-.096.171c-.105.189-.158.283-.24.345-.081.062-.183.085-.387.132Z" stroke="#fff" strokeWidth="0.875" />
    </svg>
  )
})

/* a fill that slides under its windows (see pricingMotion.js) */
const Fill = memo(function Fill({ name, ticks }) {
  return (
    <>
      <div className="pc-halo-win"><div className="pc-slide" data-slide><img alt="" src={ASSET(`${name}-halo.webp`)} draggable="false" decoding="async" /></div></div>
      <div className="pc-lit-win">
        <div className="pc-slide" data-slide>
          <img alt="" src={ASSET(`${name}-lit.webp`)} draggable="false" decoding="async" />
          {ticks && <img alt="" className="pc-bright" src={ASSET(`${name}-ticks.webp`)} draggable="false" decoding="async" />}
        </div>
      </div>
    </>
  )
})

/* Audiences / Visitors: the knob on its track (678:343), the aurora refilling behind it */
const Slider = memo(function Slider({ label, range, value, onChange, scale }) {
  const id = useId()
  const hitRef = useRef(null)
  const knobRef = useRef(null)
  const ctl = useRef(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useLayoutEffect(() => {
    const hit = hitRef.current
    const c = startSlider({
      hit,
      knob: knobRef.current,
      slides: [...hit.querySelectorAll('[data-slide]')],
      ...range,
      value,
      onInput: (v) => onChangeRef.current(v),
    })
    ctl.current = c
    return () => { c.destroy(); ctl.current = null }
    // the controller owns the knob from here; value changes reach it through sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range])
  useEffect(() => { ctl.current?.sync(value) }, [value])

  return (
    <div className="pc-slider">
      <div className="pc-label-row">
        <span className="pc-label" id={`${id}l`}>{label}</span>
        <span className="pc-value" aria-hidden>{value}</span>
      </div>
      <div className="pc-trackbox pc-trackbox-calc">
        <div ref={hitRef} className="pc-track pc-track-calc">
          <i className="pc-cap" aria-hidden />
          <i className="pc-ticks pc-ticks-calc" aria-hidden />
          <div className="pc-fill" aria-hidden><Fill name="calc" /></div>
          <div ref={knobRef} className="pc-knob" role="slider" tabIndex={0} aria-labelledby={`${id}l`}
            aria-valuemin={range.min} aria-valuemax={range.max} aria-valuenow={value}>
            <i className="pc-knob-face" />
          </div>
        </div>
      </div>
      {scale && (
        <div className="pc-scale" aria-hidden><span>{range.min}</span><span>{range.max}</span></div>
      )}
    </div>
  )
})

/* Questions: − value + (678:341) */
const Stepper = memo(function Stepper({ value, onChange }) {
  const id = useId()
  const { min, max, step } = QUESTIONS
  return (
    <div className="pc-questions">
      <span className="pc-label" id={`${id}l`}>Questions</span>
      <div className="pc-stepper" role="group" aria-labelledby={`${id}l`}>
        <button type="button" className="pc-step" aria-label="Fewer questions" disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>−</button>
        <output className="pc-value pc-step-value" aria-live="polite">{value}</output>
        <button type="button" className="pc-step" aria-label="More questions" disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>+</button>
      </div>
    </div>
  )
})

/* What do you want to test? (678:333): one pick, arrows move it */
const TypePick = memo(function TypePick({ value, onChange }) {
  const id = useId()
  const refs = useRef([])
  const key = (e, i) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (d === undefined) return
    e.preventDefault()
    const j = (i + d + TYPES.length) % TYPES.length
    onChange(TYPES[j].id)
    refs.current[j]?.focus()
  }
  return (
    <div className="pc-what">
      <span className="pc-label" id={`${id}l`}>{TEST_LABEL}</span>
      <div className="pc-options" role="radiogroup" aria-labelledby={`${id}l`}>
        {TYPES.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el }} type="button" role="radio" aria-checked={value === t.id}
            tabIndex={value === t.id ? 0 : -1} className={cx('pc-option', value === t.id && 'is-on')}
            onClick={() => onChange(t.id)} onKeyDown={(e) => key(e, i)}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  )
})

/* a plan row (678:494) and the card it opens (685:2147) */
const PlanRow = memo(function PlanRow({ index, plan, credits, open, onHover, onLeave, onToggle, onClose, onAsk }) {
  const id = useId()
  const rowRef = useRef(null)
  const ptr = useRef('mouse')
  const n = testsOn(plan, credits)
  return (
    <li ref={rowRef} className={cx('pc-plan', open && 'is-open')} data-plan={plan.id}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(index)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onLeave(index)}
      onBlur={(e) => { if (!rowRef.current?.contains(e.relatedTarget)) onClose() }}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); onClose(); rowRef.current?.querySelector('.pc-plan-hit')?.focus() } }}>
      <button type="button" className="pc-plan-hit" aria-expanded={open} aria-controls={`${id}c`}
        aria-label={`${plan.name}, ${plan.price}: ${n} ${n === 1 ? 'test' : 'tests'} like this a month. What comes with it`}
        onPointerDown={(e) => { ptr.current = e.pointerType }}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) onHover(index, true) }}
        // a mouse opens it by hovering; a tap or a key (a keyboard click has no detail) toggles it
        onClick={(e) => { if (e.detail === 0 || ptr.current !== 'mouse') onToggle(index) }} />
      <div className="pc-plan-name" aria-hidden>
        <span className="pc-name">{plan.name}</span>
        <span className="pc-price">{plan.price}</span>
      </div>
      <div className="pc-trackbox pc-trackbox-plan" aria-hidden>
        <div className="pc-track pc-track-plan">
          <i className="pc-cap" />
          <i className="pc-ticks pc-ticks-plan" />
          <div className="pc-fill" data-fill><Fill name={plan.id} ticks /></div>
        </div>
      </div>
      <div className="pc-readout" aria-hidden>
        <span className="pc-count" data-count />
        <span className="pc-each">{eachLabel(plan, credits)}</span>
      </div>
      <div id={`${id}c`} className="pc-card" role="group" aria-label={`${plan.name} plan`}>
        <ul className="pc-extras">
          {plan.extras.map(([v, u]) => <li key={u}><span className="pc-extra-v">{v}</span><span className="pc-extra-u">{u}</span></li>)}
        </ul>
        <button type="button" className="pc-card-btn" tabIndex={open ? 0 : -1} onClick={() => onAsk?.()}>{plan.action}</button>
      </div>
    </li>
  )
})

export default function Pricing({ onAsk }) {
  const uid = useId()
  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const plansRef = useRef(null)
  const figureRef = useRef(null)
  const [stack, setStack] = useState(false)
  const [type, setType] = useState(START.type)
  const [questions, setQuestions] = useState(START.questions)
  const [audiences, setAudiences] = useState(START.audiences)
  const [visitors, setVisitors] = useState(START.visitors)
  const [open, setOpen] = useState(-1)
  const timer = useRef(0)

  const state = { type, questions, audiences, visitors }
  const credits = creditsFor(state)
  const free = isFree(state, credits)
  const web = type === 'website'
  const targets = useMemo(() => PLANS.map((p) => testsOn(p, credits)), [credits])
  // the rows' text ("$26.50 each", the row's label) may trail the hand by a frame; their fills and counts don't
  // (pricingMotion.js moves those), so a fast drag never waits on four rows re-rendering
  const rowCredits = useDeferredValue(credits)

  /* ---- layout: the 1440x900 stage centred in a screen-tall section, scaled to fit, never up; one column under 1000 */
  useLayoutEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const scroller = root.closest('.hm-root') || document.scrollingElement
    let last = ''
    const layout = () => {
      const w = root.parentElement.clientWidth
      const v = scroller.clientHeight || window.innerHeight
      const isStack = w < STACK_BELOW
      setStack(isStack)
      if (isStack) {
        if (last !== 'stack') { last = 'stack'; root.style.height = ''; stage.style.transform = '' }
        // the tracks scale to the column: the calculator's down from its drawn 428, the plans' to the full 476
        // column so the counts sit on the calculator's right edge (at most 1.19x, inside the 2x images)
        const fit = (sel, base, max) => { const el = root.querySelector(sel); return el ? Math.min(max, el.clientWidth / base) : 1 }
        root.style.setProperty('--kc', fit('.pc-trackbox-calc', 428, 1).toFixed(4))
        root.style.setProperty('--kp', fit('.pc-trackbox-plan', 400, 1.19).toFixed(4))
        return
      }
      const s = Math.min(1, w / W, v / H)
      const h = Math.max(v, Math.round(H * s))
      const ox = Math.round((w - W * s) / 2), oy = Math.round((h - H * s) / 2)
      const key = `${w}|${h}|${s}`
      if (key === last) return
      last = key
      root.style.height = `${h}px`
      stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`
      root.style.removeProperty('--kc'); root.style.removeProperty('--kp')
    }
    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(root.parentElement)
    ro.observe(root)
    if (scroller !== document.scrollingElement) ro.observe(scroller)
    window.addEventListener('resize', layout)
    return () => { ro.disconnect(); window.removeEventListener('resize', layout) }
  }, [])

  /* ---- the credits figure and the plan tracks (pricingMotion.js) */
  const figure = useRef(null)
  const plans = useRef(null)
  useLayoutEffect(() => {
    liveOn(rootRef.current)
    figure.current = startFigure(figureRef.current, credits)
    const rows = [...plansRef.current.querySelectorAll('.pc-plan')]
    const calm = still()
    plans.current = startPlans(rows, targets, { entered: calm })
    const scroller = rootRef.current.closest('.hm-root') || document.scrollingElement
    const off = calm ? () => {} : whenSeen(plansRef.current, scroller, () => plans.current?.enter())
    return () => { off(); stopAll(); figure.current = null; plans.current = null }
    // set up once; later values arrive through the effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { figure.current?.set(credits) }, [credits])
  useEffect(() => { plans.current?.set(targets) }, [targets])

  /* ---- plan cards: hover intent (a short rest before one opens, a grace period before it closes) */
  const hover = useCallback((i, now) => {
    clearTimeout(timer.current)
    if (now) { setOpen(i); return }
    timer.current = setTimeout(() => setOpen(i), 80)
  }, [])
  const leave = useCallback((i) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen((o) => (o === i ? -1 : o)), 150)
  }, [])
  const close = useCallback(() => { clearTimeout(timer.current); setOpen(-1) }, [])
  const toggle = useCallback((i) => { clearTimeout(timer.current); setOpen((o) => (o === i ? -1 : i)) }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  // a tap anywhere else closes an open card
  useEffect(() => {
    if (open < 0) return
    const away = (e) => { if (!e.target.closest?.(`[data-plan="${PLANS[open].id}"]`)) close() }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open, close])

  const actions = useMemo(() => (
    <AskCta className="pc-actions" onAsk={onAsk} links={false} label="Start your free test">
      <button type="button" className="pc-rate" onClick={() => onAsk?.()}>See the rate card</button>
    </AskCta>
  ), [onAsk])

  // Space on one of our buttons presses it: keep it from the page's smooth scroller, which takes Space on window
  const keepSpace = (e) => { if (e.key === ' ' && e.target instanceof HTMLButtonElement) e.stopPropagation() }

  return (
    <section ref={rootRef} className={cx('pc-root', stack && 'is-stack')} aria-labelledby={`${uid}h`} onKeyDown={keepSpace}>
      <div ref={stageRef} className="pc-stage">
        <div className="pc-left">
          <div className="pc-copy">
            <h2 id={`${uid}h`} className="pc-heading">{HEADING}</h2>
            <p className="pc-subhead">{SUBHEAD}</p>
          </div>

          <div className="pc-calc">
            <TypePick value={type} onChange={setType} />
            {/* 685:1487: the swap is a 160 ms crossfade, height locked */}
            <div className="pc-size">
              <div className={cx('pc-size-set', !web && 'is-on')} inert={web}>
                <Stepper value={questions} onChange={setQuestions} />
                <Slider label="Audiences" range={AUDIENCES} value={audiences} onChange={setAudiences} />
              </div>
              <div className={cx('pc-size-set', web && 'is-on')} inert={!web}>
                <Slider label="Visitors" range={VISITORS} value={visitors} onChange={setVisitors} scale />
              </div>
            </div>
            <div className="pc-each-test">
              <span className="pc-label">Each test</span>
              <div className="pc-result">
                <div className="pc-amount" aria-live="polite" aria-atomic="true">
                  <CreditsIcon />
                  <span ref={figureRef} className="pc-credits" />
                  <span className="pc-unit">credits</span>
                </div>
                <span className={cx('pc-tag', free && 'is-on')} aria-hidden={!free}>{FREE_TAG}</span>
              </div>
            </div>
          </div>

          {actions}
        </div>

        <div className="pc-plans-col">
          <p className="pc-label" id={`${uid}p`}>{PLANS_LABEL}</p>
          <ul ref={plansRef} className="pc-plans" aria-labelledby={`${uid}p`}>
            {PLANS.map((p, i) => (
              <PlanRow key={p.id} index={i} plan={p} credits={rowCredits} open={open === i} onAsk={onAsk}
                onHover={hover} onLeave={leave} onClose={close} onToggle={toggle} />
            ))}
          </ul>
          <p className="pc-notes">{NOTES}</p>
        </div>
      </div>
    </section>
  )
}
