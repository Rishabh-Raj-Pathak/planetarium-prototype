import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { startSmoothScroll } from '../components/smoothScroll.js'
import '../homepage/homepage.css'
import './site.css'
import Nav from '../homepage/Nav.jsx'
import Sky from '../homepage/Sky.jsx'
import { firstTheme, holdTransitions, keepTheme } from '../homepage/theme.js'
import { cx, still } from '../homepage/util.js'

/* The frame every inner page of the website sits in: the homepage's own shell (theme, stars or paper, nav, wheel scroll,
   one column under 1100) around a page's sections. `page` is the page's own label in the nav. */

const DESK = 1100
const measure = (el) => {
  const w = el.clientWidth, h = el.clientHeight, desk = w >= DESK
  return { w, h, desk, z: desk ? Math.min(1, w / 1280) : 1, zs: desk ? Math.min(1, w / 1440) : 1 }
}

export default function SitePage({ page, title, className, onSignIn, children }) {
  const root = useRef(null)
  const [geo, setGeo] = useState(null)
  const [theme, setTheme] = useState(firstTheme)

  useLayoutEffect(() => {
    window.__plNoZoom = true
    document.documentElement.style.zoom = ''
    return () => { window.__plNoZoom = false; window.dispatchEvent(new Event('resize')) }
  }, [])
  useEffect(() => { const was = document.title; document.title = title; return () => { document.title = was } }, [title])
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

  const jump = useCallback((to) => {
    const sc = root.current, el = to === '#top' ? sc : sc.querySelector(to)
    if (!el) { window.location.assign(`/${to}`); return } // a section of the homepage
    const y = to === '#top' ? 0 : el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop
    if (sc.__smooth?.to) sc.__smooth.to(y)
    else sc.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' })
  }, [])

  return (
    <div ref={root} className={cx('hp-root st-root', className, geo && (desk ? 'is-desk' : 'is-flow'))} data-theme={theme} style={geo ? { '--z': geo.z, '--zs': geo.zs } : undefined}>
      {geo && (
        <div className="hp-page">
          <a className="st-skip" href="#main" onClick={(e) => { e.preventDefault(); const m = root.current.querySelector('main'); m.tabIndex = -1; m.focus() }}>Skip to content</a>
          <Sky theme={theme} rootRef={root} geo={geo} />
          <Nav rootRef={root} onSignIn={onSignIn} jump={jump} page={page} theme={theme} onTheme={swap} />
          {children({ theme, geo, jump, onStart: onSignIn, onTheme: swap })}
        </div>
      )}
    </div>
  )
}
