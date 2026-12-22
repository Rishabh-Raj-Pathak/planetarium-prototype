import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { startSmoothScroll } from '../components/smoothScroll.js'
import './homepage.css' // first, so each section's own styles come after it
import Nav from './Nav.jsx'
import Sky from './Sky.jsx'
import Hero from './sections/Hero.jsx'
import Stats from './sections/Stats.jsx'
import How from './sections/How.jsx'
import Twins from './sections/Twins.jsx'
import Studies from './sections/Studies.jsx'
import Team from './sections/Team.jsx'
import Method from './sections/Method.jsx'
import Quote from './sections/Quote.jsx'
import Where from './sections/Where.jsx'
import Closing from './sections/Closing.jsx'
import Footer from './sections/Footer.jsx'
import { firstTheme, holdTransitions, keepTheme } from './theme.js'
import { cx, still } from './util.js'

/* The homepage (Figma website file, INTERNAL: light 2338:7209, dark 2338:14712, dev notes 2338:7094), Dec 22. The page
   it replaces is still at /old-homepage (components/Home.jsx).

   One page, two materials: every section is written once and each theme brings its own colours (homepage.css), artwork
   (public/homepage) and light. Desktop (1100 and up) is the Figma frame: 1440 wide and centred, scaled down in step
   with the window under 1280. Under 1100 the same markup flows in one column.

   Scroll: the page goes where the wheel goes (smoothScroll.js). Two sections hold the screen while they tell their
   story, "Behavioral twins" and "By team"; everything else plays once as it arrives. */

export const DESK = 1100
const measure = (el) => {
  const w = el.clientWidth, h = el.clientHeight, desk = w >= DESK
  return { w, h, desk, z: desk ? Math.min(1, w / 1280) : 1, zs: desk ? Math.min(1, w / 1440) : 1 }
}

export default function Homepage({ onSignIn }) {
  const root = useRef(null)
  const [geo, setGeo] = useState(null)
  const [theme, setTheme] = useState(firstTheme)

  // the page draws at its own size: the app's screen zoom (App.jsx) is for the product screens
  useLayoutEffect(() => {
    window.__plNoZoom = true
    document.documentElement.style.zoom = ''
    return () => { window.__plNoZoom = false; window.dispatchEvent(new Event('resize')) }
  }, [])

  useLayoutEffect(() => {
    const el = root.current
    const read = () => setGeo((g) => { const n = measure(el); return g && g.w === n.w && g.h === n.h ? g : n })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const desk = geo?.desk
  useEffect(() => { if (desk) return startSmoothScroll(root.current, { still: still() }) }, [desk])

  const swap = useCallback((to) => {
    const release = holdTransitions(root.current)
    setTheme((t) => { const n = to || (t === 'dark' ? 'light' : 'dark'); keepTheme(n); return n })
    release()
  }, [])
  useEffect(() => {
    const key = (e) => { if (e.shiftKey && e.key === 'L' && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) swap() }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [swap])
  useEffect(() => {
    const el = document.documentElement, was = el.style.colorScheme
    el.style.colorScheme = theme
    return () => { el.style.colorScheme = was }
  }, [theme])

  // links inside the page glide to their section, under the nav
  const jump = useCallback((to) => {
    const sc = root.current, el = sc.querySelector(to)
    if (!el) return
    const y = to === '#top' ? 0 : el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - (el.dataset.lead ? +el.dataset.lead : 0)
    if (sc.__smooth?.to) sc.__smooth.to(y)
    else sc.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' })
  }, [])

  // arriving from another page at one of the sections ("/#how"), or at one stop of the team dial ("/#teams-2")
  const ready = !!geo
  useEffect(() => {
    const [, id, stop] = window.location.hash.match(/^#(how|teams)(?:-(\d))?$/) || [], el = id && root.current.querySelector(`#${id}`)
    if (!ready || !el) return
    const raf = requestAnimationFrame(() => {
      root.current.scrollTop = el.getBoundingClientRect().top - root.current.getBoundingClientRect().top + root.current.scrollTop - (el.dataset.lead ? +el.dataset.lead : 0)
      if (stop) el.dispatchEvent(new CustomEvent('hp-pick', { detail: +stop }))
    })
    return () => cancelAnimationFrame(raf)
  }, [ready])

  const start = onSignIn
  const all = geo && { theme, geo, onStart: start, jump }
  return (
    <div ref={root} className={cx('hp-root', geo && (desk ? 'is-desk' : 'is-flow'))} data-theme={theme} style={geo ? { '--z': geo.z, '--zs': geo.zs } : undefined}>
      {geo && (
        <div className="hp-page">
          <Sky theme={theme} rootRef={root} geo={geo} />
          <Nav rootRef={root} onSignIn={onSignIn} jump={jump} theme={theme} onTheme={swap} />
          <main>
            <Hero {...all} />
            <Stats />
            <How {...all} />
            <Twins {...all} />
            <Studies {...all} />
            <Team {...all} />
            <Method {...all} />
            <Quote />
            <Where {...all} />
            <Closing {...all} />
          </main>
          <Footer theme={theme} onTheme={swap} jump={jump} />
        </div>
      )}
    </div>
  )
}
