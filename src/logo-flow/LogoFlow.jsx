import { lazy, startTransition, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { STUDY, RUN } from './study.js'
import { buildRun, longState } from './timeline.js'
import { STAGE } from './geometry.js'
import RunStage from './RunStage.jsx'
import Sidebar from './Sidebar.jsx'
import Overview, { ReadyToast } from './Overview.jsx'
import './logo-flow.css'

// the results page is a big tree: fetched and built in idle time during the run, underneath the stage
const loadResults = () => import('./ResultsFigma.jsx')
const LogoResultsFigma = lazy(loadResults)
const F = '/figma/logo-flow'
const decode = (src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}) }
const idle = (f, timeout = 1500) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout }) : setTimeout(f, 200))
const cancelIdle = (id) => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id))

/* /logo-flow: "while the study runs" for a logo study (Figma 1205:19307, section 3710:13321).
   One stage plays the whole run (~27s, compressed from 3:24), then the results open with the headline.
   Leave for Overview any time: the run keeps going, and a toast says when it's ready.
   The control at the top replays the run or shows "If it runs long". */

// review links: ?t=16000 starts the run 16s in, ?state=long opens "If it runs long", ?view=overview opens Overview
const PARAMS = new URLSearchParams(window.location.search)
const START = Math.max(0, +PARAMS.get('t') || 0)

/* The stage is a template: ?groups=8 (or 16) and ?logo=<url>&disc=light try it with other data.
   Extra groups reuse the sample's faces and answers. */
function studyFromParams() {
  let s = STUDY
  const n = Math.round(+PARAMS.get('groups'))
  if (n > 0) {
    s = { ...s, groups: Array.from({ length: n }, (_, i) => ({ ...STUDY.groups[i % STUDY.groups.length], ...(i >= STUDY.groups.length ? { name: `Group ${i + 1}` } : {}) })) }
  }
  const logo = PARAMS.get('logo')
  if (logo) s = { ...s, logo: { src: logo, disc: PARAMS.get('disc') === 'light' ? 'light' : 'dark' } }
  return s
}
const STUDY_LIVE = studyFromParams()
// decoded before the run starts, so the first frames never wait on a bitmap
const STAGE_IMAGES = [
  `${F}/floor-outer.webp`, `${F}/floor-seat.webp`, `${F}/step-done.svg`, `${F}/step-progress.svg`, `${F}/contact-shadow.webp`, `${F}/orbits.webp`, `${F}/loader-orbit.png`, `${F}/loader-head.webp`, `${F}/loader-track.svg`,
  STUDY_LIVE.logo.src, ...STUDY.groups.map((g) => `${F}/faces/p${g.face}.webp`), ...STUDY.brands.map((b) => b.logo),
]

// The run's clock: event times from the timeline, paused while the tab is hidden or the stage is off screen
function useRunClock(times, live) {
  const [t, setT] = useState(() => times.filter((x) => x <= START).pop() ?? 0)
  const c = useRef({ elapsed: START, since: performance.now(), paused: false })
  const started = useRef(false)
  const now = useCallback(() => c.current.elapsed + (c.current.paused ? 0 : performance.now() - c.current.since), [])
  const timer = useRef(0)

  const schedule = useCallback(() => {
    clearTimeout(timer.current)
    if (!live || c.current.paused || !started.current) return
    const n = now()
    const next = times.find((x) => x > n)
    if (next == null) return
    timer.current = setTimeout(() => { setT(next); schedule() }, next - n)
  }, [times, live, now])

  const setPaused = useCallback((p) => {
    const cl = c.current
    if (p === cl.paused) return
    if (p) { cl.elapsed = now(); cl.paused = true; clearTimeout(timer.current) }
    else { cl.since = performance.now(); cl.paused = false; schedule() }
    // pause every animation on the page with the clock, so nothing drifts out of step
    for (const a of document.getAnimations()) { try { p ? a.pause() : a.play() } catch { /* finished */ } }
  }, [now, schedule])

  const restart = useCallback(() => {
    c.current = { elapsed: 0, since: performance.now(), paused: c.current.paused }
    setT(0)
    schedule()
  }, [schedule])

  useEffect(() => { schedule(); return () => clearTimeout(timer.current) }, [schedule])
  useEffect(() => {
    const on = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [setPaused])

  // the clock starts once the stage's images are decoded (or after 1.2s at most)
  const start = useCallback(() => {
    if (started.current) return
    started.current = true
    c.current.since = performance.now()
    schedule()
  }, [schedule])

  const clock = useMemo(() => ({ now: () => (started.current ? now() : START) }), [now])
  useEffect(() => { window.__logoFlow = clock }, [clock])
  return { t, clock, restart, setPaused, start }
}

function usePanelBox(ref) {
  const [box, setBox] = useState({ x: 0, y: 0, w: STAGE.w, h: STAGE.h })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight
      setBox((b) => {
        const nb = { w, h, x: Math.round((w - STAGE.w) / 2), y: Math.max(0, Math.round((h - STAGE.h) / 2)) }
        return b.w === nb.w && b.h === nb.h ? b : nb
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return box
}

export default function LogoFlow() {
  const built = useMemo(() => buildRun(STUDY_LIVE, RUN), [])
  const [mode, setMode] = useState(PARAMS.get('state') === 'long' ? 'long' : 'full') // 'full' | 'long'
  const [view, setView] = useState(PARAMS.get('view') === 'overview' ? 'overview' : 'run') // 'run' | 'overview' | 'results'
  const [runKey, setRunKey] = useState(0)
  const [toast, setToast] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const { t, clock, restart, setPaused, start } = useRunClock(built.times, mode === 'full')
  const panel = useRef(null)
  const box = usePanelBox(panel)
  const [ready, setReady] = useState(false)
  const [preResults, setPreResults] = useState(false)

  useEffect(() => {
    let done = false
    const go = () => { if (!done) { done = true; setReady(true); start() } }
    Promise.all(STAGE_IMAGES.map(decode)).then(go)
    const id = setTimeout(go, 1200)
    return () => clearTimeout(id)
  }, [start])

  /* Results: its code is fetched in idle time mid-run, and the page is built hidden under the stage once the
     headline has typed (from then on only compositor motion plays, so the build never shows as a stutter).
     It paints when it opens. */
  const fetchResults = t >= 16000 || view !== 'run' || mode === 'long'
  useEffect(() => {
    if (!fetchResults) return
    const id = idle(() => { loadResults() })
    return () => cancelIdle(id)
  }, [fetchResults])
  const buildResults = (mode === 'full' && t >= RUN.beats[4].at + 3000) || view === 'results'
  useEffect(() => {
    if (!buildResults || preResults) return
    let dead = false
    loadResults().then(() => { if (!dead) startTransition(() => setPreResults(true)) })
    return () => { dead = true }
  }, [buildResults, preResults])

  const state = useMemo(
    () => (mode === 'long' ? longState(STUDY_LIVE, RUN, built, waiting) : built.stateAt(t)),
    [mode, t, built, waiting],
  )
  const done = mode === 'full' && state.done

  // when the run ends: results open on the stage; anywhere else a toast says it's ready
  const [seenDone, setSeenDone] = useState(false)
  const [stageKept, setStageKept] = useState(false) // the stage stays under Results while it fades in
  if (done !== seenDone) {
    setSeenDone(done)
    if (done) {
      if (view === 'run') { setView('results'); setStageKept(true) }
      else if (view === 'overview') setToast(true)
    }
  }
  useEffect(() => {
    if (!stageKept) return
    const id = setTimeout(() => setStageKept(false), 500)
    return () => clearTimeout(id)
  }, [stageKept])

  // "If it runs long": nothing lands for a while, so the head turns hollow and the slow groups get named
  useEffect(() => {
    if (mode !== 'long') return
    setWaiting(false)
    const id = setTimeout(() => setWaiting(true), 1400)
    return () => clearTimeout(id)
  }, [mode, runKey])

  // pause off screen too (the stage is the page here, but it can sit below a short window)
  useEffect(() => {
    const el = panel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting || document.hidden))
    io.observe(el)
    return () => io.disconnect()
  }, [setPaused])

  const replay = () => { setMode('full'); setView('run'); setToast(false); setSeenDone(false); setRunKey((k) => k + 1); restart() }
  const runsLong = () => { setMode('long'); setView('run'); setToast(false); setRunKey((k) => k + 1) }
  const openStudy = () => { setToast(false); setView(done ? 'results' : 'run') }

  const running = mode === 'long' || !done
  const progress = mode === 'long' ? state.answers / state.total : Math.min(1, state.answers / state.total)
  const sidebarView = view === 'results' ? 'results' : view

  return (
    <div className="lf-app">
      <Sidebar view={sidebarView} study={STUDY_LIVE} running={running} progress={progress} onOverview={() => setView('overview')} onStudy={openStudy} />
      <div className="lf-content">
        <div ref={panel} className={`lf-panel ${view === 'results' ? 'is-results' : ''}`}>
          {/* Results waits underneath, already built and painted, so it opens at once */}
          {(preResults || view === 'results') && (
            <div className={`lf-view ${view === 'results' ? 'lf-view-top pl-screen-in' : 'lf-view-under'}`} aria-hidden={view !== 'results'}>
              <div className="lf-panel-scroll lf-results-bg"><Suspense fallback={null}><LogoResultsFigma /></Suspense></div>
            </div>
          )}
          {(view === 'run' || stageKept) && ready && (
            <div key={`run-${runKey}-${mode}`} className="lf-view lf-view-run pl-screen-in">
              <div className="lf-topbar">
                <p className="text-[#9e9e9e]">Tests</p>
                <p className="text-[rgba(255,255,255,0.4)]">/</p>
                <p className="font-medium text-white">{STUDY_LIVE.name}</p>
              </div>
              <RunStage study={STUDY_LIVE} built={built} state={state} clock={clock} box={box} />
              <div className="lf-footer">
                <div className="flex gap-[4px] items-center">
                  <img alt="" src="/figma/logo-flow/sb-58e49.svg" className="size-[14px]" />
                  <p className="font-medium text-[12px] leading-[16px] text-white">{STUDY_LIVE.credits.toLocaleString('en-US')}</p>
                  <p className="text-[12px] leading-[16px] text-[#9e9e9e]">held until it finishes. What it doesn’t use comes back.</p>
                </div>
                <div className="flex gap-[16px] items-center">
                  <p className="text-[12px] leading-[16px] text-[#9e9e9e]">You can leave this page. It keeps running.</p>
                  <button type="button" className="lf-btn lf-btn-danger"><img alt="" src="/figma/logo-flow/stop-run.svg" className="size-[16px]" />Stop run</button>
                </div>
              </div>
            </div>
          )}
          {view === 'overview' && (
            <div key="overview" className="lf-view lf-view-run pl-screen-in">
              <Overview study={STUDY_LIVE} running={running} answers={state.answers} total={state.total} left={state.left || 'a minute'} progress={progress} onStudy={openStudy} />
            </div>
          )}
        </div>
        {/* prototype control: replay the run, or see the "runs long" state */}
        <div className="lf-proto" role="group" aria-label="Prototype">
          <button type="button" onClick={replay} className={mode === 'full' ? 'is-on' : ''} title="Replay the run">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M4 12a8 8 0 1 0 2.34-5.66M4 4v4h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Replay run
          </button>
          <button type="button" onClick={runsLong} className={mode === 'long' ? 'is-on' : ''}>If it runs long</button>
        </div>
      </div>
      {toast && <ReadyToast onOpen={() => { setToast(false); setView('results') }} onDone={() => setToast(false)} />}
    </div>
  )
}
