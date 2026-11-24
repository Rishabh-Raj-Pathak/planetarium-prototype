import { useCallback, useEffect, useRef, useState } from 'react'
import './layout-switch.css'

/* A small "Layout 1 / Layout 2" switch for reviewers, top right of a section.
   Any section with more than one explored layout can use it:
     const [layout, setLayout] = useSectionLayout('pricing', OPTIONS)
     <LayoutSwitch options={OPTIONS} value={layout} onChange={setLayout} />
   The pick is remembered per section in this browser (falls back to the first option). */

export function useSectionLayout(key, options) {
  const storeKey = `pl-layout-${key}`
  const [value, setValue] = useState(() => {
    try {
      const v = window.localStorage.getItem(storeKey)
      if (v && options.some((o) => o.id === v)) return v
    } catch { /* storage blocked: use the default */ }
    return options[0].id
  })
  const set = useCallback((v) => {
    setValue(v)
    try { window.localStorage.setItem(storeKey, v) } catch { /* not remembered, still switches */ }
  }, [storeKey])
  return [value, set]
}

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="6.667" stroke="#5EABFF" strokeWidth="1.25" />
      <path d="M5.667 8.333l1.333 1.334 3.333-3.334" stroke="#5EABFF" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function LayoutSwitch({ options, value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const current = options.find((o) => o.id === value) || options[0]

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={ref} className="ls-root">
      <button type="button" className={`ls-chip ${open ? 'is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}>
        <span>{current.label}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="ls-chev">
          <path d="M3 4.5L6 7.5L9 4.5" stroke="#9E9E9E" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="ls-menu" role="listbox" aria-label="Layout">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="option"
              aria-selected={o.id === value}
              className={`ls-row ${o.id === value ? 'is-on' : ''}`}
              onClick={() => { onChange(o.id); setOpen(false) }}
            >
              <span className="ls-text">
                <span className="ls-label">{o.label}</span>
                {o.hint && <span className="ls-hint">{o.hint}</span>}
              </span>
              {o.id === value && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
