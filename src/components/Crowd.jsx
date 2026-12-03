import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './crowd.css'
import { ASSET, BUILT, CAPTION, GONE, HEADING, NEVER, SCALE, SUB, UNIT, XF } from './crowdData.js'
import { startCrowd, still } from './crowdMotion.js'

/* "A crowd, never a person", the landing section after the trip (Figma website file, frame 674:177 "the floor", and the
   narrowing states in section 682:177, Dec 3). After the trip the visitor asks: who are these people, and what do you
   know about them? The answer is shown, not claimed: an audience is a crowd of real accounts that never narrows below
   100, built from what its members did in public and never from what they are.

   An audience as a sphere of 2,400 accounts, a slider to narrow it down, the count in its centre. Dragging toward 100,
   accounts leave and the sphere shrinks; at 100 the knob meets the floor (the hatched part can't be reached) and the
   last 100 settle into a ring. What the audience is built from on the left, what is never inferred on the right.
   Motion: crowdMotion.js (the crowd is a WebGL canvas). Reduced motion or no WebGL: the three baked states, crossfading.
   Under 760 wide: the frame's end state, stacked. The frame has no call to action, so `onAsk` is accepted and unused. */

const cx = (...c) => c.filter(Boolean).join(' ')

function Pills({ group, never }) {
  return (
    <div className={never ? 'cw-never' : 'cw-built'}>
      <p className="cw-label">{group.label}</p>
      <ul className="cw-pills">
        {never
          ? group.pills.map((t) => <li key={t} className="cw-pill is-never"><span>{t}</span></li>)
          : group.pills.map((p) => <li key={p.t} className="cw-pill" style={{ '--pc': p.c, color: p.ink }}>{p.t}</li>)}
      </ul>
    </div>
  )
}

// the slider 675:177: the scale, the track (ticks, the locked part below 100), the aurora fill, the floor, the knob
function Slider({ mini }) {
  return (
    <div className="cw-slider">
      <div className="cw-track" aria-hidden>
        <i className="cw-ticks is-a" />
        <i className="cw-ticks is-b" />
        <i className="cw-locked" />
      </div>
      <div className="cw-fill" aria-hidden style={mini ? { opacity: 1 } : undefined}>
        <div className="cw-fill-win" style={mini ? { transform: `translateX(${XF + 60}px)` } : undefined}>
          <img className="cw-fill-img" alt="" src={ASSET('fill.webp')} draggable="false" decoding="async" style={mini ? { transform: `translateX(${-(XF + 60)}px)` } : undefined} />
        </div>
      </div>
      <i className="cw-head" aria-hidden />
      <div className="cw-scale" aria-hidden>
        {SCALE.map((l) => (
          <span key={l.t} data-v={l.v} className={mini && l.v === 100 ? 'is-on' : undefined} style={{ left: l.x, width: l.w }}>{l.t}</span>
        ))}
        <span className="cw-gone">{GONE}</span>
      </div>
      <i className="cw-floor" aria-hidden />
      <i className="cw-floor-hi" aria-hidden />
      {!mini && <i className="cw-hit" aria-hidden />}
      {mini ? (
        <div className="cw-knob" aria-hidden style={{ transform: `translateX(${XF}px)` }}>
          <span className="cw-knob-sq"><i className="cw-knob-body" /></span>
        </div>
      ) : (
        <div
          className="cw-knob"
          role="slider"
          tabIndex={0}
          aria-label="Accounts in view"
          aria-orientation="horizontal"
          aria-valuemin={100}
          aria-valuemax={2400}
          aria-valuenow={2400}
          aria-valuetext={`2,400 ${UNIT.view}`}
        >
          <i className="cw-knob-glow" />
          <span className="cw-knob-sq"><i className="cw-knob-body" /></span>
        </div>
      )}
    </div>
  )
}

function Readout({ floor }) {
  return (
    <div className={cx('cw-readout', floor && 'is-floor')} aria-hidden>
      <span className="cw-count">{floor ? '100' : '2,400'}</span>
      <span className="cw-unit">
        <span className="cw-unit-view">{UNIT.view}</span>
        <span className="cw-unit-floor">{UNIT.floor}</span>
      </span>
    </div>
  )
}

const STILLS = ['still-2400.webp', 'still-600.webp', 'still-100.webp']

// phones: the frame's end state (the floor), its middle cropped and scaled to the column
function StackView() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => el.style.setProperty('--k', (el.clientWidth / 720).toFixed(4))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="cw-sview" aria-hidden>
      <div className="cw-sview-in">
        <div className="cw-sview-frame">
          <div className="cw-crowd">
            <img className="cw-still is-on" alt="" src={ASSET(STILLS[2])} draggable="false" decoding="async" />
          </div>
          <Readout floor />
          <Slider mini />
        </div>
      </div>
    </div>
  )
}

export default function Crowd({ onAsk }) {
  void onAsk // the frame has no call to action
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef(null)
  // 'live' (WebGL), 'still' (reduced motion, or WebGL failed), 'stack' (under 760 wide)
  const [mode, setMode] = useState(() => (still() ? 'still' : 'live'))
  const failed = useRef(false)

  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const narrow = el.parentElement.clientWidth < 760
      setMode(narrow ? 'stack' : still() || failed.current ? 'still' : 'live')
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (mode === 'stack') return
    const c = startCrowd({
      root: rootRef.current,
      stillMode: mode === 'still',
      onFail: () => { failed.current = true; setMode((m) => (m === 'live' ? 'still' : m)) },
    })
    return () => c.destroy()
  }, [mode])

  if (mode === 'stack') {
    return (
      <section ref={rootRef} className="cw-root is-stack" aria-labelledby={`${uid}h`}>
        <div className="cw-scopy">
          <h2 id={`${uid}h`} className="cw-h">{HEADING}</h2>
          <p className="cw-sub">{SUB}</p>
        </div>
        <StackView />
        <p className="cw-scaption">{CAPTION}</p>
        <div className="cw-sgroups">
          <Pills group={BUILT} />
          <Pills group={NEVER} never />
        </div>
      </section>
    )
  }

  const live = mode === 'live'
  return (
    <section ref={rootRef} className={cx('cw-root', !live && 'is-still')} aria-labelledby={`${uid}h`}>
      <div className="cw-sky" aria-hidden><i className="cw-stars" /></div>
      <div className="cw-stage">
        {/* 674:320: the crowd. Live: its soft light, the limb light along its top, the ring's orbit, the accounts. */}
        <div className="cw-crowd" aria-hidden>
          {live ? (
            <>
              <img className="cw-haze" alt="" src={ASSET('haze.webp')} draggable="false" decoding="async" />
              <img className="cw-rim" alt="" src={ASSET('rim.webp')} draggable="false" decoding="async" />
              <i className="cw-orbit" />
              <canvas className="cw-dots" />
            </>
          ) : (
            <div className="cw-stills">
              {STILLS.map((f, i) => <img key={f} className={cx('cw-still', i === 0 && 'is-on')} alt="" src={ASSET(f)} draggable="false" decoding="async" />)}
            </div>
          )}
        </div>
        {/* 674:321 */}
        <div className="cw-copy">
          <h2 id={`${uid}h`} className="cw-h">{HEADING}</h2>
          <p className="cw-sub">{SUB}</p>
        </div>
        {/* 674:324 */}
        <Readout />
        {/* 674:333, 674:346 */}
        <Pills group={BUILT} />
        <Pills group={NEVER} never />
        {/* 675:177 */}
        <Slider />
        {/* 675:274 */}
        <p className="cw-caption">{CAPTION}</p>
      </div>
    </section>
  )
}
