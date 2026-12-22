import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Mark } from '../../homepage/Icons.jsx'
import { cx, still, useSeen } from '../../homepage/util.js'
import { springAt } from '../story.js'
import './faq.css'

/* Common questions (Figma 47:4986 light, 47:8342 dark; pricing 6:21620 and 6:22248). It behaves like the old page's FAQ
   (components/Faq.jsx): one answer at a time, every row slides from where it was on one spring, the answers open and fold
   behind a mask that moves with them, and Planetarium answers the way the product does: dots, the first sentence, then the
   rest line by line. No height is ever animated. Laws: Fitts (the whole row is the target), Hick (one open at a time). */

const PATH = Array.from({ length: 74 }, (_, i) => (i === 73 ? 1 : springAt(i / 120, 0.38, 0.92))), DUR = (73 * 1000) / 120
const move = (el, f) => el.animate(PATH.map((p) => ({ transform: f(p) })), { duration: DUR, easing: 'linear' })

export default function Faq({ items, className }) {
  const root = useRef(null), list = useRef(null), seen = useSeen(list, '0px 0px -20% 0px')
  const [open, setOpen] = useState(0), [leaving, setLeaving] = useState(-1), [arriving, setArriving] = useState(-1)
  const was = useRef(null), running = useRef([])
  const quiet = useRef(still()).current

  // what slides when the list changes height: the rows, and everything under this section
  const parts = () => {
    const out = [...list.current.querySelectorAll('[data-flip]')]
    for (let el = root.current.nextElementSibling; el; el = el.nextElementSibling) out.push(el)
    const foot = root.current.closest('main')?.nextElementSibling
    if (foot) out.push(foot)
    return out
  }
  const toggle = (i) => {
    if (!quiet) was.current = parts().map((el) => [el, el.getBoundingClientRect().top])
    for (const a of running.current) a.cancel()
    running.current = []
    setLeaving(quiet ? -1 : open)
    setOpen(open === i ? -1 : i)
    setArriving(open === i ? -1 : i)
  }
  useEffect(() => { if (seen) setArriving((a) => (a < 0 ? 0 : a)) }, [seen])

  useLayoutEffect(() => {
    const before = was.current, el = list.current
    was.current = null
    if (!before) return
    const zoom = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1, anims = []
    for (const [node, top] of before) {
      const d = (top - node.getBoundingClientRect().top) / (el.contains(node) ? zoom : 1)
      if (Math.abs(d) >= 0.5) anims.push(move(node, (p) => `translateY(${(d * (1 - p)).toFixed(2)}px)`))
    }
    el.querySelectorAll('.qa-mask').forEach((mask) => {
      const h = mask.offsetHeight, out = mask.classList.contains('is-leaving'), foot = mask.parentNode.querySelector('.qa-foot')
      anims.push(move(foot, (p) => `translateY(${((out ? h : -h) * (1 - p)).toFixed(2)}px)`)) // the row's line stays on the answer's edge
      anims.push(move(mask, (p) => `translateY(${(-h * (out ? p : 1 - p)).toFixed(2)}px)`), move(mask.firstElementChild, (p) => `translateY(${(h * (out ? p : 1 - p)).toFixed(2)}px)`))
    })
    running.current = anims
    Promise.all(anims.map((a) => a.finished)).then(() => { running.current = []; setLeaving(-1) }, () => {})
  }, [open])

  // each word learns which line it wrapped to, so the lines arrive one after another
  useLayoutEffect(() => {
    if (arriving < 0) return
    let line = -1, y = null
    for (const w of list.current.querySelectorAll('.qa-row.is-open .qa-w')) { if (w.offsetTop !== y) { y = w.offsetTop; line++ } w.style.setProperty('--l', line) }
  }, [arriving, open])

  return (
    <section ref={root} className={cx('hp-sec qa', className)} aria-labelledby="qa-h">
      <div className="hp-frame qa-frame">
        <h2 id="qa-h" className="hp-h2">Common questions</h2>
        <div ref={list} className="qa-list">
          {items.map(([q, first, rest], i) => (
            <div key={q} className={cx('qa-row', open === i && 'is-open')} data-flip="">
              <h3><button type="button" aria-expanded={open === i} aria-controls={open === i ? `qa-${i}` : undefined} onClick={() => toggle(i)}><span>{q}</span>
                <svg className="qa-chev" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.500 4.250L6 7.500L2.500 4.250" /></svg></button></h3>
              {(open === i || leaving === i) && (
                <div className={cx('qa-mask', open !== i && 'is-leaving')}>
                  <div className="qa-in">
                    <div id={open === i ? `qa-${i}` : undefined} role="region" aria-label={q} className={cx('qa-answer', arriving === i && open === i && 'is-arriving', i === 0 && !seen && 'is-waiting')}>
                      <p className="qa-from"><Mark s={14} /><span>Planetarium</span><span className="qa-dots" aria-hidden="true"><i /><i /><i /></span></p>
                      <p className="qa-first">{first}</p>
                      {rest && <p className="qa-rest">{rest.split(' ').map((w, k) => <Fragment key={k}><span className="qa-w">{w}</span>{' '}</Fragment>)}</p>}
                    </div>
                  </div>
                </div>
              )}
              <span className="qa-foot" aria-hidden="true"><i className="qa-line" /><i className="qa-lit"><i /></i></span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
