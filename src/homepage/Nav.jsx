import { useEffect, useRef, useState } from 'react'
import Btn from './Btn.jsx'
import { Close, Mark, Menu } from './Icons.jsx'
import ThemeSwitch from './ThemeSwitch.jsx'
import { SITE, cx } from './util.js'

/* The nav pill (Figma 2338:7501 light, 2338:14760 dark). It stays with the reader: past the first few pixels its base
   turns nearly solid so the links read over any section (a colour layer fading in, never a live blur), and the pill
   draws in a touch. On compact screens the links live in a tray that opens out of the pill. `page` is the label of the
   inner page this nav is on (src/site): its link is marked, and the logo leads home. */
export const LINKS = [['Behavioral Twins', '/behavioral-twin'], ['Platform', '#how'], ['Solutions', '#teams'], ['Resources', '#footer'], ['Pricing', '/pricing']]

export default function Nav({ rootRef, onSignIn, jump, page, theme, onTheme }) {
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  const openAt = useRef(0)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let docked = null
    const on = () => {
      const y = root.scrollTop, d = y > 24
      if (d !== docked) { docked = d; ref.current?.classList.toggle('is-docked', d) }
      if (Math.abs(y - openAt.current) > 24) setOpen(false)
    }
    root.addEventListener('scroll', on, { passive: true })
    on()
    return () => root.removeEventListener('scroll', on)
  }, [rootRef])
  useEffect(() => {
    if (!open) return
    const key = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open])
  const link = ([l, to], i) => {
    const inside = to.startsWith('#')
    return <a key={l} style={{ '--i': i }} href={to} aria-current={l === page ? 'page' : undefined} onClick={(e) => { setOpen(false); if (inside) { e.preventDefault(); jump(to) } }}>{l}</a>
  }
  return (
    <div className="hp-dock">
      <header ref={ref} className={cx('hp-nav', open && 'is-open')}>
        <span className="hp-nav-solid" aria-hidden="true" />
        <span className="hp-nav-catch" aria-hidden="true" />
        <a className="hp-logo" href="/" aria-label={page ? 'Planetarium, homepage' : 'Planetarium, top of the page'} onClick={page ? undefined : (e) => { e.preventDefault(); jump('#top') }}><Mark /><span>Planetarium</span></a>
        <nav className="hp-links" aria-label="Main">{LINKS.map(link)}</nav>
        <div className="hp-nav-right">
          <ThemeSwitch theme={theme} onTheme={onTheme} />
          <button type="button" className="hp-login" onClick={onSignIn}>Log in</button>
          <Btn kind="secondary" size="sm" className="hp-nav-demo" href={`${SITE}/demo`}>Book a demo</Btn>
          <Btn size="sm" onClick={onSignIn}>Start free</Btn>
          <button type="button" className="hp-burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="hp-tray" onClick={() => { openAt.current = rootRef.current?.scrollTop || 0; setOpen((v) => !v) }}>{open ? <Close /> : <Menu />}</button>
        </div>
        <div id="hp-tray" className="hp-tray" inert={!open}>
          <nav aria-label="Menu">{LINKS.map(link)}</nav>
          <div className="hp-tray-foot" style={{ '--i': LINKS.length }}>
            <Btn kind="secondary" href={`${SITE}/demo`}>Book a demo</Btn>
            <button type="button" className="hp-login" onClick={() => { setOpen(false); onSignIn?.() }}>Log in</button>
          </div>
        </div>
      </header>
    </div>
  )
}
