import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Btn from './Btn.jsx'
import { CheckCircle, Chevron, Clip, Mark } from './Icons.jsx'
import { cx, still } from './util.js'

/* The live prompt box, in the hero and again in the closing section (Figma 2338:7471 and 2338:8926).
   It types its own example question; the example is a suggestion, so the visitor's first key replaces it. Typing is the
   dev notes' 30 ms a character (animation.md: 22 ms either way, erase at 16, a 140 ms breath between), and any key,
   paste or pick stops it where it is. Enter asks; Shift+Enter is a new line on phones. */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const face = (n) => (typeof n === 'string' ? n : `/home/people/p${n}.webp`) // a number is one of the shared faces, a string its own picture

// what can be tested, with the example question each one types
export const TESTS = {
  'A price': 'Would you buy the Wash Away 4-Pack at $40?',
  'Website copy': 'Does this homepage tell you what we sell?',
  'Two ads': 'Which of these two ads makes you stop scrolling?',
  'A new idea': 'Would you try a dumpling box that arrives every two weeks?',
  'Backlash risk': 'Would anyone turn against this announcement?',
}

export default function PromptBox({
  types = Object.keys(TESTS), type: typeProp, onType, example = false, placeholder = '', cta, faces, name, status, rec = false, pick = 'Pick audience',
  onAsk, onText, autoFocus = false, label, className, boxRef: outer, edge, textRef,
}) {
  const own = useRef(null), boxRef = outer || own
  const input = useRef(null), fileRef = useRef(null), btnRef = useRef(null), menuRef = useRef(null)
  const authored = useRef(false), run = useRef(0)
  const [text, setText] = useState('')
  const [typeOwn, setTypeOwn] = useState(types[0])
  const type = typeProp ?? typeOwn
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState(null)
  const [focus, setFocus] = useState(false)

  const typeTo = async (target, delay = 0) => {
    const me = ++run.current, alive = () => me === run.current && !authored.current
    if (delay) { await sleep(delay); if (!alive()) return }
    let cur = input.current?.value ?? ''
    if (still()) { setText(target); return }
    while (cur.length && !target.startsWith(cur)) { cur = cur.slice(0, -1); setText(cur); await sleep(16); if (!alive()) return }
    if (cur) await sleep(140)
    for (let i = cur.length + 1; i <= target.length; i++) {
      if (!alive()) return
      setText(target.slice(0, i))
      await sleep(30 + (Math.random() * 2 - 1) * 22)
    }
  }
  // the visitor's words from a chip or a pick made elsewhere on the page
  useEffect(() => {
    if (!textRef) return
    textRef.current = (t) => { authored.current = false; typeTo(t); if (!coarse()) input.current?.focus({ preventScroll: true }) }
    return () => { textRef.current = null }
  }) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (example) typeTo(TESTS[type], 900)
    return () => { run.current++ }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (example && !authored.current && TESTS[type]) typeTo(TESTS[type])
  }, [type]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onText?.(text, authored.current) }, [text]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (autoFocus && !coarse()) input.current?.focus({ preventScroll: true }) }, [autoFocus])

  // the field grows with a long question (up to five lines); the caret stays at the end while the page is typing
  useLayoutEffect(() => {
    const el = input.current
    if (!el) return
    el.style.height = '24px'
    el.style.height = `${Math.min(120, Math.max(24, el.scrollHeight))}px`
    if (!authored.current && document.activeElement === el) el.setSelectionRange(el.value.length, el.value.length)
  }, [text])

  useEffect(() => {
    if (!open) return
    const down = (e) => { if (!btnRef.current?.contains(e.target) && !menuRef.current?.contains(e.target)) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() } }
    window.addEventListener('pointerdown', down)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('pointerdown', down); window.removeEventListener('keydown', key) }
  }, [open])
  useEffect(() => { if (open) menuRef.current?.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true }) }, [open])

  const pickType = (t) => { setOpen(false); setTypeOwn(t); onType?.(t); btnRef.current?.focus({ preventScroll: true }) }
  const onMenuKey = (e) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!d) return
    e.preventDefault()
    const rows = [...menuRef.current.querySelectorAll('button')], i = rows.indexOf(document.activeElement)
    rows[(i + d + rows.length) % rows.length].focus()
  }
  const ask = () => onAsk?.({ text: (input.current?.value || '').trim(), file, type })
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); return }
    if (authored.current || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') { run.current++; if (text) e.currentTarget.select() }
  }
  const idle = !focus && text && !authored.current // the example's own caret, while the field isn't focused

  return (
    <div className={cx('hp-bezel', className)}>
      <div ref={boxRef} className={cx('hp-box', focus && 'is-focus')}>
        {edge}
        <div className="hp-input" onClick={(e) => { if (e.target === e.currentTarget) input.current?.focus() }}>
          <div className="hp-field">
            <textarea ref={input} rows={1} value={text} placeholder={placeholder} aria-label={label} spellCheck={false}
              onChange={(e) => { authored.current = true; run.current++; setText(e.target.value) }} onKeyDown={onKeyDown}
              onPointerDown={() => { if (!authored.current) run.current++; if (example && !authored.current && text !== TESTS[type]) setText(TESTS[type]) }}
              onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
            {idle && <span className="hp-ghost" aria-hidden="true"><span>{text}</span><i className="hp-caret" /></span>}
            {!focus && !text && placeholder && <span className="hp-ghost is-lead" aria-hidden="true"><i className="hp-caret" /></span>}
          </div>
          <div className="hp-actions">
            <div className="hp-tools">
              <button type="button" className={cx('hp-tool is-round', file && 'is-on')} aria-label={file ? `Attached: ${file.name}. Change file` : 'Attach a file'} title={file?.name} onClick={() => fileRef.current?.click()}><Clip /></button>
              <input ref={fileRef} type="file" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
              <div className="hp-typewrap">
                <button ref={btnRef} type="button" className={cx('hp-tool', open && 'is-on')} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                  <span className="hp-mut">Test</span><span key={type} className="hp-swap">{type}</span><Chevron className="hp-chev" />
                </button>
                {open && (
                  <div ref={menuRef} className="hp-menu" role="menu" aria-label="What to test" onKeyDown={onMenuKey}>
                    {types.map((t) => (
                      <button key={t} type="button" role="menuitemradio" aria-checked={t === type} onClick={() => pickType(t)}><span>{t}</span>{t === type && <CheckCircle className="hp-check" />}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <Btn size="sm" onClick={ask}>{cta}</Btn>
          </div>
        </div>
        <button type="button" className="hp-aud" onClick={ask}>
          <span key={rec ? name : 'all'} className={cx('hp-aud-l', rec && 'is-rec hp-swap')}>
            {rec ? <span className="hp-rec"><Mark s={14} /><span>Recommended</span></span>
              : <span className="hp-faces">{faces.map((n) => <img key={n} src={face(n)} width="24" height="24" alt="" />)}</span>}
            <span className="hp-aud-t"><b>{name}</b> <span className="hp-mut">{status}</span></span>
          </span>
          <span className="hp-pick"><span>{pick.split(' ')[0]}<span className="hp-pick-more"> {pick.split(' ').slice(1).join(' ')}</span></span><Chevron /></span>
        </button>
      </div>
    </div>
  )
}
const coarse = () => !!window.matchMedia?.('(pointer: coarse)').matches
