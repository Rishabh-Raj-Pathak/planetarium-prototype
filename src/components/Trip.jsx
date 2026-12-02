import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './trip.css'
import { AskCta } from './AudiencesRoom.jsx'
import { ANSWERS, ASSET, COPY, DAYS, HEADING, LAST_WEEK, LITS, POSTS, PROMPT, QUESTION, RULER_TICKS, TEAM, TESTS, TOPICS, WORDS } from './tripData.js'
import { startTrip, still } from './tripMotion.js'

/* "Four reasons teams test with Planetarium", the landing page's fifth section (Figma website file, section 437:2,
   Dec 2). Right after the twins section the visitor still asks: why this and not a panel or a survey? Four answers,
   each shown by the product instead of a sentence, and one story runs through them: public posts become an audience
   (Behavior), Sam's pricing question to that audience is answered in 52 seconds (Instant), the whole team asks in one
   box (Everyone), and a week fills up with small calls, Sam's price among them, up to the launch (Always on). Ask them
   comes last.

   The section pins and the camera moves right along one track, so the reasons pass by like stops on a trip. The
   heading, the current word with the next one waiting beside it, the subhead and the progress nav stay put; the
   stars drift at 0.15x. Everything is scrubbed by the scroll (tripMotion.js); the posts' dots are one canvas.
   Under 760 wide, and with reduced motion: no pin and no pan, four stacked stops at their end states. */

const cx = (...c) => c.filter(Boolean).join(' ')
const k = (key, mini) => (mini ? undefined : key)
const t = (key, mini) => (mini ? undefined : key)

function Face({ src, i, mini }) {
  return (
    <span className="tr-face" data-k={k(`face${i}`, mini)}>
      <img alt="" src={ASSET(src)} draggable="false" decoding="async" />
    </span>
  )
}

function AudienceNode({ mini, x = 996 }) {
  return (
    <div className="tr-node" style={{ left: x, top: 622 }} data-k={k('node', mini)}>
      {['face-1.png', 'face-2.png', 'face-3.png'].map((f, i) => <Face key={f} src={f} i={i} mini={mini} />)}
    </div>
  )
}

/* ---- Behavior (frames 437:4 / 437:169) */
function Behavior({ mini }) {
  return (
    <div className="tr-frame tr-behavior">
      {mini && <img alt="" className="tr-particles" src={ASSET('particles-gather.webp')} draggable="false" decoding="async" />}
      {TOPICS.map((tp, i) => (
        <span key={tp.label} className="tr-topic" data-k={k(`topic${i}`, mini)} style={{ left: tp.x, top: tp.y, color: tp.text, '--tc': tp.c.join(',') }}>{tp.label}</span>
      ))}
      {!mini && POSTS.map((p, i) => (
        <div key={p.quote} className="tr-post" data-k={`post${i}`} style={{ left: p.x, top: p.y }}>
          <span className="tr-post-q">{p.quote}</span>
          <span className="tr-post-m">{p.meta}</span>
        </div>
      ))}
      {!mini && <i className="tr-wait" data-k="wait" />}
      <i className="tr-band" data-k={k('band', mini)} />
      <i className="tr-halo" data-k={k('halo', mini)} />
      <AudienceNode mini={mini} />
      {/* 438:38: who the audience is built from */}
      <div className="tr-card" style={{ left: 874, top: 672 }} data-k={k('card', mini)}>
        <span className="tr-card-t">Home cooking</span>
        <span className="tr-card-l" data-k={k('cardLine', mini)}><span>Built from</span><b>112 real people</b><span>who post and react to recipes</span></span>
      </div>
    </div>
  )
}

/* ---- Instant (frame 437:499) */
function Instant({ mini }) {
  return (
    <div className="tr-frame tr-instant">
      {mini && <AudienceNode mini x={416} />}
      <span className="tr-nlabel" data-k={k('label', mini)}>Home cooking</span>
      <div className="tr-ruler" data-k={k('ruler', mini)}>
        {RULER_TICKS.map((tk) => <i key={tk.x} className={cx('tr-tick', tk.major && 'is-major')} style={{ left: tk.x }} />)}
        {RULER_TICKS.filter((tk) => tk.label).map((tk) => <span key={tk.x} className="tr-tick-l" style={{ left: tk.x }}>{tk.label}</span>)}
        {ANSWERS.map(([x, y, g], i) => <i key={i} className={cx('tr-sq', g && 'is-yes')} data-sq={mini ? undefined : i} style={{ left: x, top: y }} />)}
        <i className="tr-playhead" data-play={mini ? undefined : ''} />
      </div>
      <div className="tr-timer" data-k={k('timer', mini)}>
        <b data-t={t('time', mini)}>0:52</b><span><span data-t={t('n', mini)}>28</span> of 30 answered</span>
      </div>
      {/* 604:3042: the question, then what came back */}
      <div className="tr-asked" data-k={k('asked', mini)}>
        <span className="tr-asked-k">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><path d="M12.833 7A5.833 5.833 0 017 12.833a5.81 5.81 0 01-2.597-.608.94.94 0 00-.67-.078l-1.298.347a.6.6 0 01-.929-.929l.347-1.298a.94.94 0 00-.078-.67A5.833 5.833 0 1112.833 7z" stroke="#9E9E9E" strokeWidth="0.875" /><path d="M4.667 6.125h4.666M4.667 8.167h3.208" stroke="#9E9E9E" strokeWidth="0.875" strokeLinecap="round" /></svg>
          Asked
        </span>
        <span className="tr-asked-q">{QUESTION}</span>
      </div>
      <div className="tr-result" data-k={k('result', mini)}>
        <b data-t={t('pct', mini)}>61%</b>
        <span className="tr-result-l">would pay $12 a month</span>
        <span className="tr-split"><i data-t={t('bar', mini)} /></span>
      </div>
    </div>
  )
}

/* ---- Everyone (frame 437:829) */
function Pointer({ c }) {
  return (
    <svg className="tr-ptr" width="21" height="27" viewBox="0 0 21 27" fill="none" aria-hidden>
      <path d="M4.5 4.5V19.5L8.5 15.5L11.5 22.5L14.5 21.5L11.5 14.5H16.5L4.5 4.5Z" fill="#000" fillOpacity="0.28" transform="translate(0 1.4)" />
      <path d="M4.5 2.5V17.5L8.5 13.5L11.5 20.5L14.5 19.5L11.5 12.5H16.5L4.5 2.5Z" fill={c} stroke="#fff" strokeLinejoin="round" />
    </svg>
  )
}
function Everyone({ mini }) {
  return (
    <div className="tr-frame tr-everyone">
      {TEAM.filter((m) => m.draft).map((m) => (
        <div key={m.id} className="tr-draft" style={{ left: m.dxr, top: m.dyr }} data-k={k(`draft_${m.id}`, mini)}>{m.draft}</div>
      ))}
      <div className="tr-composer" data-k={k('composer', mini)}>
        <div className="tr-cp-in">
          <span className="tr-cp-text"><span data-t={t('typed', mini)}>{PROMPT}</span><i className="tr-caret" /></span>
          <div className="tr-cp-row">
            <span className="tr-cp-tools">
              <span className="tr-cp-attach"><img alt="" src={ASSET('paperclip.svg')} width="10.5" height="10.5" /></span>
              <span className="tr-cp-type"><span>Test</span><b>Website</b><img alt="" src={ASSET('chev.svg')} width="9" height="9" /></span>
            </span>
            <span className="tr-cp-send"><img alt="" src={ASSET('arrow-up.svg')} width="12" height="12" /></span>
          </div>
        </div>
        <div className="tr-cp-bar">
          <span className="tr-cp-aud">
            <span className="tr-cp-faces">{[1, 2, 3, 4].map((n) => <img key={n} alt="" src={ASSET(`cf-${n}.png`)} width="21" height="21" />)}</span>
            <span className="tr-cp-lbl"><b>12 audience groups</b><span>ready to answer</span></span>
          </span>
          <span className="tr-cp-pick"><span>Pick audience</span><img alt="" src={ASSET('chev.svg')} width="9" height="9" /></span>
        </div>
      </div>
      {TEAM.map((m) => (
        <div key={m.id} className="tr-cursor" style={{ left: m.x, top: m.y }} data-k={k(`cur_${m.id}`, mini)}>
          <Pointer c={m.ptr} />
          <span className="tr-cursor-tag" style={{ background: m.tag }}><b>{m.name}</b><span>{m.role}</span></span>
        </div>
      ))}
      <div className="tr-free" data-k={k('pill', mini)}>
        <span className="tr-free-tag">First test free</span>
        <span className="tr-free-offer">
          <span>Up to 30 visitors or</span>
          <img alt="" src={ASSET('credits.svg')} width="14" height="14" />
          <b>10,000</b>
          <span>credits</span>
          <img alt="" className="tr-free-arrow" src={ASSET('pill-arrow.svg')} width="12" height="12" />
        </span>
      </div>
    </div>
  )
}

/* ---- Always on (frame 437:994) */
function Always({ mini }) {
  return (
    <div className="tr-frame tr-always">
      <div className="tr-layer" data-k={k('last', mini)}>
        {LAST_WEEK.map(([x, a, past]) => (
          <span key={x}>
            <i className="tr-day" style={{ left: x, background: `rgba(255,255,255,${a})` }} />
            {past !== null && <i className="tr-past" style={{ left: x - 2, background: `rgba(255,255,255,${past})` }} />}
          </span>
        ))}
        <span className="tr-daylabel is-past" style={{ left: 333 }}>Last week</span>
      </div>
      <div className="tr-layer" data-k={k('days', mini)}>
        {DAYS.map((d) => (
          <span key={d.d}>
            <i className="tr-day is-off" style={{ left: d.x }} />
            <span className={cx('tr-daylabel', !d.on && 'is-weekend')} style={{ left: d.x + 3 }}>{d.d}</span>
          </span>
        ))}
      </div>
      {DAYS.filter((d) => d.on).map((d, i) => <i key={d.d} className="tr-day is-on" style={{ left: d.x }} data-k={k(`on${i}`, mini)} />)}
      {TESTS.map((ts, i) => (
        <div key={ts.name} className={cx('tr-test', ts.launch && 'is-launch')} style={{ left: ts.x, top: ts.y }} data-k={k(`test${i}`, mini)}>
          <span>{ts.kind}</span>
          <b>{ts.name}</b>
          <span className="tr-test-n">{ts.note}</span>
        </div>
      ))}
    </div>
  )
}

const STOPS = [Behavior, Instant, Everyone, Always]
// the lit stretch each stop shows at its end state (437:169 / 437:499 / 437:829 / 437:994)
const MINI_LIT = [[0, 1040], [460, 1081], [0, 640], [0, 1004]]
// phones: the part of each 1280x900 frame its visual sits in (800x520 from x, 220)
const CROP_X = [440, 404, 420, 420]

// phones / reduced motion: a stop's frame at its end state, cropped to its visual and scaled to the column
function StackView({ i }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => el.style.setProperty('--k', (el.clientWidth / 800).toFixed(4))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const Stop = STOPS[i]
  const [a, b] = MINI_LIT[i]
  return (
    <div ref={ref} className="tr-sview" aria-hidden>
      <div className="tr-sview-in">
        <div className="tr-view-frame" style={{ left: -CROP_X[i] }}>
          <i className="tr-mini-track" />
          <i className="tr-mini-lit" style={{ left: a, width: b - a, background: LITS[i].g }} />
          <Stop mini />
        </div>
      </div>
    </div>
  )
}

export default function Trip({ onAsk }) {
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef(null)
  const pinRef = useRef(null)
  const ctl = useRef(null)
  const [stack, setStack] = useState(() => still())
  const [stop, setStop] = useState(0)

  // under 760 wide (or reduced motion): the stacked stops
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setStack(still() || el.parentElement.clientWidth < 760)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (stack) return
    const c = startTrip({ root: rootRef.current, pin: pinRef.current, onStop: setStop })
    ctl.current = c
    return () => { c.destroy(); ctl.current = null }
  }, [stack])

  if (stack) {
    return (
      <section ref={rootRef} className="tr-root is-stack" aria-labelledby={`${uid}h`}>
        <h2 id={`${uid}h`} className="tr-kicker">{HEADING}</h2>
        {COPY.map((c, i) => (
          <div key={WORDS[i]} className="tr-sstop">
            <span className="tr-sword">{WORDS[i]}</span>
            <p className="tr-copy">{c}</p>
            <StackView i={i} />
          </div>
        ))}
        <AskCta className="tr-cta-stack" onAsk={onAsk} links={false} />
      </section>
    )
  }

  return (
    <section ref={rootRef} className="tr-root" aria-labelledby={`${uid}h`}>
      <div ref={pinRef} className="tr-pin">
        <div className="tr-sky" aria-hidden />
        <canvas className="tr-dots" aria-hidden />
        <i className="tr-track" aria-hidden />
        <div className="tr-stage">
          <div className="tr-lits" aria-hidden>
            {LITS.map((l, i) => <i key={i} className="tr-lit" data-lit={i} style={{ background: l.g }} />)}
            <i className="tr-head" />
          </div>
          <div className="tr-live" aria-hidden>
            {STOPS.map((Stop, i) => <Stop key={i} />)}
          </div>

          {/* 621:1262, the word row 437:149 and the copy 437:154: fixed, the row slides to the current word */}
          <h2 id={`${uid}h`} className="tr-kicker tr-kicker-at">{HEADING}</h2>
          <div className="tr-words" aria-hidden>
            <div className="tr-words-row">
              {WORDS.map((w, i) => <span key={w} className="tr-word" data-w={i}>{w}</span>)}
            </div>
          </div>
          <div className="tr-copy-at">
            {COPY.map((c, i) => (
              <div key={i} className="tr-copy-block" data-k={`copy${i}`} aria-hidden={stop !== i}>
                <h3 className="tr-sr">{WORDS[i]}</h3>
                <p className="tr-copy">{c}</p>
              </div>
            ))}
          </div>
          {/* 604:3043: Ask them, once the last stop is in */}
          <div className="tr-cta-at" data-k="cta">
            <AskCta onAsk={onAsk} links={false} />
          </div>

          <nav className="tr-nav" data-k="nav" aria-label={HEADING}>
            <div className="tr-nav-stops">
              {WORDS.map((l, i) => (
                <button key={l} type="button" className={cx('tr-nav-stop', stop === i && 'is-on')} aria-current={stop === i ? 'step' : undefined} onClick={() => ctl.current?.goTo(i)}>
                  <i className="tr-nav-bg" aria-hidden />
                  <span>{l}</span>
                </button>
              ))}
            </div>
            <span className="tr-nav-trip" aria-hidden><span className="tr-nav-fill"><i /></span></span>
          </nav>
        </div>
      </div>
    </section>
  )
}
