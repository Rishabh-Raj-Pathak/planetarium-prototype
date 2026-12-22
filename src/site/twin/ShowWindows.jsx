/* "Show it anything": the six glimpses of the real product, one per tab, and the piece lifted out of each. They follow the
   homepage dial's (components/CanTestWindows.jsx, whose class names and sizes they keep) with this page's screens
   (Figma 47:4602, 47:6035 light, 47:9658 dark). Positions are the "show" box's: frame px less (540, 336).

   `armed` (motion allowed) puts the moving parts at their start; `play` runs the beats, which hold Figma's picture. */
import { Fragment } from 'react'
import { Mark } from '../../homepage/Icons.jsx'
import { climb, rise, TRAVEL, useBeats } from './beats.js'

const T = (f) => `/home/test/${f}`, N = (f) => `/site/show/${f}`
const Img = ({ src, alt = '', ...p }) => <img src={T(src)} alt={alt} draggable="false" decoding="async" {...p} />
const arm = (on, c, late) => c + (on ? ' ct-armed' : '') + (on && late ? ' is-late' : '')

// small line icons (Solar Linear), in the colour of the text beside them
const LINES = {
  lock: [12, 0.75, <><path d="M4 11H8C9.41421 11 10.1213 11 10.5607 10.5607C11 10.1213 11 9.41421 11 8C11 6.58579 11 5.87868 10.5607 5.43934C10.1213 5 9.41421 5 8 5H4C2.58579 5 1.87868 5 1.43934 5.43934C1 5.87868 1 6.58579 1 8C1 9.41421 1 10.1213 1.43934 10.5607C1.87868 11 2.58579 11 4 11Z" /><circle cx="6" cy="8" r="1" /><path d="M3 5V4C3 2.34315 4.34315 1 6 1C7.65685 1 9 2.34315 9 4V5" /></>],
  reload: [14, 0.875, <path d="M10.7123 4.69598L10.2998 4.2835C8.47739 2.46106 5.52262 2.46106 3.70017 4.2835C1.87772 6.10595 1.87772 9.06072 3.70017 10.8832C5.52262 12.7056 8.47739 12.7056 10.2998 10.8832C11.3596 9.82335 11.8031 8.3806 11.6303 7.0003M10.7123 2.22111V4.69598H8.23744" />],
  out: [12, 0.75, <path d="M3 9L9 3M9 7.5V3H4.5" />],
  chat: [14, 0.875, <path d="M12.833 7.00033C12.833 10.222 10.2213 12.8337 6.99967 12.8337C6.06653 12.8337 5.18455 12.6146 4.4024 12.225C4.19454 12.1214 3.95697 12.087 3.73265 12.147L2.43413 12.4944C1.87043 12.6453 1.35473 12.1296 1.50555 11.5659L1.85299 10.2674C1.91301 10.043 1.87855 9.80546 1.77503 9.5976C1.38545 8.81545 1.16634 7.93347 1.16634 7.00033C1.16634 3.77866 3.77801 1.16699 6.99967 1.16699C10.2213 1.16699 12.833 3.77866 12.833 7.00033ZM4.66699 6.125H9.33366M4.66699 8.16699H7.87533" />],
  bulb: [12, 0.75, <path d="M5 9.75H7M5.33333 11H6.66667M3.70529 6.84023C2.9347 6.10936 2.50438 5.1492 2.50003 4.15097L2.5 4.10903C2.5 2.40345 4.067 1 6 1C7.933 1 9.5 2.40345 9.5 4.10903L9.49997 4.15097C9.49562 5.1492 9.0653 6.10936 8.29471 6.84023L7.74269 7.35982C7.58781 7.50559 7.5 7.70883 7.5 7.9215C7.5 8.241 7.241 8.5 6.9215 8.5H5.0785C4.759 8.5 4.5 8.241 4.5 7.9215C4.5 7.70883 4.41219 7.50559 4.25731 7.35982L3.70529 6.84023Z" />],
  tick: [14, 0.875, <path d="M4.08 7.53L5.91 9.63L10.5 4.38" />],
  asking: [24, 1.5, <path d="M12 4V6.4M4 12H6.4M17.6 12H20M12 17.6V20" />],
}
const Line = ({ n, className }) => <svg className={className} width={LINES[n][0]} height={LINES[n][0]} viewBox={`0 0 ${LINES[n][0]} ${LINES[n][0]}`} fill="none" stroke="currentColor" strokeWidth={LINES[n][1]} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{LINES[n][2]}</svg>

// a window in the page: its glass, and the right and foot of it dissolving into the page together with its shadow
const Pane = ({ innerRef, className, children }) => (
  <div className="sh-fade"><div ref={innerRef} className={`ct-win sh-win ${className}`}><div className="ct-glass">{children}</div></div></div>
)
const Lifted = ({ play, armed, at, run, x, y, className, children }) => {
  const ref = useBeats(play, (el, beat) => { if (at) beat.to(el, [{ opacity: 0, transform: 'translate3d(0, 24px, 0) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: at }); run?.(el, beat) })
  return <div ref={ref} className={arm(armed, 'ct-lift', at)} style={{ left: x, top: y }}><div className={`ct-card ${className}`}>{children}</div></div>
}
const Corners = () => <><span className="ct-corner is-l" /><span className="ct-corner is-r" /></>

// ---------------------------------------------------------------- An ad: three feeds
const FEEDS = [
  { id: 'jordan', x: 540, y: 64, w: 280, h: 416, r: 44, g: 8, sr: 36, side: [278, 138, 58], photo: 'ad-jordan.jpg', crop: [0.401, 0.124, 0.75, 0.15], box: [104, 330],
    time: [28, 12, 12, 16], island: [90, 10, 84, 20, 10], lens: [160, 16, 8], sig: [196, 16.3, 10.8, 7.4], wifi: [210, 15.8, 10.2, 7.7], bat: [223.5, 16.3, 16.1, 7.4],
    ig: [10, 40, 20, 24], like: [212, 44, 16], msg: [238, 44, 16], av: [8, 74, 24], who: [40, 74, 10, 14, 8, 10], more: [240, 78, 16] },
  { id: 'omar', x: 340, y: 32, w: 324, h: 448, r: 52, g: 10, sr: 42, side: [322, 160, 66], photo: 'ad-omar.jpg', crop: [0.48, 0.168, 0.9, 0.1], box: [116, 380],
    time: [34, 10, 14, 20], island: [104, 8, 96, 24, 12], lens: [184, 16, 8], sig: [230, 16.3, 11.3, 7.4], wifi: [244.7, 15.8, 10.7, 7.7], bat: [258.7, 16.3, 16.8, 7.4],
    ig: [12, 44, 22, 28], like: [240, 48, 20], msg: [272, 48, 20], av: [10, 82, 28], who: [46, 82, 12, 16, 10, 12], more: [276, 88, 16] },
  { id: 'priya', x: 100, y: 0, w: 376, h: 480, r: 60, g: 12, sr: 48, side: [374, 186, 78], photo: 'ad-priya.jpg', crop: [0.62, 0.11, 0.62, 0.38], box: [136, 440],
    time: [40, 16, 16, 20], island: [120, 10, 112, 32, 16], lens: [208, 20, 12], sig: [252, 20.5, 16.7, 11.1], wifi: [273.7, 19.7, 15.8, 11.5], bat: [294.5, 20.5, 24.9, 11.1],
    ig: [14, 52, 26, 32], like: [276, 56, 24], msg: [314, 56, 24], av: [12, 96, 32], who: [52, 94, 14, 20, 12, 16], more: [318, 102, 20], head: 'Swim before the city wakes.' },
]
const box = ([x, y, w, h = w]) => ({ left: x, top: y, width: w, height: h })
function Feed({ f }) {
  const sw = f.w - 2 * f.g, [bt, bh] = f.box, [a, tx, d, ty] = f.crop, [wx, wy, ns, nl, ss, sl] = f.who
  const top = (r) => `${r}px ${r}px 0 0`, text = ([x, y, s, l]) => ({ left: x, top: y, fontSize: s, lineHeight: `${l}px` })
  return (
    <div className={`ct-fp is-${f.id}`} style={{ left: f.x, top: f.y, width: f.w, height: f.h }}>
      <span className="ct-fp-side" style={{ left: f.side[0], top: f.side[1], height: f.side[2] }} />
      <span className="ct-fp-body" style={{ borderRadius: top(f.r) }} />
      <span className="ct-fp-glass" style={{ borderRadius: top(f.r - 2) }} />
      <div className="ct-fp-screen" style={{ left: f.g, top: f.g, width: sw, height: f.h - f.g, borderRadius: top(f.sr) }}>
        <div className="ct-fp-ad" style={{ top: bt, width: sw, height: bh }}>
          <div className="ct-fp-film"><Img src={f.photo} className="ct-fp-photo" style={{ width: sw / a, height: bh / d, left: (-tx * sw) / a, top: (-ty * bh) / d }} /></div>
          {f.head && <p className="ct-fp-head" aria-label={f.head}>{f.head.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span aria-hidden="true">{w}</span></Fragment>)}</p>}
        </div>
        <span className="ct-fp-time" style={text(f.time)}>9:41</span>
        <span className="ct-fp-island" style={{ ...box(f.island), borderRadius: f.island[4] }} />
        <span className="ct-fp-lens" style={box(f.lens)} />
        {[['ig-signal', f.sig], ['ig-wifi', f.wifi], ['ig-battery', f.bat], ['ig-heart', f.like], ['ig-messages', f.msg], ['ig-more', f.more]].map(([n, b]) => <Img key={n} src={`${n}.svg`} className="ct-fp-i sh-ink" style={box(b)} />)}
        <span className="ct-fp-ig" style={text(f.ig)}>Instagram</span>
        <Img src="ad-brand-b.png" className="ct-fp-i ct-fp-av" style={box(f.av)} />
        <span className="ct-fp-who" style={{ left: wx, top: wy }}><b style={{ fontSize: ns, lineHeight: `${nl}px` }}>lido.</b><span style={{ fontSize: ss, lineHeight: `${sl}px` }}>Sponsored</span></span>
      </div>
      <span className="ct-fp-sheen" style={{ left: f.g, top: f.g, width: sw, height: f.h - f.g, borderRadius: top(f.sr) }} />
      {!f.head && <span className="ct-fp-veil" style={{ borderRadius: top(f.r) }} />}
    </div>
  )
}
const runAd = (root, beat) => root.querySelectorAll('.ct-fp-head > span').forEach((w, i) => rise(beat, w, 700 + i * 70, 12, 480))
function AdWindow({ play, armed }) {
  const ref = useBeats(play, runAd)
  return <div className="sh-fade is-ad"><div ref={ref} className={arm(armed, 'ct-ad')} aria-label="Three versions of a lido. swim ad in Instagram feeds" role="img">{FEEDS.map((f) => <Feed key={f.id} f={f} />)}</div></div>
}
const AdLift = (p) => (
  <Lifted {...p} at={1500} x={356} y={376} className="ct-card-priya">
    <Img src="avatar-priya.png" className="ct-av28" />
    <span className="ct-who"><b>Priya</b><span className="ct-dim">Version B at post 6</span></span>
    <span className="ct-tag is-green">Tapped Sign up</span>
  </Lifted>
)

// ---------------------------------------------------------------- A message: asking two groups a follow-up
const Sender = ({ name = 'Planetarium', when, you }) => <p className={`ct-sender${you ? ' is-you' : ''}`}>{!you && <span className="ct-mk"><Mark s={20} /></span>}<b>{name}</b><span className="ct-faint">{when}</span></p>
const QUESTION = 'What would make “Save $200” believable?'
const runMessage = (root, beat) => {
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
    else beat.later(() => { bubble.classList.remove('is-typing'); rise(beat, reply, 0, 8) }, 240)
  }
  beat.later(key, 1000)
}
const Ans = ({ face, who, note, children }) => <div className="ct-ans"><Img src={face} className="ct-av24" /><div><p className="ct-ans-h"><b>{who}</b><span className="ct-dim">{note}</span></p>{children}</div></div>
function MessageWindow({ play, armed }) {
  const ref = useBeats(play, runMessage)
  return (
    <Pane innerRef={ref} className={arm(armed, 'ct-win-dark ct-win-msg')}>
      <Corners />
      <div className="ct-chat">
        <div className="ct-msg">
          <Sender when="Oct 22" />
          <p className="ct-state"><Line n="tick" className="sh-ok" /><b>2 groups answered</b><span className="ct-dim">V3 needs to show how, V2 needs a word other than “salary”</span></p>
          <div className="ct-answers">
            <Ans face="face-men-2534.png" who="Men 25 to 34" note="V3 wins here"><p className="ct-ans-q">“$200 sounds real. I’d try it if it showed me how.”</p></Ans>
            <Ans face="face-women-1824.png" who="Women 18 to 24" note="V2 wins here"><p className="ct-ans-q">“I do wonder where it went. But I don’t get a salary, I get shifts.”</p></Ans>
          </div>
          <span className="ct-read">Read them in full<Line n="out" /></span>
        </div>
        <div className="ct-msg is-you">
          <Sender name="You" when="Now" you />
          <p className="ct-bubble"><span className="ct-bubble-t">{QUESTION}</span><span className="ct-caret" aria-hidden="true" /></p>
        </div>
        <div className="ct-msg is-reply">
          <Sender when="Now" />
          <p className="ct-state"><Line n="asking" className="ct-i14" /><b className="ct-dim">Asking 2 groups</b><span className="ct-faint">0 of 2 answered</span></p>
          <div className="ct-answers">
            <Ans face="face-men-2534.png" who="Men 25 to 34" note="writing an answer"><span className="ct-skel is-live" style={{ width: 472 }} /><span className="ct-skel is-live" style={{ width: 296 }} /></Ans>
            <Ans face="face-women-2534.png" who="Women 25 to 34" note="waiting"><span className="ct-skel is-faint" style={{ width: 472 }} /><span className="ct-skel is-faint" style={{ width: 296 }} /></Ans>
          </div>
        </div>
      </div>
    </Pane>
  )
}
const Pick = ({ title, rows }) => (
  <div className="ct-pick-col">
    <p className="ct-dim">{title}</p>
    <div className="ct-pick-rows">
      {rows.map(([face, label, on]) => (
        <p key={label} className={`ct-pick${on ? ' is-on' : ''}`}>
          {on ? <svg className="ct-box" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect width="16" height="16" rx="4" /><path d="M4 8L6.8 10.8L12 5.2" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg> : <span className="ct-box is-off" />}
          <Img src={face} className="ct-av20" /><span>{label}</span>
        </p>
      ))}
    </div>
  </div>
)
const MessageLift = (p) => (
  <Lifted {...p} x={550} y={406} className="ct-card-pick">
    <Pick title="Men" rows={[['pick-men-1824.png', '18 to 24', false], ['pick-men-2534.png', '25 to 34', true]]} />
    <Pick title="Women" rows={[['pick-women-1824.png', '18 to 24', false], ['pick-women-2534.png', '25 to 34', true]]} />
  </Lifted>
)

// ---------------------------------------------------------------- A concept and A statement: groups answering, live
const Sky = ({ dark, title, n, of, left }) => (
  <>
    <img className="sh-sky" src={N(dark ? 'sky-d.webp' : 'sky-l.webp')} alt="" width="680" height="356" decoding="async" />
    <svg className="sh-floor" width="680" height="472" aria-hidden="true"><defs><linearGradient id="sh-ring" x1="0" y1="0" x2="0" y2="1"><stop className="is-0" offset="0.02" /><stop className="is-1" offset="0.3" /><stop className="is-2" offset="0.64" /><stop className="is-3" offset="1" /></linearGradient></defs>
      <ellipse cx="300" cy="242" rx="320" ry="110" fill="none" stroke="url(#sh-ring)" strokeWidth="2" strokeDasharray="2 10" />
      {[[180, 344, 0.25], [460, 338, 0.31], [582, 294, 0.88], [22, 188, 1], [180, 140, 0.88]].map(([x, y, o]) => <circle key={y} cx={x} cy={y} r="1" opacity={o} />)}
    </svg>
    <div className="ct-status">
      <p className="ct-big">{title}</p>
      <div className="ct-meta"><span className="ct-meta-n"><b><span className="ct-n">{n}</span> of {of}</b><span className="ct-dim">answers in</span></span><span className="ct-tag is-blue">{left}</span></div>
    </div>
  </>
)
const Notes = ({ title, count, rows }) => (
  <>
    <p className="ct-chead"><b>{title}</b><span className="ct-dim">{count}</span></p>
    <div className="ct-notes">
      {rows.map((n) => (
        <div key={n.who} className="ct-note">
          <img src={n.face} alt="" className="ct-av32" draggable="false" />
          <div className="ct-note-b"><p className="ct-note-h"><span>{n.who}</span>{n.tag && <span className={`ct-tag ${n.tone}`}>{n.tag}</span>}</p><p className="ct-note-t">{n.text}</p></div>
        </div>
      ))}
    </div>
  </>
)
// the run is still going: the count climbs as the window lands. The first comment rides in on its card, so the card is
// never seen empty, and the next one joins it
const runComments = (el, beat) => el.querySelectorAll('.ct-note').forEach((n, i) => i && rise(beat, n, 900 + i * 320, 12))

const CLAIMS = ['Soup dumplings from local chefs.', 'A box of 24 arrives every two weeks.', 'Steams from frozen in 8 minutes.', 'Skip or cancel any time from the app.', 'Made for busy people who order takeout.']
const runConcept = (root, beat) => { climb(beat, root.querySelector('.ct-n'), 168, 700, 1400); beat.to(root.querySelector('.sh-mark'), [{ opacity: 0, transform: 'scaleX(0.92)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 620 }) }
function ConceptWindow({ play, armed, dark }) {
  const ref = useBeats(play, runConcept)
  return (
    <Pane innerRef={ref} className={arm(armed, 'ct-win-dark ct-win-concept')}>
      <Sky dark={dark} title="Only 1 in 4 would try it for sure" n={216} of={288} left="About 2 min left" /><Corners />
      <div className="ct-idea">
        <p className="ct-idea-t">Dumpling Club</p>
        <div className="ct-claims">{CLAIMS.map((c, i) => <p key={c} className={`ct-claim${i === 1 ? ' is-on' : ''}`}>{i === 1 && <i className="sh-mark" />}<span>{c}</span></p>)}</div>
      </div>
    </Pane>
  )
}
const ConceptLift = (p) => (
  <Lifted {...p} run={runComments} x={480} y={228} className="ct-card-concept">
    <Notes title="On “every two weeks”" count="2 groups answered" rows={[
      { face: T('face-mukbang.png'), who: 'Mukbang fans', tag: 'Definitely', tone: 'is-teal', text: '24 dumplings is one sitting for me, so every two weeks is honestly not\u00a0enough.' },
      { face: T('face-restaurant.png'), who: 'Restaurant fans', tag: 'Not for them', tone: 'is-orange', text: '$28 for 24 dumplings is like two takeout orders anyway, but I don’t need another subscription eating my money every\u00a0two\u00a0weeks.' },
    ]} />
  </Lifted>
)

const VOICE = ['Stop hiring humans.', 'Relay answers every customer,', 'books every appointment', 'and never asks for a raise.', '$49 a month.', 'Your next hire isn’t human.']
const runStatement = (root, beat) => climb(beat, root.querySelector('.ct-n'), 118, 700, 1400)
function StatementWindow({ play, armed, dark }) {
  const ref = useBeats(play, runStatement)
  return (
    <Pane innerRef={ref} className={arm(armed, 'ct-win-dark ct-win-concept')}>
      <Sky dark={dark} title="Most aren’t OK with it in their feed" n={154} of={462} left="About a minute left" /><Corners />
      <div className="ct-idea sh-post">
        <p className="sh-by"><b>Relay</b><span className="ct-dim">Sponsored</span></p>
        <div className="sh-still"><img src={N('relay.webp')} alt="" width="288" height="180" decoding="async" /><span>0:15</span></div>
        <div className="sh-voice"><p className="ct-dim">Voiceover</p>{VOICE.map((v) => <p key={v}>{v}</p>)}</div>
      </div>
    </Pane>
  )
}
const StatementLift = (p) => (
  <Lifted {...p} run={runComments} x={480} y={228} className="ct-card-concept">
    <Notes title="Comments" count="from 11 groups" rows={[
      { face: N('salon.webp'), who: 'Salon worker skits', tag: 'It offends me', tone: 'is-orange', text: 'It’s gross and honestly mean.' },
      { face: N('politics.webp'), who: 'Politics and current events', text: 'That’s cold, like my job is just a cost to\u00a0be\u00a0cut.' },
    ]} />
  </Lifted>
)

// ---------------------------------------------------------------- A price: the summary
// The answers sweep round the ring from the top while the figures climb on the same clock; then the first thing to do lifts out.
const arc = (a, b, r = 108) => { const p = (d) => { const t = (d - 90) * Math.PI / 180; return `${(120 + r * Math.cos(t)).toFixed(2)} ${(120 + r * Math.sin(t)).toFixed(2)}` }; return `M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}` }
const YES = arc(1.2, 74.4), NO = arc(76.8, 358.8)
// the figures are true from the first frame, only the ring draws
const runPrice = (root, beat) => {
  root.querySelectorAll('.sh-arc').forEach((g) => { const no = g.classList.contains('is-no'); g.querySelectorAll('path').forEach((a) => beat.to(a, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: no ? 900 : 420, delay: no ? 600 : 280, easing: no ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.45, 0.2, 0.7, 0.8)' })) })
}
const Ring = () => (
  <svg className="sh-ring" width="240" height="240" viewBox="0 0 240 240" aria-hidden="true">
    <defs>
      <linearGradient id="sh-yes" gradientUnits="userSpaceOnUse" x1="123" y1="240" x2="214" y2="45"><stop stopColor="#00d491" stopOpacity="0.5" /><stop offset="0.45" stopColor="#00d491" stopOpacity="0.85" /><stop offset="0.8" stopColor="#00d491" /><stop offset="1" stopColor="#4de0b2" /></linearGradient>
      <linearGradient id="sh-no" gradientUnits="userSpaceOnUse" x1="189" y1="152.500" x2="42.600" y2="126.700"><stop stopColor="#ff9954" stopOpacity="0.5" /><stop offset="0.45" stopColor="#ff9954" stopOpacity="0.85" /><stop offset="0.8" stopColor="#ff9954" /><stop offset="1" stopColor="#ffb887" /></linearGradient>
    </defs>
    <circle className="sh-ground" cx="120" cy="120" r="108" />
    {[['yes', YES], ['no', NO]].map(([k, d]) => <g key={k} className={`sh-arc is-${k}`}>{[56, 52, 48, 44, 40, 36, 32, 28].map((w) => <path key={w} className="is-halo" d={d} strokeWidth={w} pathLength="1" />)}<path d={d} strokeWidth="24" stroke={`url(#sh-${k})`} pathLength="1" /></g>)}
  </svg>
)
const Will = ({ tone, tag, n, who }) => <div><p className="ct-will-h"><span className={`ct-tag ${tone}`}>{tag}</span><span className="sh-pct"><span>{n}</span><span className="ct-dim">would pay</span></span></p><p className="ct-will-t">{who}</p></div>
const Said = ({ k, label, n, range }) => <div><p className="ct-leg-h"><span className={`ct-sw is-${k}`} /><b>{label}</b></p><p className="ct-leg-v"><span><span className="ct-n">{n}</span>%</span><span className="ct-dim">{range}</span></p></div>
function PriceWindow({ play, armed }) {
  const ref = useBeats(play, runPrice)
  return (
    <Pane innerRef={ref} className={arm(armed, 'ct-win-dark ct-win-price')}>
      <Corners />
      <div className="ct-sum">
        <p className="ct-asked"><span className="ct-dim"><Line n="chat" /><b>Asked</b></span><span>Would you pay $150 a month for a coworking membership?</span><span className="ct-dim">and 7 more</span></p>
        <p className="ct-big ct-big-price">Price decides it, and $150 is too much for 4 in&nbsp;5.</p>
        <div className="ct-legend"><Said k="no" label="No" n={79} range="77 to 83" /><Said k="yes" label="Yes" n={21} range="18 to 23" /></div>
        <div className="ct-willing"><Will tone="is-green" tag="Most willing" n="31%" who="Women into entrepreneur motivation and self-employment" /><Will tone="is-orange" tag="Least willing" n="7%" who="Women into work-from-home job leads" /></div>
      </div>
      <div className="ct-donut" role="img" aria-label="21% would pay $150, 79% would not"><Ring /><p className="ct-donut-c"><b><span className="ct-n">21</span>%</b><span className="ct-dim">would pay $150</span></p></div>
      <div className="sh-next">
        <span className="ct-tag"><Line n="bulb" />Next up</span>
        <p>Test a cheaper desk that’s quiet&nbsp;for&nbsp;calls.</p>
        <p className="ct-dim">26% put quiet for calls first (Q2), and in the follow-up every group named $20 to $100 a month. Ask the same 6&nbsp;groups.</p>
      </div>
    </Pane>
  )
}
function PriceLift({ play, armed, dark }) {
  const ref = useBeats(play, (el, beat) => beat.to(el, [{ opacity: 0, transform: 'translate3d(0, 24px, 0) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 1700 }))
  return (
    <div ref={ref} className={arm(armed, 'ct-lift', true)} style={{ left: 436, top: 358 }}>
      <div className="ct-first">
        {dark ? (
          <span className="ct-first-art" aria-hidden="true">
            <Img src="blue-wash.svg" className="ct-glowimg" style={{ left: 84, top: -110, width: 448, height: 256 }} />
            <Img src="hotspot.svg" className="ct-glowimg" style={{ left: 218, top: -46, width: 192, height: 128 }} />
            <span className="ct-first-sheen" /><Img src="mark-glass.webp" className="ct-glowimg ct-first-mark" />
          </span>
        ) : <img className="sh-brand" src={N('brand-l.webp')} alt="" width="384" height="160" decoding="async" />}
        <span className="ct-tag is-first"><Line n="bulb" />Do this first</span>
        <div className="ct-first-t">
          <p>Add “use your remote work stipend” to&nbsp;the&nbsp;pitch.</p>
          <p className="ct-dim">58% say it’s only worth it if an employer pays, and 79% won’t pay $150 themselves. A stipend line answers&nbsp;both.</p>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- A page: the replay of one visit
// The visitor's cursor goes from step to step, each mark lands as it arrives, and step 4's note lifts out at the end.
const MARKS = [[176, 83], [194, 147], [252, 208], [408, 208]], WALK = [700, 760, 1240, 1300, 1780, 1840, 2320]
const runPage = (root, beat) => {
  const at = (k) => `translate(${MARKS[k][0] - MARKS[3][0]}px, ${MARKS[k][1] - MARKS[3][1]}px)`, end = WALK[6], o = (ms) => ms / end
  beat.to(root.querySelector('.ct-cursor'), [
    { transform: at(0), offset: 0 }, { transform: at(0), offset: o(WALK[1]), easing: TRAVEL }, { transform: at(1), offset: o(WALK[2]) },
    { transform: at(1), offset: o(WALK[3]), easing: TRAVEL }, { transform: at(2), offset: o(WALK[4]) },
    { transform: at(2), offset: o(WALK[5]), easing: TRAVEL }, { transform: 'none', offset: 1 },
  ], { duration: end, easing: 'linear' })
  beat.to(root.querySelector('.ct-strace'), [{ opacity: 0 }, { opacity: 0, offset: o(WALK[1]) }, { opacity: 1 }], { duration: end, easing: 'linear' })
  root.querySelectorAll('.ct-mark').forEach((m, k) => beat.to(m, [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: [WALK[0], WALK[2], WALK[4], WALK[6]][k] }))
}
function PageWindow({ play, armed }) {
  const ref = useBeats(play, runPage)
  return (
    <Pane innerRef={ref} className={arm(armed, 'ct-win-web')}>
      <div className="ct-bar"><Img className="ct-traffic" src="traffic.svg" /><div className="ct-url"><Line n="lock" /><span>studiomaydit.com</span><Line n="reload" className="ct-reload" /></div></div>
      <div className="ct-screen">
        <div className="ct-vp">
          <div className="ct-snav"><span className="ct-slinks"><span>Portfolio</span><span>Services</span></span><Img src="web-logo.png" className="ct-slogo" /><span className="ct-sbtn">Book intro call</span></div>
          <div className="ct-shero">
            <p className="ct-srate">5.0 rated on Clutch by tech companies</p>
            <p className="ct-shead">Design that makes tech companies easy to understand</p>
            <p className="ct-sbody">We make your website and product clear, so you win more customers and investor interest.</p>
            <div className="ct-sbtns"><span className="ct-sbtn is-big">Book intro call</span><span className="ct-slink">View work</span></div>
          </div>
          <div className="ct-sdark"><p>Taste is the moat.</p></div>
          <Img src="web-trace.svg" className="ct-strace" />
          {MARKS.map(([x, y], i) => <span key={i} className="ct-mark" style={{ left: x, top: y }}>{i + 1}</span>)}
          <span className="ct-cursor"><Img src="pointer.webp" className="ct-pointer" /><Img src="face-dev.png" className="ct-cface" /></span>
        </div>
      </div>
    </Pane>
  )
}
const PageLift = (p) => (
  <Lifted {...p} at={2320} x={492} y={360} className="ct-card-web">
    <div className="ct-crow"><Img src="avatar-dev.png" className="ct-av20" /><span className="ct-ctext">Looked for a price on Work</span><span className="ct-dim">0:41</span></div>
    <p className="ct-quote">“Looked for a price and found only Book&nbsp;intro&nbsp;call.”</p>
    <p className="ct-dim">Hovered Book intro call twice</p>
  </Lifted>
)

export const SHOWS = { ad: [AdWindow, AdLift], message: [MessageWindow, MessageLift], concept: [ConceptWindow, ConceptLift], price: [PriceWindow, PriceLift], page: [PageWindow, PageLift], statement: [StatementWindow, StatementLift] }
