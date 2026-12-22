import { useEffect, useRef, useState } from 'react'
import Btn from '../Btn.jsx'
import { GO, PIN, startTwins } from '../twinsMotion.js'
import { SITE, clamp, cx, scrollerOf, still, topOf } from '../util.js'
import './twins.css'

/* Behavioral twins (Figma 2338:8486 light, 2338:16111 dark; steps 2-4 beside them; notes 2338:7094).
   One sentence, lit as you scroll, over one picture:
   1 Surveys ask           a question lights one person, who performs an answer
   2 People say one thing  what people say against what they buy, while real comments gather by topic
   3 Behavior answers      the comments pour into one audience on the planet's edge
   4 the twin answers      its answer rises out of it, and the button arrives at the end of the line
   The section holds the screen for the story; a click on a phrase glides to its beat. Reduced motion swaps in place.
   Laws: Zeigarnik (the sentence is unfinished until the end), peak-end (the answer, then the one action). */

const PHRASES = ['Surveys ask.', 'People say one thing.', 'Behavior answers.']
const TOPICS = [['Recipe requests', 720, 292, 292], ['Cooking techniques', 1000, 224, 220], ['Dish reactions', 1206, 338, 340], ['Ingredient substitutions', 919, 582, 582]]
const face = (n) => `/home/people/p${n}.webp`
const R = 2880
const LIMB = (x0, x1) => { const y = (x) => 640 + R - Math.sqrt(R * R - (x - 720) ** 2); return `M${x0} ${y(x0).toFixed(2)}A${R} ${R} 0 0 1 ${x1} ${y(x1).toFixed(2)}` }

function Planet({ over }) {
  const a = -over - 4, b = 1444 + over
  return (
    <svg className="tw-planet" width="1440" height="944" viewBox="0 0 1440 944" aria-hidden="true">
      <defs>
        <linearGradient id="tw-body" x1="0" y1="640" x2="0" y2="860" gradientUnits="userSpaceOnUse"><stop stopColor="#fff" stopOpacity="0.04" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id="tw-limb" x1={-over} x2={1440 + over} gradientUnits="userSpaceOnUse">{[[0, 0], [0.16, 0.06], [0.5, 0.16], [0.84, 0.06], [1, 0]].map(([o, v]) => <stop key={o} offset={o} stopColor="#fff" stopOpacity={v} />)}</linearGradient>
        <linearGradient id="tw-rim" x1="614" x2="1019" gradientUnits="userSpaceOnUse"><stop stopColor="#2ec8ff" stopOpacity="0" /><stop offset="0.28" stopColor="#2ec8ff" stopOpacity="0.45" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.72" stopColor="#2ec8ff" stopOpacity="0.45" /><stop offset="1" stopColor="#2ec8ff" stopOpacity="0" /></linearGradient>
        <linearGradient id="tw-glow" x1="560" x2="1074" gradientUnits="userSpaceOnUse"><stop stopColor="#2ec8ff" stopOpacity="0" /><stop offset="0.35" stopColor="#2ec8ff" stopOpacity="0.1" /><stop offset="0.5" stopColor="#7fe0ff" stopOpacity="0.24" /><stop offset="0.65" stopColor="#2ec8ff" stopOpacity="0.1" /><stop offset="1" stopColor="#2ec8ff" stopOpacity="0" /></linearGradient>
        <radialGradient id="tw-caught" cx="816" cy="642" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(816 642) scale(286 107) translate(-816 -642)"><stop stopColor="#7fe0ff" stopOpacity="0.14" /><stop offset="0.5" stopColor="#2ec8ff" stopOpacity="0.05" /><stop offset="1" stopColor="#2ec8ff" stopOpacity="0" /></radialGradient>
      </defs>
      <path d={`${LIMB(a, b)}V1000H${a}Z`} fill="var(--pg)" />
      <path d={`${LIMB(a, b)}V1000H${a}Z`} fill="url(#tw-body)" />
      <path d={LIMB(a, b)} fill="none" stroke="url(#tw-limb)" />
      <g className="tw-rim">
        <path d={`${LIMB(500, 1130)}V760H500Z`} fill="url(#tw-caught)" />
        <g className="tw-rim-line" fill="none">{[10, 6, 3].map((w) => <path key={w} d={LIMB(560, 1074)} stroke="url(#tw-glow)" strokeWidth={w} />)}<path d={LIMB(614, 1019)} stroke="url(#tw-rim)" strokeWidth="1.5" /></g>
      </g>
    </svg>
  )
}

export default function Twins({ theme, geo }) {
  const root = useRef(null), canvas = useRef(null), track = useRef(null)
  const [beat, setBeat] = useState(0)
  const dark = theme === 'dark', { w, h: V, z, desk } = geo
  // on desktop the story fits under the nav: 808 px of frame between the heading and the caption's last line
  const s = desk ? Math.min(z, Math.max(0.68, (V - 116) / 808)) : 1
  const over = desk ? Math.max(0, (w / s - 1440) / 2) : 0
  // under 1100 the same picture is seen closer: scaled round the audience, with the story under it
  const cam = desk ? 1 : clamp(w / 740, 0.5, 1)

  useEffect(() => {
    const el = root.current, sc = scrollerOf(el), g = { top: 0, V }
    const read = () => { g.top = topOf(track.current, sc) }
    read()
    const m = startTwins({ root: el, canvas: canvas.current, sc, geo: g, dark, still: still(), onBeat: setBeat })
    const ro = new ResizeObserver(() => { read(); m.resize() })
    ro.observe(sc.firstElementChild)
    return () => { ro.disconnect(); m.stop() }
  }, [dark, w, V, desk])

  const go = (n) => {
    const sc = scrollerOf(root.current), y = topOf(track.current, sc) + (GO[n] / 100) * V
    if (sc.__smooth?.to) sc.__smooth.to(y); else sc.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' })
  }
  const lit = (n) => beat >= 4 || beat === n + 1 || (beat === 0 && n === 0)
  return (
    <section ref={root} id="twins" className="hp-sec hp-twins" data-beat={beat} style={{ '--pin': `${PIN}vh`, '--s': s, '--cam': cam, '--un': 1 / cam, '--nx': dark ? '816px' : '720px', '--ny': dark ? '642px' : '624px' }} aria-labelledby="hp-twins-h">
      {desk && <i ref={track} />}
      <div className="tw-hold">
        <div className="hp-frame tw-frame">
          <div className="tw-head">
            <h2 id="hp-twins-h" className="hp-h2">People show you who they are. Every day. In public.</h2>
            <p>They follow, comment, argue, share and react, unprompted, with no researcher in the room. Billions of public comments from 62 million people. Planetarium turns that behavior into behavioral twins: living models of real audiences that react the way those people actually behave.</p>
          </div>
          {!desk && <i ref={track} />}
          <div className="tw-stage"><div className="tw-window">
          <div className="tw-scene">
            {dark ? <Planet over={over} /> : <img className="tw-planet-l" src="/homepage/twins/planet-l.webp" width="1440" height="440" alt="" loading="lazy" decoding="async" />}
            {!dark && <i className="tw-land" aria-hidden="true" />}
            <canvas ref={canvas} className="tw-comments" aria-hidden="true" />
            <div className="tw-topics" aria-hidden={beat !== 2}>
              {TOPICS.map(([t, x, yd, yl], i) => <span key={t} className={`tw-topic is-${i}`} style={{ left: x, top: dark ? yd : yl }}><i>{t}</i></span>)}
            </div>
            <div className="tw-node" aria-hidden="true">
              <i className="tw-waiting" />
              <span className="tw-aud">{[10, 14, 2].map((n) => <img key={n} src={face(n)} width="20" height="20" alt="" />)}</span>
              <i className="tw-beam is-up" />
            </div>
          </div>
          <div className="tw-survey" aria-hidden={beat > 1}>
            <div className="tw-card"><p>How much does price matter when you buy cookware?</p><p className="tw-meta">Question <b>4 of 12</b></p></div>
            <i className="tw-beam is-down" aria-hidden="true" />
            <div className="tw-person"><img src={face(dark ? 5 : 10)} width="20" height="20" alt="" /><p className="tw-said">“Price doesn’t matter to me.”</p></div>
          </div>
          <div className="tw-card tw-who" aria-hidden={beat !== 3}><p><b>Home cooking and recipes</b></p><p className="tw-meta"><b>40,857 people</b> who post and react to recipes</p></div>
          <div className="tw-card tw-answer" aria-hidden={beat !== 4}>
            <p><b>Home cooking and recipes</b></p><p className="tw-meta"><b>40,857 people</b> who post and react to recipes</p>
            <p className="tw-says">Price matters. They look for a dupe first.</p>
            <p className="tw-meta"><b>312 replies</b> on “Any good dupe for a $400 dutch oven?”</p>
          </div>
          </div>
          <div className="tw-story">
            <p className="tw-line">{PHRASES.map((t, n) => <button key={t} type="button" className={cx(lit(n) && 'is-lit')} aria-current={beat === n + 1 ? 'step' : undefined} onClick={() => go(n)}>{t}</button>)}</p>
            <div className="tw-caps">
              <p className={cx(beat <= 1 && 'is-on')} aria-hidden={beat > 1}>Every survey, panel and AI interview starts with a question and a person performing an answer.</p>
              <div className={cx(beat === 2 && 'is-on')} aria-hidden={beat !== 2}><p>65% of consumers say they want sustainable brands.</p><p className="tw-buy">About 26% buy them.</p><p className="tw-src">Source: Harvard Business Review</p></div>
              <p className={cx(beat === 3 && 'is-on')} aria-hidden={beat !== 3}>A survey is a precise measurement of the wrong thing. Behavioral twins skip the question.</p>
            </div>
            <div className="tw-cta" inert={beat !== 4}><Btn size="sm" href={`${SITE}/platform`}>What is a behavioral twin?</Btn></div>
          </div></div>
        </div>
      </div>
    </section>
  )
}
