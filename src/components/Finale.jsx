/* The page's last screen: "Test it before you post it" and the footer (Figma website file, frame 680:177; its states
   and motion in 685:2160, Dec 3). Audiences arrive from the left as light, gather in the question, and the answer
   leaves the box's other side as three beams sized by share. The motion is in finaleMotion.js.
   UX laws: labor illusion (the audiences visibly arrive before the answer), peak-end (the winning answer lands first
   and brightest, the page ends on it), Zeigarnik (the box keeps asking until you ask your own).
   CRO #8: one action, the box. Every control in it, and the past campaign link, starts a test (onAsk). */

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ANSWER_LABEL, AUDIENCE, FOOTER, HEADING, PAST, STUDIES, SUBHEAD } from './finaleData.js'
import { startFinale, still } from './finaleMotion.js'
import './finale.css'

const LIVE = 'https://askplanetarium.com'
// the footer links with a known page on the live site; the rest wait for theirs, like the nav's
const HREF = { Accuracy: `${LIVE}/accuracy`, Pricing: `${LIVE}/pricing`, Terms: `${LIVE}/legal/terms` }
const FACES = [1, 2, 3, 4]

function Box({ onAsk, ctl, stack }) {
  const authored = useRef(false)
  const author = (ta) => {
    if (authored.current) return
    authored.current = true
    ta.select() // the example goes as the first key lands
    ctl.current?.author()
  }
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onAsk?.()
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') author(e.currentTarget)
  }
  return (
    <div
      className="fn-box"
      onMouseEnter={() => ctl.current?.hover(true)}
      onMouseLeave={() => ctl.current?.hover(false)}
    >
      <div className="fn-input">
        <div className="fn-prompt">
          <textarea
            className="fn-text"
            rows={1}
            spellCheck={false}
            aria-label="What do you want to test?"
            defaultValue={stack ? STUDIES[0].q : ''}
            onKeyDown={onKeyDown}
            onPaste={(e) => author(e.currentTarget)}
            onFocus={() => ctl.current?.focus(true)}
            onBlur={() => ctl.current?.focus(false)}
          />
          {!stack && <span className="fn-caret" aria-hidden="true" />}
        </div>
        <div className="fn-actions">
          <div className="fn-tools">
            <button type="button" className="fn-attach fn-chip" aria-label="Attach a file" onClick={() => onAsk?.()}>
              <img alt="" src="/home/icons/paperclip.svg" width="14" height="14" />
            </button>
            <button type="button" className="fn-type fn-chip" onClick={() => onAsk?.()}>
              <span className="fn-type-k">Test</span>
              <span className="fn-type-v">{STUDIES[0].type}</span>
              <img alt="" src="/home/icons/chevron.svg" width="12" height="12" />
            </button>
          </div>
          <button type="button" className="fn-send" aria-label="Run this test" onClick={() => onAsk?.()}>
            <img alt="" src="/home/icons/arrow-up.svg" width="16" height="16" />
          </button>
        </div>
      </div>
      <button type="button" className="fn-audience" onClick={() => onAsk?.()}>
        <span className="fn-aud-left">
          <span className="fn-faces" aria-hidden="true">
            {FACES.map((n, i) => <img key={n} alt="" src={`/home/faces/bar-${n}.png`} style={{ transform: `translate3d(${i * 16}px, 0, 0)` }} />)}
          </span>
          <span className="fn-aud-label">
            <span className="fn-aud-groups">{AUDIENCE.groups}</span>
            <span className="fn-aud-status">{AUDIENCE.status}</span>
          </span>
        </span>
        <span className="fn-pick">
          <span>{AUDIENCE.pick}</span>
          <img alt="" src="/home/icons/chevron.svg" width="12" height="12" />
        </span>
      </button>
    </div>
  )
}

function Past({ onAsk }) {
  return (
    <div className="fn-past">
      <span className="fn-past-q">{PAST.message}</span>
      <button type="button" className="fn-past-a" onClick={() => onAsk?.()}>
        <span>{PAST.link}</span>
        <img alt="" src="/home/icons/chevron.svg" width="12" height="12" />
      </button>
    </div>
  )
}

function Footer() {
  return (
    <footer className="fn-foot">
      <div className="fn-foot-in">
        <div className="fn-foot-top">
          <div className="fn-brand">
            <div className="fn-logo">
              <img alt="" src="/home/icons/planetarium-mark.svg" width="24" height="24" />
              <span>{FOOTER.name}</span>
            </div>
            <p className="fn-tagline">{FOOTER.tagline}</p>
            <p className="fn-maker">{FOOTER.maker}</p>
          </div>
          <nav className="fn-cols" aria-label="Footer">
            {FOOTER.columns.map(([title, links]) => (
              <div key={title} className="fn-col">
                <p className="fn-col-h">{title}</p>
                <ul className="fn-links">
                  {links.map((l) => (
                    <li key={l}>
                      {HREF[l] ? <a href={HREF[l]}>{l}</a> : <a href="#" onClick={(e) => e.preventDefault()}>{l}</a>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="fn-copy-r">{FOOTER.copyright}</p>
      </div>
      <div className="fn-mark" aria-hidden="true"><span>{FOOTER.name}</span></div>
    </footer>
  )
}

export default function Finale({ onAsk }) {
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef(null)
  const ctl = useRef(null)
  const [stack, setStack] = useState(() => typeof window !== 'undefined' && window.innerWidth < 760)

  // under 760 wide: the box and the copy, stacked, without the light
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setStack(el.parentElement.clientWidth < 760)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (stack) return
    const c = startFinale({ root: rootRef.current })
    ctl.current = c
    return () => { c.destroy(); ctl.current = null }
  }, [stack])

  return (
    <div ref={rootRef} className={`fn-root${stack ? ' is-stack' : ''}${!stack && still() ? ' is-still' : ''}`}>
      <section className="fn-cta" aria-labelledby={`${uid}h`}>
        {!stack && <div className="fn-stars" aria-hidden="true" />}
        {!stack && <canvas className="fn-flow" aria-hidden="true" />}
        {!stack && <canvas className="fn-light" aria-hidden="true" />}
        {!stack && <canvas className="fn-beams" aria-hidden="true" />}
        <div className="fn-stage">
          <div className="fn-copy">
            <h2 id={`${uid}h`} className="fn-h">{HEADING}</h2>
            <p className="fn-sub">{SUBHEAD}</p>
          </div>
          <Box key={stack ? 's' : 'd'} onAsk={onAsk} ctl={ctl} stack={stack} />
          <Past onAsk={onAsk} />
          {!stack && (
            <div className="fn-answer">
              <p className="fn-answer-k">{ANSWER_LABEL}</p>
              {STUDIES.map((st, si) => (
                <ol key={st.beams} className="fn-set" aria-hidden={si !== 0 || undefined}>
                  {st.answers.map(([share, line], i) => (
                    <li key={line} className={`fn-item${i === 0 ? ' is-win' : ''}`}>
                      <span className="fn-share">{share}</span>
                      <span className="fn-line">{line}</span>
                    </li>
                  ))}
                </ol>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  )
}
