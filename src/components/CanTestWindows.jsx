// "What you can test" (CanTest.jsx): the five glimpses of the real product, one per tab, and the piece lifted out of
// each. Built as HTML from the Figma states (1031:696, 1033:2159), crops and fades included: the windows fade at the
// foot (and at the top corners for the dark ones), the site window dissolves to the right, and one piece of each sits
// above the window, the way memory's "landing creatives are real product screens" asks.
//
// Coordinates are the "show" box's: frame px less (540, 520), so the same markup sits in the 1440 frame on a wide
// screen and scales as one piece on a phone.
//
// Each glimpse plays once when its tab opens (animation.md: one-shot beats, transform and opacity only, the real text
// and figures in the DOM before and after). `armed` (motion allowed) puts the moving parts at their start through
// .ct-armed in the CSS; `play` (tab open and in view) runs the beats, which hold Figma's end state. Leaving the tab
// re-arms them once the panel has faded (240 ms). Reduced motion never arms: the end state is simply there.
import { Fragment, useLayoutEffect, useRef } from 'react'

const T = (f) => `/home/test/${f}`
const Img = ({ src, className, style, alt = '' }) => <img className={className} src={T(src)} alt={alt} style={style} draggable="false" decoding="async" />

const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)', TRAVEL = 'cubic-bezier(0.45, 0, 0.25, 1)'
const bezier = (x1, y1, x2, y2) => (x) => {
  let t = x
  for (let i = 0; i < 8; i++) {
    const f = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x
    const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t
    if (Math.abs(d) < 1e-6) break
    t = Math.min(1, Math.max(0, t - f / d))
  }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3
}
const easeOut = bezier(0.22, 1, 0.36, 1)

// Runs `run(root, beat)` when `play` turns on. beat.to(el, frames, opts) is a WAAPI animation that holds its end;
// beat.later(fn, ms) a timer; beat.undo(fn) something to put back. All of it is cleared when the tab is left.
function useBeats(play, run) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!play || !root) return
    const anims = [], timers = [], undos = []
    const gen = (root.__beats = (root.__beats || 0) + 1) // a quick return to the tab must not be undone by the last visit
    let live = true
    const beat = {
      to: (el, frames, opts) => { if (!el) return null; const a = el.animate(frames, { fill: 'both', easing: OUT, ...opts }); anims.push(a); return a },
      later: (fn, ms) => timers.push(setTimeout(() => live && fn(), ms)),
      undo: (fn) => undos.push(fn),
      frame: (fn) => { const tick = (now) => { if (live && fn(now) !== false) requestAnimationFrame(tick) }; requestAnimationFrame(tick) },
    }
    run(root, beat)
    return () => {
      live = false
      timers.forEach(clearTimeout)
      setTimeout(() => { anims.forEach((a) => a.cancel()); if (root.__beats === gen) undos.forEach((f) => f()) }, 240)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play])
  return ref
}

// a figure climbs to its real value on --ease-out; its box holds the final width so nothing beside it moves
function countUp(beat, el, from, delay, dur) {
  if (!el) return
  el.dataset.to ||= el.textContent
  el.dataset.w ||= String(el.offsetWidth)
  const to = Number(el.dataset.to)
  el.style.minWidth = `${el.dataset.w}px`
  el.textContent = String(from)
  let t0 = 0
  beat.later(() => beat.frame((now) => {
    t0 ||= now
    const k = Math.min(1, (now - t0) / dur)
    el.textContent = String(Math.round(from + (to - from) * easeOut(k)))
    return k < 1
  }), delay)
  beat.undo(() => { el.textContent = String(to); el.style.minWidth = '' })
}

// a lifted piece that waits for its moment (the CSS swap brings the others in at 560 ms)
const liftIn = (beat, el, delay) => beat.to(el, [{ opacity: 0, transform: 'translate3d(0, 24px, 0) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay })

// ---------------------------------------------------------------- Website testing (1044:744 + lifted card)
// The replay walks: the visitor's cursor goes from step to step (--ease-travel), each numbered mark lands as it
// arrives, the path fills in behind, and the step-4 card lifts out once the cursor reaches 4 (WEB_LIFT).
const MARKS = [[176, 83], [194, 147], [252, 208], [408, 208]]
const WALK = [700, 760, 1240, 1300, 1780, 1840, 2320] // mark 1 lands, then leave / arrive for 2, 3 and 4
const WEB_LIFT = 2320
const runWeb = (root, beat) => {
  const at = (k) => `translate(${MARKS[k][0] - MARKS[3][0]}px, ${MARKS[k][1] - MARKS[3][1]}px)`
  const end = WALK[6], o = (ms) => ms / end
  beat.to(root.querySelector('.ct-cursor'), [
    { transform: at(0), offset: 0 }, { transform: at(0), offset: o(WALK[1]), easing: TRAVEL }, { transform: at(1), offset: o(WALK[2]) },
    { transform: at(1), offset: o(WALK[3]), easing: TRAVEL }, { transform: at(2), offset: o(WALK[4]) },
    { transform: at(2), offset: o(WALK[5]), easing: TRAVEL }, { transform: 'none', offset: 1 },
  ], { duration: end, easing: 'linear' })
  beat.to(root.querySelector('.ct-strace'), [{ opacity: 0 }, { opacity: 0, offset: o(WALK[1]) }, { opacity: 1 }], { duration: end, easing: 'linear' })
  root.querySelectorAll('.ct-mark').forEach((m, k) => beat.to(m, [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: [WALK[0], WALK[2], WALK[4], WALK[6]][k] }))
}
function WebWindow({ play, armed }) {
  const ref = useBeats(play, runWeb)
  const marks = MARKS
  return (
    <div ref={ref} className={`ct-win ct-win-web${armed ? ' ct-armed' : ''}`} style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <div className="ct-bar">
          <Img className="ct-traffic" src="traffic.svg" />
          <div className="ct-url">
            <Img src="lock.svg" className="ct-i12" />
            <span>studiomaydit.com</span>
            <Img src="reload.svg" className="ct-reload" />
          </div>
        </div>
        <div className="ct-screen">
          <div className="ct-vp">
            <div className="ct-snav">
              <span className="ct-slinks"><span>Portfolio</span><span>Services</span></span>
              <Img src="web-logo.png" className="ct-slogo" />
              <span className="ct-sbtn">Book intro call</span>
            </div>
            <div className="ct-shero">
              <p className="ct-srate">5.0 rated on Clutch by tech companies</p>
              <p className="ct-shead">Design that makes tech companies easy to understand</p>
              <p className="ct-sbody">We make your website and product clear, so you win more customers and investor interest.</p>
              <div className="ct-sbtns"><span className="ct-sbtn is-big">Book intro call</span><span className="ct-slink">View work</span></div>
            </div>
            <div className="ct-sdark"><p>Taste is the moat.</p></div>
            <Img src="web-trace.svg" className="ct-strace" />
            {marks.map(([x, y], i) => <span key={i} className="ct-mark" style={{ left: x, top: y }}>{i + 1}</span>)}
            <span className="ct-cursor">
              <Img src="pointer.webp" className="ct-pointer" />
              <Img src="face-dev.png" className="ct-cface" />
            </span>
          </div>
        </div>
        <span className="ct-foot" style={{ top: 279, height: 192 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function WebLift({ play, armed }) {
  const ref = useBeats(play, (el, beat) => liftIn(beat, el, WEB_LIFT))
  return (
    <div ref={ref} className={`ct-lift${armed ? ' ct-armed is-late' : ''}`} style={{ left: 492, top: 360 }}>
      <div className="ct-card ct-card-web">
        <div className="ct-crow">
          <Img src="avatar-dev.png" className="ct-av20" />
          <span className="ct-ctext">Looked for a price on Work</span>
          <span className="ct-dim">0:41</span>
        </div>
        <p className="ct-quote">“Looked for a price and found only Book intro call.”</p>
        <p className="ct-dim">Hovered Book intro call twice</p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Ad testing (1044:797): three feeds
// "stage: three feeds" (1249:903): the top halves of three upright phones from the feed replay, dissolving into the page
// together. Priya's Version B stands in front and catches the trace; Omar (C) and Jordan (A) step back, smaller and
// veiled. Positions are each phone's own (Figma's, from its body's corner); sizes step down with the phone.
// The ads play like the video ads they stand for: each photo drifts on its own slow camera move from Figma's crop (the
// poster), and Priya's line arrives word by word like a title card. [NEED: the real ad videos, to swap in for the photos]
const FEEDS = [
  { id: 'jordan', x: 540, y: 64, w: 280, h: 416, r: 44, g: 8, sr: 36, veil: 0.5, side: [278, 138, 58, '#242426'],
    shadow: '0 12px 24px -4px rgba(0,0,0,0.35)', photo: 'ad-jordan.jpg', crop: [0.401, 0.124, 0.75, 0.15], box: [104, 330],
    time: [28, 12, 12, 16], island: [90, 10, 84, 20, 10], lens: [160, 16, 8], sig: [196, 16.3, 10.8, 7.4], wifi: [210, 15.8, 10.2, 7.7], bat: [223.5, 16.3, 16.1, 7.4],
    ig: [10, 40, 20, 24], like: [212, 44, 16], msg: [238, 44, 16], av: [8, 74, 24], who: [40, 74, 10, 14, 8, 10], more: [240, 78, 16] },
  { id: 'omar', x: 340, y: 32, w: 324, h: 448, r: 52, g: 10, sr: 42, veil: 0.3, side: [322, 160, 66, '#2d2d2f'],
    shadow: '0 20px 40px -8px rgba(0,0,0,0.45)', photo: 'ad-omar.jpg', crop: [0.48, 0.168, 0.9, 0.1], box: [116, 380],
    time: [34, 10, 14, 20], island: [104, 8, 96, 24, 12], lens: [184, 16, 8], sig: [230, 16.3, 11.3, 7.4], wifi: [244.7, 15.8, 10.7, 7.7], bat: [258.7, 16.3, 16.8, 7.4],
    ig: [12, 44, 22, 28], like: [240, 48, 20], msg: [272, 48, 20], av: [10, 82, 28], who: [46, 82, 12, 16, 10, 12], more: [276, 88, 16] },
  { id: 'priya', x: 100, y: 0, w: 376, h: 480, r: 60, g: 12, sr: 48, veil: 0, side: [374, 186, 78, '#3b3b3d'],
    shadow: '0 24px 48px -8px rgba(0,0,0,0.5), 0 4px 12px rgba(0,0,0,0.35)', photo: 'ad-priya.jpg', crop: [0.62, 0.11, 0.62, 0.38], box: [136, 440],
    time: [40, 16, 16, 20], island: [120, 10, 112, 32, 16], lens: [208, 20, 12], sig: [252, 20.5, 16.7, 11.1], wifi: [273.7, 19.7, 15.8, 11.5], bat: [294.5, 20.5, 24.9, 11.1],
    ig: [14, 52, 26, 32], like: [276, 56, 24], msg: [314, 56, 24], av: [12, 96, 32], who: [52, 94, 14, 20, 12, 16], more: [318, 102, 20],
    head: 'Swim before the city wakes.' },
]
const box = ([x, y, w, h = w]) => ({ left: x, top: y, width: w, height: h })
function Feed({ f }) {
  const sw = f.w - 2 * f.g, [bt, bh] = f.box, [a, tx, d, ty] = f.crop
  const [wx, wy, ns, nl, ss, sl] = f.who
  return (
    <div className={`ct-fp is-${f.id}`} style={{ left: f.x, top: f.y, width: f.w, height: f.h }}>
      <span className="ct-fp-side" style={{ left: f.side[0], top: f.side[1], height: f.side[2], background: f.side[3] }} />
      <span className="ct-fp-body" style={{ borderRadius: `${f.r}px ${f.r}px 0 0`, boxShadow: f.shadow }} />
      <span className="ct-fp-glass" style={{ borderRadius: `${f.r - 2}px ${f.r - 2}px 0 0` }} />
      <div className="ct-fp-screen" style={{ left: f.g, top: f.g, width: sw, height: f.h - f.g, borderRadius: `${f.sr}px ${f.sr}px 0 0` }}>
        <div className="ct-fp-ad" style={{ top: bt, width: sw, height: bh }}>
          <div className="ct-fp-film">
            <Img src={f.photo} className="ct-fp-photo" style={{ width: sw / a, height: bh / d, left: (-tx * sw) / a, top: (-ty * bh) / d }} />
          </div>
          {f.head && <p className="ct-fp-head" aria-label={f.head}>{f.head.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span aria-hidden="true">{w}</span></Fragment>)}</p>}
        </div>
        <span className="ct-fp-time" style={{ left: f.time[0], top: f.time[1], fontSize: f.time[2], lineHeight: `${f.time[3]}px` }}>9:41</span>
        <span className="ct-fp-island" style={{ ...box(f.island), borderRadius: f.island[4] }} />
        <span className="ct-fp-lens" style={box(f.lens)} />
        <Img src="ig-signal.svg" className="ct-fp-i" style={box(f.sig)} />
        <Img src="ig-wifi.svg" className="ct-fp-i" style={box(f.wifi)} />
        <Img src="ig-battery.svg" className="ct-fp-i" style={box(f.bat)} />
        <span className="ct-fp-ig" style={{ left: f.ig[0], top: f.ig[1], fontSize: f.ig[2], lineHeight: `${f.ig[3]}px` }}>Instagram</span>
        <Img src="ig-heart.svg" className="ct-fp-i" style={box(f.like)} />
        <Img src="ig-messages.svg" className="ct-fp-i" style={box(f.msg)} />
        <Img src="ad-brand-b.png" className="ct-fp-i ct-fp-av" style={box(f.av)} />
        <span className="ct-fp-who" style={{ left: wx, top: wy }}>
          <b style={{ fontSize: ns, lineHeight: `${nl}px` }}>lido.</b>
          <span style={{ fontSize: ss, lineHeight: `${sl}px` }}>Sponsored</span>
        </span>
        <Img src="ig-more.svg" className="ct-fp-i" style={box(f.more)} />
      </div>
      <span className="ct-fp-sheen" style={{ left: f.g, top: f.g, width: sw, height: f.h - f.g, borderRadius: `${f.sr}px ${f.sr}px 0 0` }} />
      {f.veil > 0 && <span className="ct-fp-veil" style={{ borderRadius: `${f.r}px ${f.r}px 0 0`, background: `rgba(14,14,14,${f.veil})` }} />}
    </div>
  )
}
const AD_LIFT = 1500
const runAd = (root, beat) => {
  root.querySelectorAll('.ct-fp-head > span').forEach((w, i) => beat.to(w, [{ opacity: 0, transform: 'translate3d(0, 12px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 700 + i * 70 }))
}
function AdWindow({ play, armed }) {
  const ref = useBeats(play, runAd)
  return (
    <div ref={ref} className={`ct-ad${armed ? ' ct-armed' : ''}`} aria-label="Three versions of a lido. swim ad in Instagram feeds" role="img">
      {FEEDS.map((f) => <Feed key={f.id} f={f} />)}
      <span className="ct-adfoot" />
    </div>
  )
}
function AdLift({ play, armed }) {
  const ref = useBeats(play, (el, beat) => liftIn(beat, el, AD_LIFT))
  return (
    <div ref={ref} className={`ct-lift${armed ? ' ct-armed is-late' : ''}`} style={{ left: 356, top: 376 }}>
      <div className="ct-card ct-card-priya">
        <Img src="avatar-priya.png" className="ct-av28" />
        <span className="ct-who"><b>Priya</b><span className="ct-dim">Version B at post 6</span></span>
        <span className="ct-tag is-green">Tapped Sign up</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Concept testing (1044:849)
const SKY_BRIGHT = [[456, 148], [100, 160], [264, 4], [328, 116], [404, 152]]
const SKY_MID = [[296, 164], [596, 20], [316, 120], [444, 168], [548, 12], [144, 112], [368, 4], [36, 108], [284, 144]]
const SKY_DIM = [[612, 140], [628, 20], [596, 12], [524, 52], [300, 52], [16, 40], [588, 112], [512, 4], [20, 152], [336, 16], [388, 4], [660, 176], [364, 204], [144, 12], [612, 148], [4, 264], [124, 8], [648, 240], [196, 8], [252, 16], [608, 12], [644, 4], [568, 128], [468, 48], [568, 12], [252, 112], [400, 52], [412, 204]]
// The run is still live: answers climb to 216 of 288 as the window lands.
const runConcept = (root, beat) => countUp(beat, root.querySelector('.ct-meta-n .ct-n'), 168, 700, 1400)
function ConceptWindow({ play }) {
  const ref = useBeats(play, runConcept)
  return (
    <div ref={ref} className="ct-win ct-win-dark ct-win-concept" style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <div className="ct-sky2">
          <Img src="aurora.webp" className="ct-aurora" />
          <Img src="pixels.svg" className="ct-pixels" />
          <div className="ct-sky2-stars">
            {SKY_DIM.map(([x, y], i) => <span key={`d${i}`} className="ct-s2 is-dim" style={{ left: x, top: y }} />)}
            {SKY_MID.map(([x, y], i) => <span key={`m${i}`} className="ct-s2 is-mid" style={{ left: x, top: y }} />)}
            {SKY_BRIGHT.map(([x, y], i) => <span key={`b${i}`} className="ct-s2 is-bright" style={{ left: x, top: y }} />)}
          </div>
          <span className="ct-sky2-fade" />
        </div>
        <Img src="floor.webp" className="ct-floor" />
        <span className="ct-corner is-l" /><span className="ct-corner is-r" />
        <div className="ct-status">
          <p className="ct-big">Only 1 in 4 would try it for sure</p>
          <div className="ct-meta">
            <span className="ct-meta-n"><b><span className="ct-n">216</span> of 288</b><span className="ct-dim">answers in</span></span>
            <span className="ct-tag is-blue">About 2 min left</span>
          </div>
        </div>
        <div className="ct-idea">
          <p className="ct-idea-t">Dumpling Club</p>
          <div className="ct-claims">
            <p className="ct-claim">Soup dumplings from local chefs.</p>
            <p className="ct-claim is-on">A box of 24 arrives every two weeks.</p>
            <p className="ct-claim">Steams from frozen in 8 minutes.</p>
          </div>
        </div>
        <span className="ct-foot" style={{ top: 279, height: 192 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function ConceptLift() {
  const notes = [
    { face: 'face-mukbang.png', who: 'Mukbang fans', tag: 'Definitely', tone: 'is-teal', text: '24 dumplings is one sitting for me, so every two weeks is honestly not enough.' },
    { face: 'face-restaurant.png', who: 'Restaurant fans', tag: 'Not for them', tone: 'is-orange', text: '$28 for 24 dumplings is like two takeout orders anyway, but I don’t need another subscription eating my money every two weeks.' },
  ]
  return (
    <div className="ct-lift" style={{ left: 480, top: 228 }}>
      <div className="ct-card ct-card-concept">
        <p className="ct-chead"><b>On “every two weeks”</b><span className="ct-dim">2 groups answered</span></p>
        <div className="ct-notes">
          {notes.map((n) => (
            <div key={n.who} className="ct-note">
              <Img src={n.face} className="ct-av32" />
              <div className="ct-note-b">
                <p className="ct-note-h"><span>{n.who}</span><span className={`ct-tag ${n.tone}`}>{n.tag}</span></p>
                <p className="ct-note-t">{n.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Messaging (1044:901)
function Sender({ name = 'Planetarium', when, you }) {
  return (
    <p className={`ct-sender${you ? ' is-you' : ''}`}>
      {!you && <Img src="mark.svg" className="ct-mk" />}
      <b>{name}</b><span className="ct-faint">{when}</span>
    </p>
  )
}
// The follow-up is typed (30 ms a character, give or take 22, animation.md), then Planetarium's reply arrives and the
// group that is writing shimmers. The group picker (the lifted piece) is already in place by then.
const QUESTION = 'What would make “Save $200” believable?'
const runMessaging = (root, beat) => {
  const text = root.querySelector('.ct-bubble-t'), bubble = text?.parentElement, reply = root.querySelector('.ct-msg.is-reply')
  if (!text) return
  text.textContent = ''
  bubble.classList.add('is-typing')
  beat.undo(() => { text.textContent = QUESTION; bubble.classList.remove('is-typing') })
  let i = 0
  const key = () => {
    i += 1
    text.textContent = QUESTION.slice(0, i)
    if (i < QUESTION.length) beat.later(key, 30 + (Math.random() * 2 - 1) * 22)
    else beat.later(() => { bubble.classList.remove('is-typing'); beat.to(reply, [{ opacity: 0, transform: 'translate3d(0, 8px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 400 }) }, 240)
  }
  beat.later(key, 1000)
}
function MessagingWindow({ play, armed }) {
  const ref = useBeats(play, runMessaging)
  return (
    <div ref={ref} className={`ct-win ct-win-dark ct-win-msg${armed ? ' ct-armed' : ''}`} style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <span className="ct-corner is-l" /><span className="ct-corner is-r" />
        <div className="ct-chat">
          <div className="ct-msg">
            <Sender when="Oct 22" />
            <p className="ct-state"><Img src="check.svg" className="ct-i14" /><b>2 groups answered</b><span className="ct-dim">V3 needs to show how, V2 needs a word other than “salary”</span></p>
            <div className="ct-answers">
              <div className="ct-ans">
                <Img src="face-men-2534.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Men 25 to 34</b><span className="ct-dim">V3 wins here</span></p><p className="ct-ans-q">“$200 sounds real. I’d try it if it showed me how.”</p></div>
              </div>
              <div className="ct-ans">
                <Img src="face-women-1824.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Women 18 to 24</b><span className="ct-dim">V2 wins here</span></p><p className="ct-ans-q">“I do wonder where it went. But I don’t get a salary, I get shifts.”</p></div>
              </div>
            </div>
            <span className="ct-read">Read them in full<Img src="arrow-out.svg" className="ct-i12" /></span>
          </div>
          <div className="ct-msg is-you">
            <Sender name="You" when="Now" you />
            <p className="ct-bubble"><span className="ct-bubble-t">{QUESTION}</span><span className="ct-caret" aria-hidden="true" /></p>
          </div>
          <div className="ct-msg is-reply">
            <Sender when="Now" />
            <p className="ct-state"><Img src="in-progress.svg" className="ct-i14" /><b className="ct-dim">Asking 2 groups</b><span className="ct-faint">0 of 2 answered</span></p>
            <div className="ct-answers">
              <div className="ct-ans">
                <Img src="face-men-2534.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Men 25 to 34</b><span className="ct-dim">writing an answer</span></p><span className="ct-skel is-live" style={{ width: 472 }} /><span className="ct-skel is-live" style={{ width: 296 }} /></div>
              </div>
              <div className="ct-ans">
                <Img src="face-women-2534.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Women 25 to 34</b><span className="ct-dim">waiting</span></p><span className="ct-skel is-faint" style={{ width: 472 }} /><span className="ct-skel is-faint" style={{ width: 296 }} /></div>
              </div>
            </div>
          </div>
        </div>
        <span className="ct-foot" style={{ top: 335, height: 136 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function MessagingLift() {
  const col = (title, rows) => (
    <div className="ct-pick-col">
      <p className="ct-dim">{title}</p>
      <div className="ct-pick-rows">
        {rows.map(([face, label, on]) => (
          <p key={label} className={`ct-pick${on ? ' is-on' : ''}`}>
            {on ? <Img src="checkbox-on.svg" className="ct-box" /> : <span className="ct-box is-off" />}
            <Img src={face} className="ct-av20" />
            <span>{label}</span>
          </p>
        ))}
      </div>
    </div>
  )
  return (
    <div className="ct-lift" style={{ left: 550, top: 406 }}>
      <div className="ct-card ct-card-pick" role="group" aria-label="Groups asked">
        {col('Men', [['pick-men-1824.png', '18 to 24', false], ['pick-men-2534.png', '25 to 34', true]])}
        {col('Women', [['pick-women-1824.png', '18 to 24', false], ['pick-women-2534.png', '25 to 34', true]])}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Pricing (1044:953)
// The answers settle into the donut (the arcs turn into place, --ease-out) while No, Yes and the centre figure climb
// on the same clock. The recommendation lifts out once they have landed (PRICE_LIFT).
const PRICE_LIFT = 1700
const runPricing = (root, beat) => {
  root.querySelectorAll('.ct-arc').forEach((a) => beat.to(a, [{ opacity: 0, transform: 'rotate(-28deg) scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 600 }))
  root.querySelectorAll('.ct-n').forEach((n) => countUp(beat, n, 0, 600, 1000))
}
function PricingWindow({ play, armed }) {
  const ref = useBeats(play, runPricing)
  return (
    <div ref={ref} className={`ct-win ct-win-dark ct-win-price${armed ? ' ct-armed' : ''}`} style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <span className="ct-corner is-l" /><span className="ct-corner is-r" />
        <div className="ct-sum">
          <p className="ct-asked"><Img src="chat-round.svg" className="ct-i14" /><b>Asked</b><span>Would you pay $150 a month for a coworking membership?</span><span className="ct-dim">and 7 more</span></p>
          <p className="ct-big ct-big-price">Price decides it, and $150 is too much for 4 in&nbsp;5.</p>
          <div className="ct-legend">
            <div><p className="ct-leg-h"><span className="ct-sw is-no" /><b>No</b></p><p className="ct-leg-v"><span><span className="ct-n">79</span>%</span><span className="ct-dim">77 to 83</span></p></div>
            <div><p className="ct-leg-h"><span className="ct-sw is-yes" /><b>Yes</b></p><p className="ct-leg-v"><span><span className="ct-n">21</span>%</span><span className="ct-dim">18 to 23</span></p></div>
          </div>
          <div className="ct-willing">
            <div><p className="ct-will-h"><span className="ct-tag is-green">Most willing</span><span>31%</span><span className="ct-dim">would pay</span></p><p className="ct-will-t">Women into entrepreneur motivation and self-employment</p></div>
            <div><p className="ct-will-h"><span className="ct-tag is-orange">Least willing</span><span>7%</span><span className="ct-dim">would pay</span></p><p className="ct-will-t">Women into work-from-home job leads</p></div>
          </div>
        </div>
        <div className="ct-donut" role="img" aria-label="21% would pay $150, 79% would not">
          <Img src="donut-track.webp" className="ct-glowimg" style={{ left: -12, top: -8, width: 264, height: 264 }} />
          <Img src="arc-no.webp" className="ct-glowimg ct-arc is-no" style={{ left: -18, top: -17.93, width: 276, height: 275.937 }} />
          <Img src="arc-yes.webp" className="ct-glowimg ct-arc is-yes" style={{ left: 104.95, top: -17.95, width: 148.371, height: 129.413 }} />
          <p className="ct-donut-c"><b><span className="ct-n">21</span>%</b><span className="ct-dim">would pay $150</span></p>
        </div>
        <span className="ct-foot" style={{ top: 343, height: 128 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function PricingLift({ play, armed }) {
  const ref = useBeats(play, (el, beat) => liftIn(beat, el, PRICE_LIFT))
  return (
    <div ref={ref} className={`ct-lift${armed ? ' ct-armed is-late' : ''}`} style={{ left: 436, top: 362 }}>
      <div className="ct-first">
        <span className="ct-first-art" aria-hidden="true">
          <Img src="blue-wash.svg" className="ct-glowimg" style={{ left: 84, top: -110, width: 448, height: 256 }} />
          <Img src="hotspot.svg" className="ct-glowimg" style={{ left: 218, top: -46, width: 192, height: 128 }} />
          <span className="ct-first-sheen" />
          <Img src="mark-glass.webp" className="ct-glowimg ct-first-mark" />
        </span>
        <span className="ct-tag is-first"><Img src="lightbulb.svg" className="ct-i12" />Do this first</span>
        <div className="ct-first-t">
          <p>Add “use your remote work stipend” to&nbsp;the&nbsp;pitch.</p>
          <p className="ct-dim">58% say it’s only worth it if an employer pays, and 79% won’t pay $150 themselves. A stipend line answers&nbsp;both.</p>
        </div>
      </div>
    </div>
  )
}

export const SHOWS = [
  { win: WebWindow, lift: WebLift },
  { win: AdWindow, lift: AdLift },
  { win: ConceptWindow, lift: ConceptLift },
  { win: MessagingWindow, lift: MessagingLift },
  { win: PricingWindow, lift: PricingLift },
]
