import { useEffect, useMemo, useRef, useState } from 'react'
import Stage from './Stage.jsx'
import PanelGlow from './PanelAtmosphere.jsx'
import { attachmentName, Glass } from './SetupFlow.jsx'
import './run-start-states.css'

// counts up to each new value with a DOM write per frame (no React re-render); own copy so Running
// doesn't depend on SetupFlow's internals
function useCountUp(value, ms = 600, from = value) {
  const ref = useRef(null)
  const shown = useRef(from)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const a = shown.current, b = value
    if (a === b) { el.textContent = b.toLocaleString('en-US'); return }
    const start = performance.now()
    let raf
    const tick = (t) => {
      const k = Math.min(1, (t - start) / ms), e = 1 - Math.pow(1 - k, 3)
      shown.current = Math.round(a + (b - a) * e)
      el.textContent = shown.current.toLocaleString('en-US')
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return ref
}

/* Running: what it’s doing now (Figma 3087:46823) with Loader/Horizon 3020:535.
   Loader motion per its Figma description: glow rises with each batch of answers
   (ease-out ~800ms, no bounce), rim breathes while it waits, tabular numbers.
   States: stop popover 3087:54090, stopped early 3087:53312, one group couldn’t answer 3087:53490. */

const TOTAL = 432
const STEPS = [
  'Reading your logo',
  'Gathering each group’s own words',
  'Asking all 12 groups',
  'Letting groups see each other’s reactions',
  'Writing up the answer',
]
// second lines, shown on the stopped / one-failed frames
const SUBS = [
  'What it shows and what it suggests',
  'So answers sound like them',
  '',
  'A second round; the first answers are kept',
  'Shares and quotes with next steps',
]
// answers-in thresholds at which each step finishes
const DONE_AT = [40, 120, 330, 400, 432]
const DEMO_COUNT = 180
const FAILED_GROUP = 'Women 55+'

export const RUN_DEMOS = [
  { id: 'stop-confirm', label: 'Stop the run and see what you pay' },
  { id: 'stopped', label: 'Stopped early' },
  { id: 'one-failed', label: 'One group couldn’t answer' },
]

const fmt = (n) => n.toLocaleString('en-US')
// credits split on Stop: counts up from 0 once, so the money line reads as worked out, not pasted
function CountNum({ value }) {
  const ref = useCountUp(value, 520, 0)
  return <span ref={ref} className="tabular">0</span>
}
const clock = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`

/* Settings/Pill (776:5812): tone sets the colour, optional 12px leading icon */
const TONES = {
  blue: 'from-[rgba(94,171,255,0.18)] to-[rgba(94,171,255,0.08)] text-[#5eabff]',
  green: 'from-[rgba(52,211,153,0.18)] to-[rgba(52,211,153,0.08)] text-[#34d399]',
  red: 'from-[rgba(255,107,107,0.16)] to-[rgba(255,107,107,0.06)] text-[#ff6b6b]',
  yellow: 'from-[rgba(245,196,0,0.22)] to-[rgba(245,196,0,0.12)] text-[#f5c400]',
  lime: 'from-[rgba(212,242,92,0.18)] to-[rgba(212,242,92,0.08)] text-[#d4f25c]', // accent/lime (replaced yellow Nov 22)
  neutral: 'from-[rgba(255,255,255,0.09)] to-[rgba(255,255,255,0.04)] text-[rgba(255,255,255,0.85)]',
}
function Pill({ tone, icon, children }) {
  return (
    <div className={`border border-[rgba(255,255,255,0.12)] shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex gap-[2px] h-[20px] items-center ${icon ? 'pl-[6px]' : 'pl-[8px]'} pr-[8px] rounded-[36px] bg-gradient-to-b shrink-0 ${TONES[tone]}`}>
      {icon && <img alt="" src={icon} className="size-[12px]" />}
      <p className={`text-[12px] leading-[16px] whitespace-nowrap ${icon ? 'pl-[2px]' : ''}`}>{children}</p>
    </div>
  )
}

const initial = (demo) => ({
  count: demo ? DEMO_COUNT : 0,
  mode: demo === 'stopped' ? 'stopped' : demo === 'one-failed' ? 'failed' : 'running',
  confirm: demo === 'stop-confirm',
  stoppedAt: demo === 'stopped' ? '10:43' : null,
})

export default function Running({ study, groups = 12, credits = 2804, demo = null, onDone, onStop, onRerun }) {
  const [state, setState] = useState(() => initial(demo))
  const [prevDemo, setPrevDemo] = useState(demo)
  if (demo !== prevDemo) { setPrevDemo(demo); setState(initial(demo)) }
  const { count, mode, confirm, stoppedAt } = state
  const set = (patch) => setState((s) => ({ ...s, ...patch }))

  // demos hold still at 180 of 432; the live run pauses while the stop question is open
  const paused = !!demo || mode !== 'running' || confirm

  useEffect(() => {
    if (paused) return
    if (count >= TOTAL) {
      const t = setTimeout(() => onDone?.(), 500)
      return () => clearTimeout(t)
    }
    // answers arrive in batches
    const t = setTimeout(() => setState((s) => ({ ...s, count: Math.min(TOTAL, s.count + 20 + Math.round(Math.random() * 16)) })), 110 + Math.random() * 90)
    return () => clearTimeout(t)
  }, [count, paused, onDone])

  // popover: Esc or a click outside closes it
  const popRef = useRef(null)
  const stopBtnRef = useRef(null)
  useEffect(() => {
    if (!confirm) return
    const close = () => setState((s) => ({ ...s, confirm: false }))
    const onDown = (e) => { if (!popRef.current?.contains(e.target) && !stopBtnRef.current?.contains(e.target)) close() }
    const onKey = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey) }
  }, [confirm])

  // the big number counts up to each new batch instead of jumping (DOM write, no re-render per frame)
  const countRef = useCountUp(count, 260)
  const stageLabel = useMemo(() => (
    <>
      <span>{attachmentName(study)}</span>
      <span className="text-[#9e9e9e]"> for </span>
      <span>{groups} groups</span>
    </>
  ), [study, groups])
  const p = count / TOTAL
  const active = DONE_AT.findIndex((n) => count < n)
  const finished = count >= TOTAL
  const stopped = mode === 'stopped'
  const failed = mode === 'failed'
  const withSubs = stopped || failed
  // demos hold the Figma copy ("Ready in about a minute" at 180 of 432)
  const secondsLeft = demo ? 60 : Math.max(0, Math.round((1 - p) * 60))
  const label = (s) => s.replace('12', String(groups))
  const pay = Math.round((credits * count) / TOTAL)
  const back = credits - pay
  const thin = count < TOTAL / 2
  const maxUse = Math.round((credits * (groups - 1)) / groups)

  const stopNow = () => set({ mode: 'stopped', confirm: false, stoppedAt: clock(new Date()) })

  const subFor = (i, st) => {
    if (st === 'stopped') return i === 2 ? 'Stopped at Women 45–54 on question 3' : 'Stopped here'
    if (i === 2 && failed) return `${FAILED_GROUP} is left out after a retry`
    return SUBS[i]
  }

  return (
    <div className="flex h-full w-full p-[4px] bg-[#0e0e0e]">
      <div className="relative flex w-full h-full min-h-0 rounded-[12px] overflow-hidden bg-[#131313]">
        <div className="relative flex flex-col w-[380px] h-full shrink-0 overflow-hidden rounded-bl-[12px] rounded-br-[12px] border-r border-[rgba(255,255,255,0.06)]">
          <PanelGlow />
          <div className="flex h-[56px] items-center gap-[12px] pl-[28px] pr-[20px] border-b border-[rgba(255,255,255,0.06)] shrink-0">
            <div className="flex items-center justify-center size-[28px] rounded-[8px] border border-[rgba(255,255,255,0.06)]">
              <img alt="" src="/figma/sidebar.svg" className="size-[16px]" />
            </div>
            <div className="flex flex-1 min-w-0 gap-[6px] items-center text-[14px] leading-[18px] whitespace-nowrap">
              <p className="text-[#9e9e9e]">Tests</p>
              <p className="text-[rgba(255,255,255,0.4)]">/</p>
              <p className="flex-1 min-w-0 font-medium truncate">Logo mark: brand perception and trust</p>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between min-h-0 pb-[24px]">
            <div className="flex flex-col w-full">
              {/* Loader/Horizon */}
              <div className="relative flex flex-col h-[181px] items-center overflow-hidden pt-[141px] w-full">
                {/* glow layers fade over the box's bottom 24px, so the sky glow never ends on a hard line while it sits low early in the run */}
                <div aria-hidden className="absolute inset-0 pointer-events-none [mask-image:linear-gradient(to_bottom,#000_calc(100%-24px),transparent)]">
                <div
                  className="absolute left-[calc(50%-0.5px)] top-[-11px] h-[618px] w-[760px] transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-50%) translateY(${(0.42 - p) * 90}px)` }}
                >
                  <div className="absolute" style={{ inset: '-1.29% -1.05%' }}>
                    <img alt="" src="/figma/run-sky-glow.webp" className="block size-full max-w-none" />
                  </div>
                </div>
                <div className="absolute left-[calc(50%-0.5px)] -translate-x-1/2 top-[88px] h-[520px] w-[640px]">
                  <div className="absolute" style={{ inset: '-5.38% -3.75% -3.85% -3.75%' }}>
                    <img alt="" src="/figma/run-planet.webp" className="block size-full max-w-none" />
                  </div>
                </div>
                {/* the rim stops breathing once the run is stopped: nothing is waiting any more */}
                <img alt="" src="/figma/run-rim.svg" className={`${stopped ? '' : 'pl-breathe'} absolute left-[calc(50%-0.5px)] -translate-x-1/2 top-[88px] h-[520px] w-[640px] max-w-none`} />
                </div>
                <div className="relative flex gap-[8px] items-baseline whitespace-nowrap">
                  <p ref={countRef} className="font-medium text-[36px] leading-[40px] tracking-[-0.72px] tabular" />
                  <p className="text-[14px] leading-[18px] text-[#9e9e9e]">of {TOTAL} answers {stopped ? 'came back' : 'in'}</p>
                </div>
              </div>

              <div className="flex flex-col gap-[28px] pt-[24px] px-[20px] w-full">
                <div className="flex gap-[8px] items-center w-full">
                  <p key={stopped ? 's' : 'r'} className={`flex-1 text-[12px] leading-[16px] text-[#9e9e9e] ${stopped ? 'pl-state-in' : ''}`}>
                    {stopped ? `Stopped at ${stoppedAt} by you` : finished ? 'Ready now' : secondsLeft > 50 ? 'Ready in about a minute' : `Ready in about ${secondsLeft} seconds`}
                  </p>
                  <div key={stopped ? 'stop' : finished ? 'done' : 'run'} className="pl-count">
                    {stopped
                      ? <Pill tone="red">Stopped</Pill>
                      : <Pill tone={finished ? 'green' : 'blue'}>{finished ? 'Results ready' : active <= 1 ? 'Getting ready' : active === 2 ? 'Groups are answering' : 'Writing it up'}</Pill>}
                  </div>
                </div>

                <div className="flex flex-col gap-[16px] w-full">
                  {STEPS.map((s, i) => {
                    let st = finished || i < active ? 'done' : i === active ? 'now' : 'next'
                    if (stopped && st === 'now') st = 'stopped'
                    const sub = withSubs ? subFor(i, st) : ''
                    const strong = st === 'now' || st === 'stopped' || (withSubs && st === 'done')
                    return (
                      <div key={s} className={`flex gap-[12px] w-full ${withSubs ? 'items-start' : 'items-center'}`}>
                        {st === 'done' && <img key="d" alt="" src="/figma/step-done.svg" className="pl-check-on size-[20px] shrink-0" />}
                        {/* the next step's spinner pops in (wrapper) while it turns (img) */}
                        {st === 'now' && <span key="n" className="pl-check-on block size-[20px] shrink-0"><img alt="" src="/figma/step-progress.svg" className="pl-spin block size-[20px]" /></span>}
                        {st === 'stopped' && <img key="s" alt="" src="/figma/step-stopped.svg" className="pl-stop-icon size-[20px] shrink-0" />}
                        {st === 'next' && <span className="size-[20px] shrink-0 rounded-[10px] border border-dashed border-[rgba(255,255,255,0.12)]" />}
                        <div className="flex flex-1 min-w-0 flex-col gap-[2px]">
                          {/* Figma 3087:46856 (running): done 85%, in progress + up next white.
                              Stopped 3087:53312 / one failed 3087:53490: done + current white, up next #9e9e9e */}
                          <p className={`text-[14px] leading-[18px] transition-colors duration-300 ${strong ? 'text-white' : st === 'next' ? (withSubs ? 'text-[#9e9e9e]' : 'text-white') : 'text-[rgba(255,255,255,0.85)]'}`}>
                            {label(s)}
                          </p>
                          {sub && <p key={sub} className="pl-state-in text-[12px] leading-[16px] text-[#9e9e9e]">{sub}</p>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {stopped ? (
              <div key="stopped" className="pl-state-in flex flex-col gap-[20px] px-[20px] w-full">
                <div className="flex flex-col gap-[10px] w-full">
                  {thin && (
                    <div className="flex gap-[8px] items-center">
                      <Pill tone="lime">Thin answer</Pill>
                      <p className="text-[12px] leading-[16px] text-[#9e9e9e] whitespace-nowrap">Under half came back</p>
                    </div>
                  )}
                  <div className="flex gap-[20px] items-center">
                    <div className="flex gap-[6px] items-center">
                      <p className="text-[12px] leading-[16px] text-[#9e9e9e] whitespace-nowrap">You pay</p>
                      <Pill tone="neutral" icon="/figma/run-coin-12.svg"><CountNum value={pay} /></Pill>
                    </div>
                    <div className="flex gap-[6px] items-center">
                      <p className="text-[12px] leading-[16px] text-[#9e9e9e] whitespace-nowrap">Back to you</p>
                      <Pill tone="neutral" icon="/figma/run-coin-12.svg"><CountNum value={back} /></Pill>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Glass as="button" type="button" onClick={() => (onRerun ?? onStop)?.()} radius={999} className="pl-btn flex gap-[6px] h-[32px] items-center pl-[12px] pr-[16px]">
                    <img alt="" src="/figma/run-restart.svg" className="relative size-[16px]" />
                    <span className="relative font-medium text-[14px] leading-[18px]">Rerun</span>
                  </Glass>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-[12px] px-[20px] w-full">
                {failed ? (
                  <div key="failed" className="pl-state-in flex flex-col gap-[4px] text-[12px] leading-[16px] text-[#9e9e9e]">
                    <p>{groups - 1} of {groups} groups are answering. The report says {FAILED_GROUP} is missing, and you can rerun it later.</p>
                    <p>{fmt(credits)} credits held. You don’t pay for {FAILED_GROUP}, so this run uses about {fmt(maxUse)} at most.</p>
                  </div>
                ) : (
                  <p className="text-[12px] leading-[16px] text-[#9e9e9e]">
                    {fmt(credits)} credits held. What the run doesn’t use comes back.
                  </p>
                )}
                <div className="relative flex items-center justify-between">
                  {/* Stop run popover (3087:54257), anchored above its button */}
                  <div
                    ref={popRef}
                    role="dialog"
                    aria-label="Stop this run?"
                    aria-hidden={!confirm}
                    inert={!confirm}
                    className={`pl-pop-anchor ${confirm ? 'is-open' : ''} absolute left-0 right-0 bottom-[calc(100%+8px)] z-20 flex flex-col gap-[20px] p-[16px] rounded-[16px] bg-[#1b1b1c] border border-[rgba(255,255,255,0.12)] shadow-[0px_16px_24px_rgba(0,0,0,0.5)]`}
                  >
                    <div className="flex flex-col gap-[4px] w-full">
                      <p className="font-medium text-[14px] leading-[18px]">Stop this run?</p>
                      <div className="flex flex-col gap-[8px] text-[12px] leading-[16px]">
                        <p className="text-[rgba(255,255,255,0.85)]">{fmt(count)} of {TOTAL} answers are in. You pay {fmt(pay)} credits for those and the other {fmt(back)} come back.</p>
                        <p className="text-[#9e9e9e]">The report uses the {fmt(count)} that came back.</p>
                      </div>
                    </div>
                    <div className="flex gap-[8px] w-full">
                      <button type="button" onClick={() => set({ confirm: false })} className="pl-btn flex flex-1 h-[32px] items-center justify-center px-[16px] rounded-[999px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)] font-medium text-[14px] leading-[18px]">
                        Keep running
                      </button>
                      <button type="button" onClick={stopNow} className="pl-btn pl-btn-danger flex flex-1 h-[32px] items-center justify-center px-[16px] rounded-[999px] font-medium text-[14px] leading-[18px] text-[#ff5c5c]">
                        Stop run
                      </button>
                    </div>
                  </div>
                  <span ref={stopBtnRef} className="flex">
                    <Glass as="button" type="button" onClick={() => set({ confirm: !confirm })} aria-expanded={confirm} aria-haspopup="dialog" disabled={finished} radius={999} className="pl-btn flex gap-[6px] h-[32px] items-center pl-[12px] pr-[16px]">
                      <img alt="" src="/figma/stop-circle.svg" className="relative size-[16px]" />
                      <span className="relative font-medium text-[14px] leading-[18px]">Stop run</span>
                    </Glass>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
        <Stage urlLabel={stageLabel} />
      </div>
    </div>
  )
}
