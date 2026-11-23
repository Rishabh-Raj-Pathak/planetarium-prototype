import { useEffect, useRef, useState } from 'react'

/* Overview: more menu open (Figma 3087:36244 / menu 3087:36252).
   Opens from the ⋯ in the study top bar. 180ms in from 0.97 at its top-right corner, 120ms out. */

const ITEMS = [
  ['comment', 'Comment', '/figma/menu/33402.svg'],
  ['download', 'Download', '/figma/menu/4488d.svg'],
  ['share', 'Share', '/figma/menu/b8fec.svg'],
  ['fullscreen', 'Full screen', '/figma/menu/13252.svg'],
  ['close', 'Close study', '/figma/menu/8382e.svg'],
]

const MENU_BG = 'linear-gradient(180deg, rgba(158, 113, 255, 0.16) 0%, rgba(158, 113, 255, 0) 45%), linear-gradient(180deg, rgb(29, 29, 29) 0%, rgb(22, 22, 22) 35%, rgb(20, 20, 20) 100%)'

export default function MoreMenuButton({ icon, onPick }) {
  const [state, setState] = useState('closed') // closed | open | closing
  const wrap = useRef(null)
  const timer = useRef(0)
  const close = () => {
    setState((s) => (s === 'open' ? 'closing' : s))
    clearTimeout(timer.current); timer.current = setTimeout(() => setState('closed'), 130)
  }
  useEffect(() => {
    if (state !== 'open') return
    const down = (e) => { if (!wrap.current?.contains(e.target)) close() }
    const key = (e) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  }, [state])
  useEffect(() => () => clearTimeout(timer.current), [])

  const pick = (id) => {
    close()
    if (id === 'fullscreen') {
      if (document.fullscreenElement) document.exitFullscreen?.()
      else document.documentElement.requestFullscreen?.().catch(() => {})
    }
    onPick?.(id)
  }

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        aria-label="More"
        aria-expanded={state === 'open'}
        onClick={() => (state === 'open' ? close() : (clearTimeout(timer.current), setState('open')))}
        className={`pl-btn relative flex items-center justify-center size-[28px] -m-[6px] rounded-[8px] transition-colors duration-[180ms] ${state === 'open' ? 'bg-[rgba(255,255,255,0.08)]' : 'hover:bg-[rgba(255,255,255,0.06)]'}`}
      >
        <img alt="" src={icon} className="size-[16px]" />
      </button>
      {state !== 'closed' && (
        <div
          role="menu"
          className={`${state === 'open' ? 'pl-more-in' : 'pl-more-out'} absolute right-[-6px] top-[30px] z-30 w-[240px] border border-[rgba(255,255,255,0.14)] flex flex-col p-[8px] rounded-[16px] shadow-[0px_24px_32px_rgba(0,0,0,0.6),0px_2px_3px_rgba(0,0,0,0.4)]`}
          style={{ backgroundImage: MENU_BG }}
        >
          <div className="flex flex-col gap-[2px] w-full">
            {ITEMS.map(([id, label, src]) => (
              <button
                type="button"
                role="menuitem"
                key={id}
                onClick={() => pick(id)}
                className="flex gap-[10px] items-center p-[8px] rounded-[8px] w-full text-left transition-colors duration-[160ms] hover:bg-[rgba(255,255,255,0.03)] focus-visible:bg-[rgba(255,255,255,0.03)] outline-none"
              >
                <img alt="" src={src} className="size-[16px] shrink-0" />
                <span className="font-['Geist'] font-medium leading-[18px] text-[14px] text-[rgba(255,255,255,0.85)]">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
