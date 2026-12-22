import { lazy, memo, startTransition, Suspense, useEffect, useRef, useState } from 'react'
import StartChatBox from './figma/StartChatBox.jsx'
import Results, { StudyOverview } from './figma/Results.jsx'
import Composer from './components/Composer.jsx'
import SetupFlow, { INITIAL_SETUP } from './components/SetupFlow.jsx'
import Running from './components/Running.jsx'
import ScreenIndex from './components/ScreenIndex.jsx'
import { useAppZoom } from './components/useAppZoom.js'
import { firstTheme } from './homepage/theme.js'
import { chunk } from './again.js'

/* Planetarium prototype: the Study test page (Figma 3087:34640).
   Lands on Homepage (website, Figma 4niVRUV3fHhFLSLKdkE3Nt 2338:7209 light / 2338:14712 dark); Log in opens Start.
   /behavioral-twin and /pricing are the site's inner pages (src/site).
   /old-homepage keeps the landing page from before Dec 22 (components/Home.jsx), unchanged.
   Start → Who → Ask → Size → Running → the study (Overview / Data / Follow-ups / Report).
   Every edge state from the Figma cover is reachable from the screen index (Shift+? or the button bottom-right).
   Front-end only: no backend, state lives here. */

// the three big tab bodies load on demand and are warmed in idle time once the study is open
const loadData = () => chunk(() => import('./figma/StudyData.jsx'))
const loadReport = () => chunk(() => import('./figma/StudyReport.jsx'))
const loadFollowUps = () => chunk(() => import('./components/FollowUps.jsx'))
// memo: these trees are thousands of nodes; a tab switch must only flip which one is visible, never re-render them
const StudyData = memo(lazy(loadData))
const StudyReport = memo(lazy(loadReport))
const FollowUps = memo(lazy(loadFollowUps))
const Overview = memo(StudyOverview)

// each website page is its own chunk, fetched as soon as this file runs. Which one depends on the address. A dropped
// connection gets four more tries (again.js); after that the page says so instead of staying blank
const PAGES = {
  '/old-homepage': () => import('./components/Home.jsx'),
  '/behavioral-twin': () => import('./site/TwinPage.jsx'),
  '/pricing': () => import('./site/PricingPage.jsx'),
  '/methodology': () => import('./site/MethodologyPage.jsx'),
}
const homeModule = chunk(PAGES[window.location.pathname.replace(/\/+$/, '')] || (() => import('./homepage/Homepage.jsx'))).catch(() => ({ default: Unreached }))
const Home = lazy(() => homeModule)

function Unreached() {
  const light = firstTheme() === 'light'
  return (
    <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center" style={{ background: light ? '#f3f2f8' : '#0e0e0e', color: light ? '#1c1e4a' : '#f5f5f5', font: "400 16px/1.5 'Geist', sans-serif" }}>
      <p style={{ maxWidth: 320, textWrap: 'balance' }}>The connection dropped before this page arrived.</p>
      <button type="button" onClick={() => window.location.reload()} style={{ height: 40, padding: '0 20px', borderRadius: 20, fontSize: 14, fontWeight: 500, background: light ? '#fff' : 'rgba(255,255,255,0.1)' }}>Load it again</button>
    </div>
  )
}

const SCREENS = ['start', 'setup', 'running', 'results']
const SETUP_IMAGES = [
  '/figma/stage-atmosphere.webp', '/figma/stage-pixels.png', '/figma/stage-glass.webp', '/figma/panel-atmosphere.webp', '/figma/panel-pixels.svg',
  '/figma/panel-corner-left.webp', '/figma/panel-corner-left-2.webp', '/figma/panel-corner-right.webp', '/figma/panel-aqua-spot.webp', '/figma/panel-teal-spot.webp',
  '/figma/s1-planet.svg', '/figma/s1-glow.webp', '/figma/s2-glow.webp', '/figma/s3-glow.webp', '/figma/s1-horizon.svg', '/figma/s1-pixels.svg',
  '/figma/magic-stick-3.svg', '/figma/run-sky-glow.webp', '/figma/run-planet.webp',
]
const STEP_NAMES = ['Who', 'Ask', 'Size']
const NO_DEMO = { start: null, setup: null, running: null, followups: null }

export default function App() {
  useAppZoom()
  const [screen, setScreen] = useState('home')
  const [setup, setSetup] = useState(INITIAL_SETUP)
  const [run, setRun] = useState({ credits: 2804 })
  const [startKey, setStartKey] = useState(0)
  const [preload, setPreload] = useState(false)
  const [study, setStudy] = useState(null) // { text, file, type } from the chat box
  const [leaving, setLeaving] = useState(null) // the screen playing its exit
  const leaveTimer = useRef(0)
  const [warm, setWarm] = useState(false) // Setup's big bitmaps drawn once, hidden behind Start
  // review states: which Figma edge state each screen opens in (null = the live flow)
  const [demo, setDemo] = useState(NO_DEMO)
  const [tab, setTab] = useState('overview')
  const [mounted, setMounted] = useState({ overview: true }) // tabs stay mounted once built, so switching back is instant
  const [resume, setResume] = useState(null) // "Left off at Ask…" after cancelling setup part-way
  const setupStep = useRef(0)
  const [resumeStep, setResumeStep] = useState(0) // setup reopens on this step after "Continue" on the left-off notice
  const [indexOpen, setIndexOpen] = useState(false)

  const go = (next, opts = {}) => {
    if (next === screen && !opts.force) return
    // the old screen keeps its instance (same key) and plays a short exit while the new one fades in
    setLeaving(screen === 'results' || next === screen ? null : screen)
    setScreen(next)
    // fallback: animationend never fires in a hidden tab, and a leaving screen must never stay mounted
    clearTimeout(leaveTimer.current); leaveTimer.current = setTimeout(() => setLeaving(null), 400)
    if (next === 'start') { setStartKey((k) => k + 1); if (!opts.keepSetup) setSetup(INITIAL_SETUP) }
  }

  const showTab = (t) => {
    setMounted((m) => (m[t] ? m : { ...m, [t]: true }))
    setTab(t)
  }
  const showDataRef = useRef(null)
  showDataRef.current = () => showTab('data')
  const [showData] = useState(() => () => showDataRef.current()) // stable, so the memoized Follow-ups never re-renders for it

  // jump from the screen index: { screen, demo?, tab? }
  const jump = ({ screen: s, demo: d = null, tab: t = null }) => {
    setIndexOpen(false)
    setDemo({ ...NO_DEMO, [s === 'results' ? 'followups' : s]: d })
    setResume(s === 'start' && d === 'left-off' ? { step: 'Ask', title: 'Logo mark: brand perception and trust' } : null)
    if (s !== 'start') { setSetup(INITIAL_SETUP); setResumeStep(0) }
    showTab(t || 'overview')
    go(s, { force: true })
    setStartKey((k) => k + 1) // remount the target so it opens in the picked state
  }

  // decode the setup screen's large backgrounds while Start is idle, so the
  // Start → Setup switch doesn't stall on image decoding (it took ~300ms before)
  useEffect(() => {
    const decode = () => SETUP_IMAGES.forEach((src) => { const i = new Image(); i.src = src; i.decode?.().catch(() => {}) })
    const id = window.requestIdleCallback ? requestIdleCallback(() => { decode(); setWarm(true) }, { timeout: 1500 }) : setTimeout(() => { decode(); setWarm(true) }, 300)
    return () => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  // warm up Results off the critical path once the run has settled in: mounting its large tree
  // is one long main-thread task, so it waits for an idle moment (compositor loops keep running meanwhile)
  useEffect(() => {
    if (screen !== 'running') { if (screen === 'start' || screen === 'home') setPreload(false); return }
    const ric = window.requestIdleCallback || ((f) => setTimeout(f, 600))
    const cic = window.cancelIdleCallback || clearTimeout
    const id = ric(() => startTransition(() => setPreload(true)), { timeout: 1500 })
    return () => cic(id)
  }, [screen])

  // once the study is on screen, fetch the other tab bundles and build them one per idle slot,
  // hidden, so the first click on Data / Follow-ups / Report swaps instantly instead of mounting thousands of nodes
  useEffect(() => {
    if (screen !== 'results') return
    const ric = window.requestIdleCallback || ((f) => setTimeout(f, 400))
    const cic = window.cancelIdleCallback || clearTimeout
    const order = ['data', 'followups', 'report']
    const loaders = { data: loadData, followups: loadFollowUps, report: loadReport }
    let id, i = 0, dead = false
    const next = () => {
      if (dead || i >= order.length) return
      const t = order[i++]
      loaders[t]().then(() => {
        if (dead) return
        id = ric(() => { startTransition(() => setMounted((m) => (m[t] ? m : { ...m, [t]: true }))); id = ric(next, { timeout: 2000 }) }, { timeout: 2000 })
      })
    }
    id = ric(next, { timeout: 1200 })
    return () => { dead = true; cic(id) }
  }, [screen])

  // pause every CSS loop while the tab is hidden (animation.md §5.7)
  useEffect(() => {
    const on = () => document.documentElement.classList.toggle('pl-hidden', document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && indexOpen) { setIndexOpen(false); return }
      if (e.target.closest?.('input, textarea')) return
      // hidden review shortcuts: Shift+1..4 jumps between screens, Shift+R restarts, Shift+? opens the screen index
      if (!e.shiftKey) return
      if (e.key === '?') { setIndexOpen((o) => !o); return }
      if (e.key === 'R') { setResume(null); go('start') }
      if (e.key === 'H') { setResume(null); go('home') }
      const n = ['!', '@', '#', '$'].indexOf(e.key)
      if (n >= 0) jump({ screen: SCREENS[n] })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const render = (name) => {
    switch (name) {
      case 'home':
        return (
          <Suspense fallback={<div className="absolute inset-0" style={{ background: firstTheme() === 'light' ? '#f3f2f8' : '#0e0e0e' }} />}>
            <Home
              key={`home-${startKey}`}
              onSignIn={() => go('start')}
              onSend={(s) => { setStudy(s); setResume(null); setResumeStep(0); setSetup(INITIAL_SETUP); setDemo(NO_DEMO); go('setup') }}
            />
          </Suspense>
        )
      case 'start':
        return (
          <StartChatBox
            key={startKey}
            composer={
              <Composer
                demo={demo.start === 'invalid' ? 'invalid' : null}
                resume={resume}
                onResume={() => { setResumeStep(STEP_NAMES.indexOf(resume?.step) > 0 ? STEP_NAMES.indexOf(resume.step) : 0); setResume(null); go('setup') }}
                onDiscard={() => { setResume(null); setResumeStep(0); setSetup(INITIAL_SETUP) }}
                onSend={(s) => { setStudy(s); setResume(null); setResumeStep(0); setSetup(INITIAL_SETUP); setDemo(NO_DEMO); go('setup') }}
              />
            }
          />
        )
      case 'setup':
        return (
          <SetupFlow
            key={`setup-${startKey}`}
            demo={demo.setup || undefined}
            study={study}
            setup={setup}
            setSetup={setSetup}
            initialStep={resumeStep}
            onStepChange={(n) => { setupStep.current = n }}
            onCancel={() => {
              // part-way out of setup: Start keeps the study for 24 hours (Figma 3087:53658)
              setResume({ step: STEP_NAMES[setupStep.current] || 'Who', title: 'Logo mark: brand perception and trust' })
              go('start', { keepSetup: true })
            }}
            onRun={(r) => { setRun(r); setDemo(NO_DEMO); go('running') }}
          />
        )
      case 'running':
        return (
          <Running
            key={`run-${startKey}`}
            demo={demo.running || undefined}
            study={study}
            groups={setup.picked.length}
            credits={run.credits}
            onDone={() => { showTab('overview'); go('results') }}
            onStop={() => go('setup')}
            onRerun={() => { setDemo(NO_DEMO); setStartKey((k) => k + 1); go('running', { force: true }) }}
          />
        )
      default:
        return null
    }
  }

  const tabBody = (t) => {
    if (t === 'overview') return <Overview />
    if (t === 'data') return <StudyData />
    if (t === 'report') return <StudyReport />
    return <FollowUps key={`fu-${demo.followups}-${startKey}`} demo={demo.followups || undefined} onReadInFull={showData} />
  }

  return (
    <div className="fixed inset-0 overflow-auto bg-[#0e0e0e]">
      <div className={`relative w-full h-full overflow-hidden ${screen === 'home' && !leaving ? '' : 'min-w-[1100px] min-h-[680px]'}`}>
        {/* GPU pre-warm: Setup's large bitmaps sit under the opaque Start screen (never visible), so they are
            decoded and uploaded while the user is still typing, not on the first frame of the Setup fade.
            That first-frame upload was a ~250ms stall. Removed the moment Start starts leaving. */}
        {warm && (screen === 'start' || screen === 'home') && !leaving && (
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <div className="absolute left-[424px] top-[4px] right-[4px] bottom-[4px]">
              <img alt="" src="/figma/stage-atmosphere.webp" className="absolute inset-0 size-full max-w-none" />
              <img alt="" src="/figma/stage-pixels.png" className="absolute inset-0 size-full max-w-none object-cover object-top" />
              <img alt="" src="/figma/stage-glass.webp" className="absolute inset-0 size-full max-w-none" />
            </div>
            <img alt="" src="/figma/panel-glow.webp" className="absolute left-[4px] bottom-[4px] w-[380px] h-[792px] max-w-none origin-bottom-left scale-[1.105263]" />
          </div>
        )}
        {leaving && leaving !== screen && (
          <div
            key={`in-${leaving}`}
            className="absolute inset-0 pl-screen-out"
            data-off=""
            aria-hidden
            onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLeaving(null) }}
          >
            {render(leaving)}
          </div>
        )}
        {screen !== 'results' && <div key={`in-${screen}`} className="absolute inset-0 pl-screen-in">{render(screen)}</div>}
        {/* Results mounts in the background while the run is going, so it appears instantly */}
        {((screen === 'running' && preload) || screen === 'results') && (
          <div
            className={`absolute inset-0 ${screen === 'results' ? 'pl-screen-in' : 'invisible pointer-events-none'}`}
            aria-hidden={screen !== 'results'}
            onClick={(e) => { const t = e.target.closest('div'); if (t && /^\s*New test\s*$/.test(t.textContent || '')) { setResume(null); go('start') } }}
          >
            <Results tab={tab} onTab={showTab} onMore={(id) => { if (id === 'close') { setResume(null); go('start') } }}>
              {Object.keys(mounted).map((t) => (
                <div key={t} className={t !== tab ? 'hidden' : `pl-tab-in w-full ${t === 'followups' ? 'flex flex-1 min-h-0' : 'pl-report-body'}`}>
                  <Suspense fallback={null}>{tabBody(t)}</Suspense>
                </div>
              ))}
            </Results>
          </div>
        )}
      </div>
      <ScreenIndex open={indexOpen} onOpen={() => setIndexOpen(true)} onClose={() => setIndexOpen(false)} onJump={jump} />
    </div>
  )
}
