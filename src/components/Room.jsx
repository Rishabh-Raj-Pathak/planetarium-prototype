/* "The room": the final ask and the footer (Figma 1232:901, 1440 x 1328; states 1240:901).

   The stars above become a crowd seated round the hero's prompt box. Type what you're about to launch and the
   audience that talks about it lights up and leans in (each of the six blocks between the aisles is one live
   audience); ask, and a wave runs out through them, then the hand-off to start free.

   Why (CRO + UX laws, Figma note 1245:910):
   - the page ends on the product, not a link list: the visitor tries the box before they leave (paradox of the
     active user, #1 one clear action)
   - the room answers within 160 ms of the word that matched (Doherty), and the ask gets a peak and an end: the wave,
     then "Your question is saved." with the next step (peak-end, goal gradient)
   - chips start the empty box; hovering one previews its full ask in the input (Sid: suggestion chips preview on
     hover), and each lights a different audience, so the mechanic teaches itself
   - free-test terms sit next to the ask they apply to (#7 risk reversal next to the CTA)

   Copy: heading, subhead and chips from the Figma frame; the free test and footer from the live site (Dec 11). The
   chips' full asks are example questions, written to light three different audiences. */

import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import FrameSky from './FrameSky.jsx'
import TypeMenu from './TypeMenu.jsx'
import { AUDIENCES, PILE, still } from './audiencesData.js'
import { CH, CY0, BLOCK_OF, TINT, W, buildSeats, drawRoom, faceSpots, makeSprites } from './roomCrowd.js'
import './room.css'

const cx = (...a) => a.filter(Boolean).join(' ')
const SITE = 'https://askplanetarium.com'

// the Figma frame's sky (1232:902): page density above, thickening into the back rows, a few under the footer
const STARS = [[271,33,0.7],[567,285,0.2],[19,277,0.2],[885,273,0.2],[1429,3,0.7],[991,277,0.2],[1047,363,0.4],[1141,185,0.4],[411,131,0.2],[645,221,0.4],[1169,313,0.2],[539,369,0.4],[723,201,0.2],[167,195,0.2],[487,327,0.7],[939,117,0.2],[235,229,0.7],[85,91,0.2],[551,219,0.2],[925,19,0.2],[725,303,0.4],[271,7,0.2],[171,143,0.2],[773,217,0.7],[505,347,0.4],[273,231,0.2],[887,5,0.2],[309,117,0.4],[807,63,0.2],[721,111,0.2],[657,381,0.2],[879,385,0.2],[687,431,0.2],[1183,455,0.2],[905,379,0.2],[49,423,0.4],[457,439,0.2],[1291,433,0.2],[365,459,0.4],[1175,447,0.4],[1059,443,0.4],[1071,441,0.2],[111,393,0.2],[1299,429,0.2],[523,461,0.2],[291,397,0.2],[1429,403,0.2],[685,377,0.2],[1429,431,0.4],[1039,459,0.2],[501,443,0.2],[225,425,0.2],[1063,1037,0.2],[1155,1095,0.2],[483,1057,0.2],[135,1203,0.2],[1355,1053,0.2],[1305,1061,0.2],[1117,1081,0.2],[445,1121,0.2]]

// chip label (Figma) and the full ask it starts (lights home, gym and side in turn)
const CHIPS = [
  { label: 'Two homepage headlines', ask: 'Which of our two homepage headlines gets freelancers to sign up?' },
  { label: 'Black Friday ad or full price', ask: 'Should we run the Black Friday ad or keep full price for gym members?' },
  { label: 'Which ad stops the scroll', ask: 'Which ad stops the scroll for people who cook dinner at home?' },
]

// where each block's group and its label float: above the block, the label on the side toward the middle
// (family is Figma state 2's 532, 372; the rest follow each block's lit seats)
const ANCHOR = {
  skin: { x: 144, y: 484, side: 'left' }, home: { x: 256, y: 372, side: 'left' }, family: { x: 532, y: 372, side: 'left' },
  gym: { x: 828, y: 372, side: 'right' }, side: { x: 1104, y: 372, side: 'right' }, global: { x: 1216, y: 484, side: 'right' },
}

// footer: every link from the live footer (askplanetarium.com, Dec 11)
const COLUMNS = [
  { title: 'Product', links: [['Product', '/platform'], ['Accuracy', '/accuracy'], ['Pricing', '/pricing'], ['Compare', '/compare'],
    // [NEED: Sid / Zac] no live Alternatives page (askplanetarium.com/alternatives is a 404); Compare covers it for now
    ['Alternatives', '/compare']] },
  { title: 'Resources', links: [['Resources', '/resources'], ['Blog', '/resources#notes'], ['Docs', '/docs'], ['API', '/docs/api'], ['Changelog', '/changelog']] },
  { title: 'Company', links: [['About', '/about'], ['Partnerships', '/partners'], ['Contact', '/contact']] },
  { title: 'Legal', links: [['Privacy', '/legal/privacy'], ['Terms', '/legal/terms'], ['Security', 'https://www.socialintelligencelabs.com/security'], ['Cookies', '/legal/cookies'], ['Data ethics', '/legal/ethics']] },
]
const href = (p) => (p.startsWith('http') ? p : SITE + p)

/* Which audience a prompt is about: whole words against each audience's keys (a plural counts), most hits wins,
   a tie goes to the one named first. Nothing matched: no one is picked and the whole room stays ready. */
function matchAudience(text) {
  const words = text.toLowerCase().match(/[a-z]+/g)
  if (!words) return null
  let best = null, bestHits = 0, bestAt = Infinity
  for (const a of AUDIENCES) {
    let hits = 0, at = Infinity
    words.forEach((w, i) => {
      // a plural either way, but only for words of 4+ letters ("new" isn't "news")
      if (a.keys.some((k) => w === k || w === `${k}s` || (w.length >= 4 && `${w}s` === k))) { hits++; at = Math.min(at, i) }
    })
    if (hits > bestHits || (hits && hits === bestHits && at < bestAt)) { best = a; bestHits = hits; bestAt = at }
  }
  return best
}

const ease = (t) => 1 - (1 - t) ** 3 // --ease-out's feel for the light, in JS
const LIGHT_MS = 160
const WAVE_MS = 16 * 34 + 300 // the last row's 300 ms, starting 34 ms after the one before

function Room({ onAsk }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const facesRef = useRef([])
  const inputRef = useRef(null)
  const arrowRef = useRef(null)
  const fileRef = useRef(null)
  const typeRef = useRef(null)
  const typingRun = useRef(0)
  const [fit, setFit] = useState({ z: 1, stack: false })
  const [text, setText] = useState('')
  const [preview, setPreview] = useState(null) // the chip under the pointer: its ask shows in the empty input
  const [focused, setFocused] = useState(false)
  const [asked, setAsked] = useState(false)
  const [sending, setSending] = useState(false)
  const sendTimer = useRef(0)
  const [file, setFile] = useState(null)
  const [type, setType] = useState('Website')
  const [menuOpen, setMenuOpen] = useState(false)
  const [cards, setCards] = useState([]) // the lit group's label, and the one leaving: [{ id, out }]
  const [isStill] = useState(still)

  const match = matchAudience(text)
  const hoverMatch = !text && preview != null ? matchAudience(CHIPS[preview].ask) : null
  const ready = text.trim().length > 0
  const [faces] = useState(faceSpots)

  // the frame zooms to the column under 1440, and stacks on narrow screens (the FAQ's rule)
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth
      const stack = w <= 1000
      const z = stack ? 1 : Math.min(1, w / W)
      setFit((f) => (Math.abs(f.z - z) < 0.0005 && f.stack === stack ? f : { z, stack }))
      el.style.setProperty('--rz', (Math.min(w, W) / W).toFixed(4))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [])

  // stacked, the question wraps: the box grows with it (one line at full width, like the hero)
  useLayoutEffect(() => {
    const ta = inputRef.current
    if (!ta) return
    ta.style.height = ''
    if (fit.stack) ta.style.height = `${ta.scrollHeight}px`
  }, [text, fit.stack]) // not the hover preview: a box that grows under a chip moves the chip away from the tap

  /* ------------------------------------------------------------------------------------------- the room's loop */
  // One frame loop while the section is on screen: it reads the scroll (arrival), steps the light and the wave, and
  // draws only when something changed. React state reaches it through `want`.
  const want = useRef({ lit: -1, preview: -1, asked: -1, askAt: 0, rev: 0, kick: null })
  useEffect(() => {
    const root = rootRef.current, cv = canvasRef.current
    if (!root || !cv) return
    const sc = root.closest('.hm-root') || document.scrollingElement
    const S = buildSeats()
    const spr = makeSprites()
    const ctx = cv.getContext('2d')
    let dpr = 0
    const size = () => {
      const zoom = fit.stack ? Math.min(1, root.clientWidth / W) : fit.z
      const d = Math.min(2, window.devicePixelRatio || 1) * Math.max(0.5, zoom)
      if (d === dpr) return
      dpr = d
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(CH * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, -CY0 * dpr)
    }
    size()

    // per block: where its light is, where it's going, from where and since when (an interruptible tween)
    const lit = new Float32Array(6), from = new Float32Array(6), to = new Float32Array(6), at = new Float64Array(6)
    let dim = 0, dimFrom = 0, dimTo = 0, dimAt = 0
    const st = { P: 0, lit, dim: 0, wave: null }
    const wave = { t: 0, block: -1 }
    let lastKey = '', raf = 0, on = false, lastRev = -1, settle = true

    const arrival = () => {
      if (isStill || fit.stack) return 1
      const r = root.getBoundingClientRect()
      const sr = sc === document.scrollingElement ? { top: 0 } : sc.getBoundingClientRect()
      const vh = sc === document.scrollingElement ? window.innerHeight : sc.clientHeight
      const z = fit.z, top = r.top - sr.top
      // starts as the back rows (stage 440) come up the screen, done when the box's top is 62% down it
      const s = top + 440 * z
      return Math.min(1, Math.max(0, (vh - s) / (0.38 * vh + 212 * z)))
    }

    const frame = (now) => {
      raf = on ? requestAnimationFrame(frame) : 0
      const w = want.current
      if (w.rev !== lastRev) {
        lastRev = w.rev
        // aim each block's light: the match full, a hovered chip's audience at 40%, the rest off
        for (let b = 0; b < 6; b++) {
          const target = b === w.lit ? 1 : b === w.preview ? 0.4 : 0
          if (target !== to[b]) { from[b] = lit[b]; to[b] = target; at[b] = now }
        }
        const dTarget = w.lit >= 0 ? 1 : w.preview >= 0 ? 0.4 : 0
        if (dTarget !== dimTo) { dimFrom = dim; dimTo = dTarget; dimAt = now }
      }
      let moving = false
      const ms = isStill ? 200 : LIGHT_MS
      for (let b = 0; b < 6; b++) {
        if (lit[b] === to[b]) continue
        const t = Math.min(1, (now - at[b]) / ms)
        lit[b] = t >= 1 ? to[b] : from[b] + (to[b] - from[b]) * ease(t)
        moving = true
      }
      if (dim !== dimTo) {
        const t = Math.min(1, (now - dimAt) / ms)
        dim = t >= 1 ? dimTo : dimFrom + (dimTo - dimFrom) * ease(t)
        moving = true
      }
      st.dim = dim
      st.wave = null
      if (!isStill && w.asked >= 0 && now - w.askAt < WAVE_MS) {
        wave.t = now - w.askAt
        wave.block = w.asked
        st.wave = wave
        moving = true
      }
      const P = arrival()
      const key = `${P.toFixed(4)}`
      if (!moving && key === lastKey && !settle) return
      settle = moving // one more frame after anything moved, to draw it at rest
      lastKey = key
      st.P = P
      size()
      drawRoom(ctx, S, spr, st)
      // the faces arrive with their rows and step back when another block is lit
      for (let i = 0; i < faces.length; i++) {
        const f = faces[i], el = facesRef.current[i]
        if (!el) continue
        const t0 = ((16 - f.row) / 16) * 0.6 + 0.15
        const u = Math.min(1, Math.max(0, (P - t0) / 0.1))
        const v = lit[f.block]
        const o = (f.base + (1 - f.base) * v) * (1 - (1 - 0.32 / f.base) * dim * (1 - v))
        el.style.opacity = (o * u).toFixed(3)
        el.style.transform = u < 1 ? `translate3d(0, ${(-(1 - u * u * u) * 60).toFixed(2)}px, 0)` : ''
      }
    }
    want.current.kick = () => { if (on && !raf) raf = requestAnimationFrame(frame) }
    const io = new IntersectionObserver((es) => {
      on = es[es.length - 1].isIntersecting
      if (on && !raf) raf = requestAnimationFrame(frame)
    })
    io.observe(root)
    return () => { io.disconnect(); on = false; cancelAnimationFrame(raf) }
  }, [fit.z, fit.stack, isStill, faces])

  // hand React's state to the loop
  useEffect(() => {
    const w = want.current
    w.lit = match ? BLOCK_OF[match.id] : -1
    w.preview = hoverMatch ? BLOCK_OF[hoverMatch.id] : -1
    w.rev++
    w.kick?.()
  }, [match?.id, hoverMatch?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // the lit group's label: the new one grows in, the one it replaces leaves (shorter, accelerating)
  const litId = match?.id || null
  const [cardFor, setCardFor] = useState(null)
  if (cardFor !== litId) {
    setCardFor(litId)
    const keep = cards.filter((c) => !c.out && c.id !== litId).map((c) => ({ ...c, out: true }))
    setCards(litId ? [...keep, { id: litId, out: false }] : keep)
  }
  useEffect(() => {
    if (!cards.some((c) => c.out)) return
    const t = setTimeout(() => setCards((cs) => cs.filter((c) => !c.out)), 180)
    return () => clearTimeout(t)
  }, [cards])

  /* ------------------------------------------------------------------------------------------------ the box */
  const write = (v) => { typingRun.current++; setText(v); if (asked) setAsked(false) }

  // a chip types its ask into the box (the audience lights as its word lands); any key or click takes over
  const typeChip = (i) => {
    const ask = CHIPS[i].ask
    const run = ++typingRun.current
    setPreview(null)
    setAsked(false)
    inputRef.current?.focus()
    if (isStill) { setText(ask); return }
    let n = 0
    const step = () => {
      if (typingRun.current !== run) return
      n = Math.min(ask.length, n + 2)
      setText(ask.slice(0, n))
      if (n < ask.length) setTimeout(step, 24)
    }
    step()
  }

  const send = () => {
    if (!ready) return
    typingRun.current++
    const el = arrowRef.current
    if (el && !isStill) {
      // the hero's send: the arrow leaves upward and a fresh one rises back in
      el.animate(
        [
          { transform: 'none', opacity: 1, offset: 0, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
          { transform: 'translate3d(0,-16px,0)', opacity: 0, offset: 0.4 },
          { transform: 'translate3d(0,12px,0)', opacity: 0, offset: 0.41, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          { transform: 'none', opacity: 1, offset: 1 },
        ],
        { duration: 460 },
      )
    }
    // keep the question for the product's first screen (the hand-off says it's saved)
    try { sessionStorage.setItem('pl-room-question', text.trim()) } catch { /* private mode */ }
    const w = want.current
    w.asked = match ? BLOCK_OF[match.id] : -1
    w.askAt = performance.now()
    w.rev++
    w.kick?.()
    setAsked(true)
    setSending(true)
    clearTimeout(sendTimer.current)
    sendTimer.current = setTimeout(() => setSending(false), 460)
  }

  const start = () => onAsk?.(text.trim())

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  // the test type menu: opens under its button, closes on a pick, outside click or Escape
  useEffect(() => {
    if (!menuOpen) return
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !typeRef.current?.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close) }
  }, [menuOpen])
  const onMenuClick = (e) => {
    const label = e.target.closest('.pl-menu > div')?.querySelector('p')?.textContent?.trim()
    if (label) { setType(label); setMenuOpen(false) }
  }

  const placeholder = preview != null && !text ? CHIPS[preview].ask : 'What are you about to launch?'
  const pick = match || null

  const box = (
    <>
      <div className="hm-bezel rm-bezel" aria-hidden />
      <div className={cx('hm-box rm-box', focused && 'is-focus', sending && 'is-sending', preview != null && !text && 'is-preview')}>
        <div className="hm-input" onPointerDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); inputRef.current?.focus() } }}>
          <textarea
            ref={inputRef}
            rows={1}
            value={text}
            spellCheck={false}
            aria-label="What are you about to launch?"
            placeholder={placeholder}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => write(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <div className="hm-actions">
            <div className="hm-tools">
              <button type="button" className={cx('hm-attach pl-btn', file && 'is-on')} title={file ? file.name : 'Attach'} aria-label="Attach" onClick={() => fileRef.current?.click()}>
                <img alt="" src="/home/icons/paperclip.svg" />
              </button>
              <input ref={fileRef} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile({ name: f.name }) }} />
              <div ref={typeRef} className="rm-typewrap">
                <button type="button" className={cx('hm-type pl-btn', menuOpen && 'is-open')} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
                  <span className="hm-muted">Test</span>
                  <span key={type} className="hm-swap">{type}</span>
                  <img alt="" src="/home/icons/chevron.svg" />
                </button>
                {menuOpen && (
                  <div className="rm-menu hm-menu pl-menu-pos">
                    <TypeMenu onMenuClick={onMenuClick} />
                  </div>
                )}
              </div>
            </div>
            <div className="hm-send-group">
              <button type="button" className="hm-send pl-btn" disabled={!ready} onClick={send} aria-label="Ask">
                <img ref={arrowRef} alt="" src="/home/icons/arrow-up.svg" />
              </button>
            </div>
          </div>
        </div>
        <button type="button" className="hm-audience rm-audience" onClick={start}>
          {pick ? (
            <span key={pick.id} className="hm-aud-left rm-swap">
              <span className="rm-rec"><img alt="" src="/home/icons/planetarium-mark-14.svg" />Recommended</span>
              <span className="hm-aud-label">
                <span className="hm-aud-groups">{pick.name}</span>
                <span className="hm-muted hm-aud-status">{pick.count} people</span>
              </span>
            </span>
          ) : (
            <span key="all" className="hm-aud-left rm-swap">
              <span className="rm-faces" aria-hidden>
                {[1, 2, 3, 4].map((n) => <img key={n} alt="" src={`/home/faces/bar-${n}.png`} />)}
              </span>
              <span className="hm-aud-label">
                <span className="hm-aud-groups">12 audience groups</span>
                <span className="hm-muted hm-aud-status">ready to answer</span>
              </span>
            </span>
          )}
          <span className="hm-pick">
            <span>Pick audience</span>
            <img alt="" src="/home/icons/chevron.svg" />
          </span>
        </button>
        {/* the box's top edge catches the stage light (Figma `attention: edge light` + its 3px blurred copy) */}
        <span className="rm-edge" aria-hidden />
        <span className="rm-edge rm-edge-soft" aria-hidden />
      </div>
    </>
  )

  return (
    <section ref={rootRef} className={cx('rm-root', fit.stack && 'is-stack', isStill && 'is-still')} aria-labelledby="rm-heading">
      <div className="rm-stage" style={{ '--z': fit.z }}>
        <FrameSky className="rm-sky" stars={STARS} frameW={1440} frameH={1328} view=".rm-root" area=".rm-root" />

        <div className="rm-room" aria-hidden>
          <canvas ref={canvasRef} className="rm-crowd" />
          {faces.map((f, i) => (
            <span
              key={f.id}
              ref={(el) => { facesRef.current[i] = el }}
              className="rm-face"
              style={{ left: f.x, top: f.y - CY0, width: f.size, height: f.size, opacity: 0 }}
            >
              <img alt="" src={`/home/people/p${f.face}.webp`} />
            </span>
          ))}
          {cards.map((c) => {
            const a = AUDIENCES.find((x) => x.id === c.id), p = ANCHOR[c.id]
            return (
              <div key={c.id} className={cx('rm-group', c.out && 'is-out')} data-side={p.side} style={{ left: p.x, top: p.y - CY0, '--tint': TINT[a.tint] }}>
                <span className="rm-nodez">
                  <span className="rm-node ao-bezel">
                    <span className="ao-ring" />
                    {PILE[a.id].map((n, k) => <img key={n} className={`ao-f ao-f${k}`} alt="" src={`/home/people/p${n}.webp`} />)}
                  </span>
                </span>
                <div className={cx('ao-card-pos rm-cardpos', c.out && 'is-out')} data-side={p.side === 'right' ? 'right' : undefined}>
                  <div className="ao-card ao-card-group">
                    <span className="ao-name ao-step">{a.name}</span>
                    <span className="ao-line ao-step"><span className="ao-count-n">{a.count} people</span> who {a.about}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <header className="rm-header">
          <h2 id="rm-heading" className="rm-heading">Your customer, in the room for&nbsp;every&nbsp;decision.</h2>
          <p className="rm-subhead">Type what you’re about to launch and see who leans in.</p>
        </header>

        <div className="rm-ask">
          {box}
          <div className="rm-next">
            {asked ? (
              <div key="saved" className="rm-handoff">
                <span>Your question is saved.</span>
                <button type="button" className="rm-cta" onClick={start}>
                  <span>Start free</span>
                  <img alt="" src="/home/icons/chevron-right.svg" />
                </button>
              </div>
            ) : !text ? (
              <div key="chips" className="rm-chips" onPointerLeave={() => setPreview(null)}>
                <span className="hm-muted">Or try</span>
                {CHIPS.map((c, i) => (
                  <button
                    key={c.label}
                    type="button"
                    className="rm-chip"
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPreview(i) }}
                    onFocus={(e) => { if (e.target.matches(':focus-visible')) setPreview(i) }}
                    onBlur={() => setPreview(null)}
                    onClick={() => typeChip(i)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <p className="rm-offer">
            <span className="rm-free"><span>Your first test is free:</span> <span className="hm-muted">up to 30 website visitors or 10,000 credits.</span></span>
            <a className="rm-link" href={`${SITE}/demo`} target="_blank" rel="noreferrer">
              Book a demo
              <img alt="" src="/home/icons/chevron-right.svg" />
            </a>
          </p>
        </div>

        <footer className="rm-footer">
          <div className="rm-brand">
            <div className="rm-logo">
              <img alt="" src="/home/icons/planetarium-mark.svg" />
              <span>Planetarium</span>
            </div>
            <p className="rm-about">Simulated audiences built from real people’s public activity, not invented personas.</p>
          </div>
          <nav className="rm-links" aria-label="Footer">
            {COLUMNS.map((col) => (
              <div key={col.title} className="rm-col">
                <h3 className="rm-col-title">{col.title}</h3>
                <ul>
                  {col.links.map(([label, to]) => (
                    <li key={label}><a href={href(to)} target="_blank" rel="noreferrer">{label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </footer>
        <div className="rm-line" aria-hidden />
        <div className="rm-bottom">
          <span className="hm-muted">© 2026 Planetarium. All rights reserved.</span>
          <span className="rm-made"><span className="hm-muted">Made by</span> <a href={href('/about')} target="_blank" rel="noreferrer">Social Intelligence Labs</a></span>
        </div>
      </div>
    </section>
  )
}

export default memo(Room)
