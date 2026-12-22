import { useEffect, useRef } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { SITE, still } from '../../homepage/util.js'
import { startOrbits } from './orbits.js'
import './hero.css'

/* The behavioral twin page's hero (Figma 47:3954 light, 47:7089 dark). Light is a card of colour with the nav inside it,
   dark is the page's own sky with the light along its top edge. In both, an audience's twins circle the question
   (orbits.js). Laws: serial position (the question, then its answer, then what to do), Von Restorff (one blue button). */
export default function Hero({ theme, geo, onMethod }) {
  const root = useRef(null), art = useRef(null)
  const { w, z, desk } = geo, dark = theme === 'dark'
  useEffect(() => {
    const host = art.current, sec = root.current
    let s = null, key = '', t = 0
    const build = () => {
      const hr = host.getBoundingClientRect(), W = Math.round(hr.width), H = Math.round(hr.height), cta = sec.querySelector('.th-ctas').getBoundingClientRect()
      const next = [W, H, Math.round(cta.bottom - hr.top)].join()
      if (next === key || H < 40) return
      key = next
      const from = s?.time() || 0
      s?.stop()
      const opt = desk ? { cx: W / 2, cy: (404 - (dark ? 0 : 16)) * z, k: z, sx: Math.max(1, w / z / 1440) } : { cx: W / 2, cy: cta.bottom - hr.top - 34, k: 1, sx: Math.max(1, w / 390), compact: true }
      s = startOrbits(host, { W, H, dark, still: still(), from, ...opt })
    }
    build()
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 160) })
    ro.observe(host)
    return () => { clearTimeout(t); ro.disconnect(); s?.stop() }
  }, [w, z, desk, dark])
  return (
    <section ref={root} id="top" className="hp-sec th" aria-labelledby="th-h">
      {dark ? <div className="hp-hero-sky" aria-hidden="true"><img className="hp-top" src="/homepage/hero/top-d.webp" alt="" width="1440" height="300" /></div> : null}
      <div className="th-stage" aria-hidden="true">{!dark && <><i className="th-colour" /><i className="th-grain" /></>}<div ref={art} className="th-art" /></div>
      <div className="hp-frame">
        <div className="th-copy">
          <h1 id="th-h">What is&nbsp;a behavioral&nbsp;twin?</h1>
          <p>A living model of a real audience, built from what its people do in the&nbsp;wild, not what they say when a researcher asks. Show it anything and it reacts the way that audience has behaved&nbsp;before.</p>
          <div className="th-ctas"><Btn kind="secondary" href={onMethod}>Read the methodology</Btn><Btn href={`${SITE}/demo`}>Book a demo</Btn></div>
        </div>
      </div>
    </section>
  )
}
