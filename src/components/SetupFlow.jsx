import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Stepper from './Stepper.jsx'
import Stage from './Stage.jsx'
import PanelGlow from './PanelAtmosphere.jsx'
import { OrbitCheck } from './Checks.jsx'
import './setup-states.css'

/* Setup steps on the revamped panel (Figma 3135:51825, Who reacts UI revamp).
   Who = revamp frame. Ask (3087:46425) and Size (3087:46645) keep their own
   content, moved onto the revamp panel with the horizon stepper (3146:2). */

const GLASS = 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%), linear-gradient(90deg, #17171a 0%, #17171a 100%)'
// Figma 3135:52347 group list fill
const LIST_FILL = 'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%), linear-gradient(90deg, #17171a 0%, #17171a 100%)'
// Figma 3135:52965 AI field: fill, gradient stroke (white 16% -> 8% -> #4FD1FF 60%), glow + drop shadow
const AI_FILL = 'linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%), linear-gradient(90deg, #17171a 0%, #17171a 100%)'
const AI_STROKE = 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.08) 50%, rgba(79,209,255,0.6) 100%)'

// [name, detail, -, interest group, face pile]: each row's 3-face pile is baked from its Figma "avatars"
// frame (3218:7138 …, Person/Face instances) into /figma/setup/faces/<key>.png at 2x
const GROUPS = [
  ['Women 18–24', 'All interests', true, false, 'w18'],
  ['Women 25–34', 'Less likely parents', true, false, 'w25'],
  ['Women 55+', 'All interests', false, false, 'w55'],
  ['Men 18–24', 'All interests', true, false, 'm18'],
  ['Women 35–44', 'More likely parents', false, false, 'w35'],
  ['News and investing readers', 'US adults who follow it', false, true, 'news'],
  ['Finance and politics commenters', 'US adults who follow it', false, true, 'finance'],
  ['Men 25–34', '', false, false, 'm25'],
  ['Men 35–44', '', false, false, 'm35'],
  ['Men 45–54', '', false, false, 'm45'],
  ['Men 55+', '', false, false, 'm55'],
  ['Women 45–54', '', false, false, 'w45'],
]

const QUESTIONS = [
  ['Does this logo make the brand feel trustworthy?', 3],
  ['What does this logo suggest about the brand?', 4],
  ['Would you click on an ad from a brand using this logo?', 3],
  ['Does this logo look like it belongs to a financial or crypto platform?', 3],
  ['Would you sign up for a crypto platform that uses this logo?', 3],
  ['Why did you answer the way you did?', 0],
]

/* ---------- shared bits ---------- */

// Glass = the reference surface (3155:53338): #17171a base + white 6→2% gradient, light border, 1px top highlight.
// Carried to Ask / Size / Running on Nov 22 to match the Figma restyle of the Study test flows.
export function Glass({ as: Tag = 'div', className = '', radius = 12, fill = GLASS, style, children, ...rest }) {
  return (
    <Tag className={`relative border border-[rgba(255,255,255,0.16)] ${className}`} style={{ borderRadius: radius, ...style }} {...rest}>
      <span aria-hidden className="absolute inset-0 pointer-events-none" style={{ borderRadius: radius, backgroundImage: fill }} />
      {children}
      <span aria-hidden className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)]" />
    </Tag>
  )
}

// Note container (Figma 3087:51113 / 3087:52987 / 3087:53201): tone wash from the left and the bottom,
// a 4% hairline and an inner glow in the tone colour. Lime = limits and credits, purple = plan gates.
const NOTE_TONES = { lime: '212, 242, 92', purple: '158, 113, 255' }
export function NoteBox({ tone = 'lime', className = '', style, children, ...rest }) {
  const c = NOTE_TONES[tone]
  return (
    <div className={`${/\babsolute\b/.test(className) ? '' : 'relative '}rounded-[12px] border border-[rgba(255,255,255,0.04)] ${className}`} style={style} {...rest}>
      <span aria-hidden className="absolute inset-0 rounded-[inherit] pointer-events-none" style={{ backgroundImage: `linear-gradient(90deg, rgba(${c}, 0.1) 0%, rgba(${c}, 0) 56%), linear-gradient(180deg, rgba(${c}, 0) 0%, rgba(${c}, 0.04) 72%, rgba(${c}, 0.14) 100%)` }} />
      {children}
      <span aria-hidden className="absolute inset-0 rounded-[inherit] pointer-events-none" style={{ boxShadow: `inset 0px -2px 12px 0px rgba(${c}, 0.2)` }} />
    </div>
  )
}

// focus after the screen (and the screen index) have settled; never scrolls the app container
function useLateFocus(ref, on) {
  useEffect(() => {
    if (!on) return
    const go = () => { const el = ref.current; if (el && document.activeElement !== el) el.focus({ preventScroll: true }) }
    go()
    // again once a closing overlay (screen index) has handed focus back to the page
    const t = setTimeout(go, 220)
    return () => clearTimeout(t)
  }, [on, ref])
}

function Header({ title = 'New study', onCancel }) {
  return (
    <div className="relative flex h-[56px] items-center gap-[12px] px-[20px] border-b border-[rgba(255,255,255,0.06)] shrink-0">
      <div className="flex items-center justify-center size-[28px] rounded-[8px] border border-[rgba(255,255,255,0.06)]">
        <img alt="" src="/figma/sidebar.svg" className="size-[16px]" />
      </div>
      <div className="flex flex-1 min-w-0 gap-[6px] items-center text-[14px] leading-[18px] whitespace-nowrap">
        <p className="text-[#9e9e9e]">Tests</p>
        <p className="text-[rgba(255,255,255,0.4)]">/</p>
        <p className="font-medium text-white truncate">{title}</p>
      </div>
      {onCancel && (
        <button type="button" onClick={onCancel} className="pl-btn pl-ghost bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.06)] flex h-[32px] items-center px-[12px] rounded-[999px] text-[14px] leading-[18px] font-medium">
          Cancel
        </button>
      )}
    </div>
  )
}

export function attachmentName(study) {
  if (!study?.file) return 'Logo mark'
  return study.file.name.replace(/\.[^.]+$/, '')
}

function AttachmentRow({ study }) {
  const f = study?.file
  return (
    <Glass className="flex gap-[12px] items-center p-[8px] w-full shrink-0">
      {f?.isImage ? (
        <img alt="" src={f.url} className="relative size-[32px] rounded-[6px] object-cover" />
      ) : (
        <img alt="" src="/figma/logo-mark.svg" className="relative size-[32px]" />
      )}
      <div className="relative flex flex-1 flex-col gap-[2px] items-start min-w-0 whitespace-nowrap">
        <p className="font-medium text-[14px] leading-[18px] truncate max-w-full">{attachmentName(study)}</p>
        <p className="text-[12px] leading-[16px] text-[#9e9e9e] truncate max-w-full">{study?.text || '1 version'}</p>
      </div>
      <Glass radius={8} className="pl-btn flex items-center justify-center size-[28px] overflow-hidden cursor-pointer" role="button" aria-label="Edit">
        <img alt="" src="/figma/pen.svg" className="relative size-[16px]" />
      </Glass>
    </Glass>
  )
}

// Continue: light pill when it can go on; dimmed glass (Figma 3087:51271) while it can't.
function ContinueButton({ onClick, disabled, children = 'Continue' }) {
  if (disabled) {
    return (
      <Glass as="button" type="button" disabled radius={999} className="flex gap-[8px] h-[32px] items-center justify-center px-[12px] cursor-default">
        <span className="relative font-medium text-[#9e9e9e] text-[14px] leading-[18px] whitespace-nowrap">{children}</span>
        <img alt="" src="/figma/setup/arrow-right-muted.svg" className="relative size-[16px]" />
      </Glass>
    )
  }
  return (
    <button type="button" onClick={onClick} className="pl-btn pl-btn-light bg-[#f5f5f7] shadow-[0px_2px_3px_rgba(0,0,0,0.3)] flex gap-[8px] h-[32px] items-center justify-center px-[12px] rounded-[999px]">
      <span className="font-medium text-[#121214] text-[14px] leading-[18px] whitespace-nowrap">{children}</span>
      <img alt="" src="/figma/arrow-right.svg" className="size-[16px]" />
    </button>
  )
}

function CountPill({ icon, open, onClick, children }) {
  return (
    <Glass as={onClick ? 'button' : 'div'} type={onClick ? 'button' : undefined} onClick={onClick} aria-expanded={onClick ? open : undefined} radius={999} className={`flex gap-[6px] items-center px-[10px] py-[6px] overflow-hidden ${onClick ? 'pl-btn cursor-pointer' : ''}`}>
      <img alt="" src={icon} className="relative size-[14px]" />
      <span className="relative text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)] whitespace-nowrap tabular">{children}</span>
      <img alt="" src="/figma/arrow-up.svg" className={`pl-chev relative size-[14px] ${open ? 'is-open' : ''}`} />
    </Glass>
  )
}

// Count-up written straight to the DOM (no React re-render per frame), easeOutCubic, 600ms.
// Starts from whatever is showing, so a new value mid-count carries on from there.
export function useCountUp(value, ms = 600) {
  const ref = useRef(null)
  const shown = useRef(value)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const a = shown.current, b = value
    if (a === b) { el.textContent = b.toLocaleString('en-US'); return }
    const start = performance.now()
    let raf
    const tick = (t) => {
      const k = Math.min(1, (t - start) / ms), e = 1 - Math.pow(1 - k, 3)
      shown.current = Math.round(a + (b - a) * e)
      el.textContent = shown.current.toLocaleString('en-US')
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return ref
}

/* ---------- Who ---------- */

const MAX_GROUPS = 12
const LIST_H = 'h-[max(200px,calc(var(--app-vh,100vh)-508px))]'
const LIST_MAX_H = 'max-h-[max(200px,calc(var(--app-vh,100vh)-508px))]'
const FADE = 'absolute bottom-[-1px] left-[-1px] right-[-1px] h-[48px] pointer-events-none bg-gradient-to-b from-[rgba(28,28,28,0)] via-[rgba(28,28,28,0.85)] via-60% to-[#1c1c1c]'
const SKELETON = [[140, 96], [120, 80], [160, 110], [100, 72], [150, 90], [130, 84]] // Figma 3087:49087 bar widths

function Spinner() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="pl-spin shrink-0">
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1="7" y1="1.5" x2="7" y2="4" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeOpacity={0.2 + (i / 7) * 0.65} transform={`rotate(${i * 45} 7 7)`} />
      ))}
    </svg>
  )
}

function NewTag() {
  return (
    <span className="bg-gradient-to-b from-[rgba(94,171,255,0.18)] to-[rgba(94,171,255,0.08)] border border-[rgba(255,255,255,0.12)] shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex h-[20px] items-center pl-[8px] pr-[8px] rounded-[36px] shrink-0">
      <span className="text-[12px] leading-[16px] text-[#5eabff] whitespace-nowrap">New</span>
    </span>
  )
}

function rowDetail(g) {
  if (g.status === 'building') return <span className="text-[rgba(255,255,255,0.85)]">Building. We tell you when it’s ready.</span>
  if (g.status === 'ready') return <span className="text-[rgba(255,255,255,0.85)]">Your custom group is ready</span>
  if (g.status === 'made-room') return <span className="text-[rgba(255,255,255,0.85)]">Unticked to make room</span>
  if (g.interest) return <span className="text-[rgba(255,255,255,0.85)]">{g.detail}</span>
  if (g.detail) return (<><span className="text-[rgba(255,255,255,0.85)]">{g.detail}</span><span className="text-[#9e9e9e]"> in the US</span></>)
  return <span className="text-[#9e9e9e]">In the US</span>
}

function GroupRow({ g, on, first, onToggle, style, className = '' }) {
  const locked = g.status === 'building'
  return (
    <div
      role="checkbox"
      aria-checked={on}
      aria-disabled={locked || undefined}
      tabIndex={0}
      onClick={locked ? undefined : onToggle}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!locked) onToggle() } }}
      style={style}
      // the row divider is a stroke inside the row (Figma: rows sit 56px apart), so it never adds height
      className={`pl-row pl-group-row relative flex gap-[6px] items-start px-[12px] py-[10px] w-full outline-none ${first ? '' : 'shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)]'} ${locked ? 'cursor-default' : ''} ${className}`}
    >
      <OrbitCheck on={on} />
      <div className="flex flex-1 gap-[8px] items-center min-w-0">
        <div className="flex flex-1 flex-col gap-[2px] min-w-0">
          <div className="flex gap-[8px] items-center min-w-0">
            <p className="flex-1 min-w-0 truncate font-medium text-[14px] leading-[18px] text-white">{g.name}</p>
            {g.tag === 'new' && <NewTag />}
          </div>
          {/* keyed on status: "Building…" → "Your custom group is ready" fades over instead of snapping */}
          <p key={g.status || 'plain'} className={`text-[12px] leading-[16px] truncate ${g.status ? 'pl-view-in' : ''}`}>{rowDetail(g)}</p>
        </div>
        {/* 56×24 pile; its 2px panel-colour strokes sit outside (Figma), so the bitmap is 60×28 pulled out by 2px */}
        {g.face && <img alt="" src={`/figma/setup/faces/${g.face}.png`} width="60" height="28" draggable={false} className="pl-faces block w-[60px] h-[28px] -m-[2px] max-w-none shrink-0" />}
      </div>
    </div>
  )
}

// the scroll thumb is moved straight on the DOM so scrolling never re-renders the list
function moveThumb(el, th) {
  if (!el || !th) return
  const track = el.clientHeight - 8
  const h = Math.round(Math.max(40, (el.clientHeight / el.scrollHeight) * track))
  const max = el.scrollHeight - el.clientHeight
  const top = 4 + (max > 0 ? (el.scrollTop / max) * (track - h) : 0)
  th.style.height = `${h}px`
  th.style.opacity = max > 0 ? '1' : '0'
  th.style.transform = `translateY(${Math.round(top)}px)`
}

// Who UI state lives in SetupFlow (so demos can start anywhere and the custom-group panel can cover the whole screen).
const WHO_UI = { view: 'list', tab: 'suggested', search: null, ai: '', finding: false, panel: null, fresh: [] }

function Who({ setup, setSetup, ui, setUi, loading, justLoaded, onSubmitAI, autoFocusAI }) {
  const [tip, setTip] = useState(false)
  const searchRef = useRef(null)
  useLateFocus(searchRef, ui.search != null)
  const listRef = useRef(null)
  const thumbRef = useRef(null)
  const { groups, picked } = setup
  const n = picked.length
  const building = groups.some((g) => g.status === 'building')
  const searching = ui.search != null
  const set = (patch) => setUi((u) => ({ ...u, ...patch }))

  const toggle = (id) => setSetup((s) => {
    const on = s.picked.includes(id)
    return {
      ...s,
      picked: on ? s.picked.filter((x) => x !== id) : [...s.picked, id],
      groups: on ? s.groups : s.groups.map((g) => (g.id === id && g.status === 'made-room' ? { ...g, status: undefined } : g)),
    }
  })

  const onScroll = () => moveThumb(listRef.current, thumbRef.current)
  const band = !searching && ui.tab === 'suggested' && !loading
    ? n > MAX_GROUPS ? `12 is the most for one study. Untick ${n - MAX_GROUPS === 1 ? 'one' : n - MAX_GROUPS} to make room.`
      : building && n >= MAX_GROUPS ? '12 is the most for one study. Untick one to make room.'
      : n === 0 ? 'Pick at least one group to go on' : null
    : null
  useLayoutEffect(onScroll, [ui.tab, ui.view, loading, band, groups.length, n])
  // new rows land at the top: bring them into view
  useEffect(() => { if (ui.fresh.length) listRef.current?.scrollTo({ top: 0, behavior: 'smooth' }) }, [ui.fresh])

  const q = (ui.search || '').trim().toLowerCase()
  const pickedGroups = groups.filter((g) => picked.includes(g.id))
  const matches = q ? pickedGroups.filter((g) => `${g.name} ${g.detail || ''} ${g.kw || ''}`.toLowerCase().includes(q)) : pickedGroups

  // skeleton stays mounted for its crossfade after the rows arrive
  const [skelOut, setSkelOut] = useState(false)
  const wasLoading = useRef(loading)
  useEffect(() => {
    if (wasLoading.current && !loading) { setSkelOut(true); const t = setTimeout(() => setSkelOut(false), 220); wasLoading.current = false; return () => clearTimeout(t) }
    wasLoading.current = loading
  }, [loading])

  const skeleton = (cls) => (
    <div aria-hidden className={`absolute inset-0 flex flex-col overflow-hidden ${cls}`}>
      {SKELETON.map(([a, b], i) => (
        <div key={i} className="flex gap-[12px] h-[56px] items-center px-[12px] py-[10px] shrink-0">
          <span className="size-[18px] rounded-[9px] bg-[rgba(255,255,255,0.08)] shrink-0" />
          <span className="flex flex-col gap-[6px]">
            <span className="h-[10px] rounded-[2px] bg-[rgba(255,255,255,0.08)]" style={{ width: a }} />
            <span className="h-[8px] rounded-[2px] bg-[rgba(255,255,255,0.05)]" style={{ width: b }} />
          </span>
        </div>
      ))}
    </div>
  )

  // first load: rows 18ms apart; groups found or built later: each new row 40ms after the previous one
  const stagger = (i, id) => (justLoaded ? { animationDelay: `${Math.min(i, 8) * 18}ms` } : ui.fresh.includes(id) ? { animationDelay: `${ui.fresh.indexOf(id) * 40}ms` } : undefined)

  let title, titleRight = null
  if (searching) title = `${matches.length} ${matches.length === 1 ? 'match' : 'matches'} in this study’s picks`
  else if (ui.tab === 'saved') title = 'Saved by your team'
  else if (loading) { title = 'Reading your logo and question'; titleRight = 'From 29,411 groups' }
  else title = 'By age and two finance groups'

  let body
  if (searching) {
    body = (
      <Glass key="search" fill={LIST_FILL} className="w-full overflow-hidden pl-view-in">
        <div className={`pl-scroll relative overflow-y-auto overscroll-contain ${LIST_MAX_H}`}>
          {matches.map((g, i) => <GroupRow key={g.id} g={g} first={i === 0} on={picked.includes(g.id)} onToggle={() => toggle(g.id)} />)}
          {q && (
            <button type="button" className="pl-row flex items-center p-[12px] w-full text-left">
              <span className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)] truncate">Search all 29,411 groups for “{ui.search.trim()}”</span>
            </button>
          )}
        </div>
      </Glass>
    )
  } else if (ui.tab === 'saved') {
    body = (
      <Glass key="saved" fill={LIST_FILL} className={`${LIST_H} w-full overflow-hidden pl-view-in`}>
        <div className="relative h-full flex flex-col items-center justify-center px-[32px] text-center">
          <img alt="" src="/figma/setup/users-group-20.svg" className="size-[20px] mb-[12px]" />
          <p className="font-medium text-[14px] leading-[18px] text-white">No saved groups yet</p>
          <p className="mt-[4px] text-[12px] leading-[16px] text-[#9e9e9e]">Groups you keep from a study or build in Audience show up&nbsp;here.</p>
          <Glass as="button" type="button" radius={999} className="pl-btn mt-[20px] flex gap-[8px] h-[32px] items-center px-[16px]">
            <span className="relative font-medium text-[14px] leading-[18px] text-white whitespace-nowrap">Open Audience</span>
            <img alt="" src="/figma/setup/arrow-right-up-16.svg" className="relative size-[16px]" />
          </Glass>
        </div>
      </Glass>
    )
  } else {
    const rows = ui.view === 'picked' && !loading ? (
      <div key="picked" className="pl-view-in">
        <div className="flex gap-[8px] items-center px-[12px] pt-[12px] pb-[4px] text-[12px] leading-[16px]">
          <p className="flex-1 min-w-0 text-[#9e9e9e]">Picked for this study</p>
          {n > 0 && (
            <button type="button" onClick={() => { setSetup((s) => ({ ...s, picked: [] })); set({ view: 'list' }) }} className="pl-textbtn text-[rgba(255,255,255,0.85)] whitespace-nowrap">Clear all</button>
          )}
        </div>
        {pickedGroups.map((g) => (
          <div key={g.id} className={`pl-picked-row flex gap-[8px] items-center h-[34px] px-[12px] ${ui.fresh.includes(g.id) ? 'pl-row-in' : ''}`} style={ui.fresh.includes(g.id) ? { animationDelay: `${ui.fresh.indexOf(g.id) * 40}ms` } : undefined}>
            <p className="flex-1 min-w-0 truncate text-[14px] leading-[18px] text-white">{g.name}</p>
            {g.tag === 'new' && <NewTag />}
            <button type="button" aria-label={`Remove ${g.name}`} onClick={() => toggle(g.id)} className="pl-textbtn relative size-[16px] shrink-0 before:absolute before:-inset-[6px] before:content-['']">
              <img alt="" src="/figma/setup/close-circle-16.svg" className="size-[16px]" />
            </button>
          </div>
        ))}
      </div>
    ) : !loading ? (
      <div key="list" className={justLoaded ? '' : 'pl-view-in'}>
        {groups.map((g, i) => (
          <GroupRow key={g.id} g={g} first={i === 0} on={picked.includes(g.id)} onToggle={() => toggle(g.id)} style={stagger(i, g.id)} className={justLoaded || ui.fresh.includes(g.id) ? 'pl-row-in' : ''} />
        ))}
      </div>
    ) : null
    body = (
      // List with note (Figma 3087:51113): the yellow note sits under the list inside one 12px wrapper; the list gives up 40px for it
      <div key="suggested" className={`relative w-full ${LIST_H} rounded-[12px]`}>
        {/* lime note container (3087:51113) fades in around the list; the list gives up 40px for the note */}
        <NoteBox tone="lime" aria-hidden className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${band ? 'opacity-100' : 'opacity-0'}`} />
        <Glass fill={LIST_FILL} className="w-full overflow-hidden" style={{ height: band ? 'calc(100% - 40px)' : '100%' }}>
          <div ref={listRef} onScroll={onScroll} className="pl-scroll relative h-full overflow-y-auto overscroll-contain">
            {rows}
          </div>
          {(loading || skelOut) && skeleton(loading ? 'pl-skel' : 'pl-skel-out')}
          <div aria-hidden className={FADE} />
          <div ref={thumbRef} aria-hidden className="absolute top-0 right-[4px] w-[4px] rounded-[2px] bg-[rgba(255,255,255,0.16)] pointer-events-none will-change-transform" style={{ opacity: loading ? 0 : undefined }} />
        </Glass>
        {band && (
          <p key={band} role="status" className="pl-band-in absolute inset-x-0 bottom-0 px-[16px] py-[12px] text-[12px] leading-[16px] text-[#d4f25c] truncate">{band}</p>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-[20px] w-full pl-stagger">
      <div className="relative flex gap-[4px] items-center">
        <p className="font-medium text-[14px] leading-[18px]">Who should react?</p>
        <button type="button" className="relative size-[14px]" onMouseEnter={() => setTip(true)} onMouseLeave={() => setTip(false)} aria-label="About these groups">
          <img alt="" src="/figma/info.svg" className="size-[14px]" />
        </button>
        {tip && (
          <div className="pl-menu-pos absolute left-[115px] top-[24px] z-20 w-[242px] rounded-[8px] bg-[#1c1c1c] border border-[rgba(255,255,255,0.08)] px-[11px] py-[7px] text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)] shadow-[0px_8px_24px_rgba(0,0,0,0.4)]">
            Picked from your logo and question. Untick any that don’t fit
          </div>
        )}
      </div>

      <div className="flex flex-col gap-[16px] w-full">
        {searching ? (
          // search-field (Figma 3087:49957) replaces the toggle; Cancel restores it
          <div key="search" className="flex gap-[8px] items-center w-full h-[40px] pl-view-in">
            <Glass radius={999} className="flex flex-1 gap-[8px] items-center h-full px-[12px] overflow-hidden focus-within:border-[rgba(255,255,255,0.28)] transition-colors">
              <img alt="" src="/figma/magnifier.svg" className="relative size-[16px]" />
              <input
                ref={searchRef}
                value={ui.search}
                onChange={(e) => set({ search: e.target.value })}
                onKeyDown={(e) => { if (e.key === 'Escape') set({ search: null }) }}
                className="relative flex-1 min-w-0 bg-transparent outline-none text-[14px] leading-[18px] text-white placeholder:text-[#9e9e9e]"
                placeholder="Search groups"
                aria-label="Search groups"
              />
            </Glass>
            <button type="button" onClick={() => set({ search: null })} className="pl-textbtn text-[14px] leading-[18px] text-[rgba(255,255,255,0.85)] whitespace-nowrap">Cancel</button>
          </div>
        ) : (
          <div key="tabs" className="flex gap-[8px] items-center w-full h-[40px]">
            <div className="relative flex flex-1 gap-[2px] h-full p-[4px] rounded-[999px] border border-[rgba(255,255,255,0.16)]">
              <div aria-hidden className="absolute inset-0 rounded-[999px] pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.03), rgba(255,255,255,0.03)), linear-gradient(90deg, #17171a, #17171a)' }} />
              <div
                aria-hidden
                className="absolute top-[4px] bottom-[4px] left-[4px] w-[calc(50%-5px)] rounded-[999px] border border-[rgba(255,255,255,0.28)] bg-gradient-to-b from-[rgba(255,255,255,0.14)] to-[rgba(255,255,255,0.05)] shadow-[0px_2px_6px_0px_rgba(0,0,0,0.45)] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: ui.tab === 'suggested' ? 'none' : 'translateX(calc(100% + 2px))' }}
              />
              <button type="button" onClick={() => set({ tab: 'suggested' })} className="relative flex flex-1 gap-[6px] items-center justify-center py-[6px] rounded-[999px]">
                <img alt="" src="/figma/planetarium-mark.svg" className="size-[16px]" />
                <span className={`font-medium text-[14px] leading-[18px] transition-colors ${ui.tab === 'suggested' ? 'text-white' : 'text-[rgba(255,255,255,0.6)]'}`}>Suggested</span>
              </button>
              <button type="button" onClick={() => set({ tab: 'saved' })} className="relative flex flex-1 gap-[6px] items-center justify-center py-[6px] rounded-[999px] text-[14px] leading-[18px]">
                <span className={`transition-colors ${ui.tab === 'saved' ? 'text-white' : 'text-[rgba(255,255,255,0.6)]'}`}>Saved</span>
                <span className="opacity-50 text-[rgba(255,255,255,0.6)]">0</span>
              </button>
              <div aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_2px_6px_0px_rgba(0,0,0,0.35)] pointer-events-none" />
            </div>
            <Glass as="button" type="button" onClick={() => set({ search: '', tab: 'suggested' })} disabled={loading} style={loading ? { opacity: 1 } : undefined} radius={999} className="pl-btn flex items-center justify-center size-[40px] overflow-hidden cursor-pointer" aria-label="Search groups">
              <img alt="" src="/figma/magnifier.svg" className="relative size-[16px]" />
            </Glass>
          </div>
        )}

        <div className="flex flex-col gap-[8px] w-full">
          <div className="flex items-center justify-between gap-[8px] text-[12px] leading-[16px] whitespace-nowrap">
            <p key={title} className="font-medium text-white truncate">{title}</p>
            {titleRight && <p className="text-[rgba(255,255,255,0.4)]">{titleRight}</p>}
          </div>
          {body}
        </div>

        <AIField ui={ui} setUi={setUi} onSubmit={onSubmitAI} autoFocus={autoFocusAI} disabled={loading} />
      </div>
    </div>
  )
}

function AIField({ ui, setUi, onSubmit, autoFocus, disabled }) {
  const ready = ui.ai.trim().length > 0 && !ui.finding
  const inputRef = useRef(null)
  useLateFocus(inputRef, !!autoFocus)
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (ready) onSubmit() }}
      className="pl-ai-field relative flex gap-[8px] items-center h-[42px] w-full pl-[12px] pr-[6px] rounded-[12px] cursor-text"
      data-name="AI field"
      onClick={(e) => e.currentTarget.querySelector('input')?.focus()}
    >
      <span aria-hidden className="absolute inset-0 rounded-[12px] pointer-events-none" style={{ backgroundImage: AI_FILL }} />
      {/* Figma 3087:46309: plain 16% white hairline and a muted (#9E9E9E) magic stick; the cyan gradient stroke
          only shows while typing (focus), so the field answers the cursor */}
      <span aria-hidden className="absolute inset-0 rounded-[12px] border border-[rgba(255,255,255,0.16)] pointer-events-none" />
      <span aria-hidden className="pl-ai-stroke absolute inset-0 rounded-[12px] p-px pointer-events-none" style={{ background: AI_STROKE, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude' }} />
      <img alt="" src="/figma/setup/magic-stick-ai.svg" className="relative size-[16px] shrink-0" />
      {ui.finding ? (
        <>
          <p className="relative flex-1 min-w-0 truncate text-[14px] leading-[18px] text-white">{ui.ai}</p>
          <span role="status" className="relative flex gap-[6px] items-center pr-[6px] pl-view-in">
            <Spinner />
            <span className="text-[12px] leading-[16px] text-[#9e9e9e] whitespace-nowrap">Finding groups</span>
          </span>
        </>
      ) : (
        <>
          <input
            ref={inputRef}
            disabled={disabled}
            value={ui.ai}
            onChange={(e) => { const v = e.target.value; setUi((u) => ({ ...u, ai: v })) }}
            className="relative flex-1 min-w-0 bg-transparent outline-none text-[14px] leading-[18px] text-white placeholder:text-[#9e9e9e]"
            placeholder="Describe who you want"
            aria-label="Describe who you want"
          />
          {ready && (
            <button type="submit" aria-label="Find groups" className="pl-ai-send pl-send-in relative flex items-center justify-center size-[28px] shrink-0 rounded-[8px] border border-[rgba(127,224,255,0.75)] bg-[rgba(255,255,255,0.06)] shadow-[0px_0px_8px_0px_rgba(34,184,230,0.35)]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><path d="M7 11.5V2.5M7 2.5L3.5 6M7 2.5L10.5 6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
        </>
      )}
      <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] pointer-events-none" />
    </form>
  )
}

/* ---------- Custom group panel (Figma 3087:51916) ---------- */

function Select({ value, ai }) {
  return (
    <button type="button" className={`pl-btn flex gap-[4px] items-center pl-[10px] pr-[6px] py-[4px] rounded-[8px] border shrink-0 ${ai ? 'bg-[rgba(158,113,255,0.12)] border-[#9e71ff]' : 'bg-[rgba(255,255,255,0.04)] border-[rgba(255,255,255,0.06)]'}`}>
      <span className="text-[12px] leading-[16px] text-white whitespace-nowrap">{value}</span>
      <img alt="" src="/figma/setup/arrow-down-14.svg" className="size-[14px]" />
    </button>
  )
}

function DetailRow({ icon, label, value, ai }) {
  return (
    <div className="flex gap-[10px] items-center px-[12px] py-[6px] w-full border-t border-[rgba(255,255,255,0.06)] first:border-t-0">
      <img alt="" src={icon} className="size-[16px] shrink-0" />
      <p className="flex-1 min-w-0 text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)]">{label}</p>
      {ai && <img alt="" src="/figma/setup/magic-stick-purple.svg" className="size-[14px] shrink-0" />}
      <Select value={value} ai={ai} />
    </div>
  )
}

function CustomGroupPanel({ desc, setDesc, leaving, onClose, onBuild, onAddAnother, reactsTo }) {
  const filled = /crypto|app/i.test(desc)
  const ok = desc.trim().length > 0
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Custom group"
      className={`relative flex flex-col gap-[16px] w-[480px] max-w-[calc(100vw-32px)] px-[24px] py-[20px] rounded-[16px] bg-[#1b1b1c] border border-[rgba(255,255,255,0.12)] shadow-[0px_16px_24px_rgba(0,0,0,0.5)] ${leaving ? 'pl-panel-out' : 'pl-panel-in'}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex gap-[12px] items-center w-full">
        <p className="flex-1 font-medium text-[16px] leading-[22px] text-white">Custom group</p>
        <button type="button" onClick={onClose} aria-label="Close" className="pl-textbtn relative size-[18px] before:absolute before:-inset-[7px] before:content-['']">
          <img alt="" src="/figma/setup/close-circle.svg" className="size-[18px]" />
        </button>
      </div>
      <div className="flex gap-[8px] items-center w-full">
        <p className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.4)] whitespace-nowrap">Reacts to</p>
        <button type="button" className="pl-btn flex gap-[4px] items-center pl-[10px] pr-[8px] py-[4px] rounded-[999px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)]">
          <span className="font-medium text-[12px] leading-[16px] text-white whitespace-nowrap">{reactsTo}</span>
          <img alt="" src="/figma/setup/arrow-down-12w.svg" className="size-[12px]" />
        </button>
      </div>
      <div className="flex flex-col gap-[8px] w-full">
        <p className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.4)]">Narrow it down</p>
        <div className="flex flex-col w-full rounded-[12px] border border-[rgba(255,255,255,0.06)] overflow-hidden">
          <DetailRow icon="/figma/setup/user-rounded.svg" label="Gender" value="Anyone" />
          <DetailRow icon="/figma/setup/clock-circle.svg" label="Age" value="Any" />
          <DetailRow icon="/figma/setup/map-point.svg" label="Location" value={filled ? 'United States' : 'Anywhere'} ai={filled} />
          <DetailRow icon="/figma/setup/star-circle-16.svg" label="Interests" value={filled ? 'Crypto and investing apps' : 'Any'} ai={filled} />
          <button type="button" className="pl-row flex gap-[10px] items-center px-[12px] py-[10px] w-full border-t border-[rgba(255,255,255,0.06)] text-left">
            <img alt="" src="/figma/setup/add-circle.svg" className="size-[16px] shrink-0" />
            <span className="flex-1 text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)]">Add a detail</span>
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-[8px] w-full">
        <p className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.4)]">Rather type it?</p>
        <label className="flex flex-col gap-[12px] min-h-[92px] p-[12px] w-full rounded-[12px] bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.12)] focus-within:border-[rgba(255,255,255,0.24)] transition-colors cursor-text">
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={1}
            aria-label="Describe the group"
            placeholder="Describe who you want"
            className="w-full resize-none bg-transparent outline-none font-medium text-[14px] leading-[18px] text-white placeholder:text-[#9e9e9e] placeholder:font-normal"
          />
          {filled && (
            <span className="flex justify-end w-full">
              <span className="pl-send-in flex gap-[6px] items-center h-[32px] pl-[10px] pr-[12px] rounded-[999px] bg-[rgba(255,255,255,0.06)] border border-[#dff7ff] shadow-[0px_0px_16px_0px_rgba(29,159,214,0.25),0px_0px_8px_0px_rgba(34,184,230,0.43),0px_0px_3px_0px_rgba(127,224,255,0.5)]">
                <img alt="" src="/figma/setup/magic-stick-16.svg" className="size-[16px]" />
                <span className="font-medium text-[12px] leading-[16px] text-white whitespace-nowrap">Filled in 2 details</span>
              </span>
            </span>
          )}
        </label>
      </div>
      <div className="flex gap-[8px] items-center w-full">
        <img alt="" src="/figma/setup/users-group-16.svg" className="size-[16px] shrink-0" />
        <p className="font-medium text-[14px] leading-[18px] text-[#9e9e9e] whitespace-nowrap">Building it uses up to</p>
        <span className="bg-gradient-to-b from-[rgba(255,255,255,0.09)] to-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.12)] shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] rounded-[36px]">
          <img alt="" src="/figma/setup/coin-12.svg" className="size-[12px]" />
          <span className="pl-[2px] text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)]">3,450</span>
        </span>
      </div>
      <div className="flex gap-[8px] items-center w-full pt-[16px] border-t border-[rgba(255,255,255,0.06)]">
        <button type="button" className="pl-textbtn flex flex-1 gap-[6px] items-center min-w-0">
          <img alt="" src="/figma/setup/bookmark.svg" className="size-[16px] shrink-0" />
          <span className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)] whitespace-nowrap">Save to Audiences</span>
        </button>
        <button type="button" onClick={onAddAnother} disabled={!ok} className="pl-btn flex h-[32px] items-center px-[16px] rounded-[999px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)] font-medium text-[14px] leading-[18px] text-white whitespace-nowrap">Add another</button>
        <button type="button" onClick={onBuild} disabled={!ok} className="pl-btn pl-btn-light flex h-[32px] items-center px-[12px] rounded-[999px] bg-[#f5f5f7] shadow-[0px_2px_3px_rgba(0,0,0,0.3)] font-medium text-[14px] leading-[18px] text-[#121214] whitespace-nowrap">Build this group</button>
      </div>
    </div>
  )
}


/* ---------- Ask ---------- */

function Ask({ questions, setQuestions }) {
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)
  const thumbRef = useRef(null)
  const onScroll = () => moveThumb(listRef.current, thumbRef.current)
  useLayoutEffect(onScroll, [questions.length])
  useEffect(() => {
    const el = listRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(onScroll)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const add = (text) => {
    const t = text.trim()
    if (!t) return
    setQuestions((q) => [...q, { text: t, pick: 0, on: true, fresh: true }])
    setDraft('')
    requestAnimationFrame(() => listRef.current?.scrollTo({ top: 9999, behavior: 'smooth' }))
  }
  return (
    <div className="flex flex-col gap-[20px] w-full pl-stagger">
      <div className="flex flex-col gap-[4px]">
        <p className="font-medium text-[14px] leading-[18px]">What should they be asked?</p>
        <p className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.4)]">Every group sees the logo and answers every question.</p>
      </div>
      <div className="flex flex-col gap-[16px] w-full">
        <div className="flex flex-col gap-[8px] w-full">
          <p className="font-medium text-[12px] leading-[16px] text-white">Drafted from your question</p>
          <Glass fill={LIST_FILL} className="h-[max(200px,calc(var(--app-vh,100vh)-478px))] w-full overflow-hidden">
            <div ref={listRef} onScroll={onScroll} className="pl-scroll relative h-full overflow-y-auto overscroll-contain">
              {questions.map((q, i) => (
                <div
                  key={q.text}
                  role="checkbox"
                  aria-checked={q.on}
                  tabIndex={0}
                  onClick={() => setQuestions((all) => all.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))}
                  onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setQuestions((all) => all.map((x, j) => (j === i ? { ...x, on: !x.on } : x))) } }}
                  className={`pl-row pl-group-row flex gap-[8px] items-start px-[12px] py-[10px] w-full outline-none ${i > 0 ? 'shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)]' : ''} ${q.fresh ? 'pl-row-in' : ''}`}
                >
                  <OrbitCheck on={q.on} />
                  <div className="flex flex-1 flex-col gap-[2px] min-w-0">
                    <p className={`text-[14px] leading-[18px] transition-colors ${q.on ? 'text-white' : 'text-[#9e9e9e]'}`}>{q.text}</p>
                    {q.pick ? (
                      <p className="flex gap-[4px] items-baseline text-[12px] leading-[16px] whitespace-nowrap">
                        <span className="text-[#9e9e9e]">Pick</span><span className="text-[rgba(255,255,255,0.85)]">1</span>
                        <span className="text-[#9e9e9e]">of</span><span className="text-[rgba(255,255,255,0.85)]">{q.pick}</span>
                      </p>
                    ) : (
                      <p className="text-[12px] leading-[16px] text-[#9e9e9e]">Written</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div aria-hidden className={FADE} />
            {/* scroll thumb (Figma 3087:46521), moved on the DOM like the Who list */}
            <div ref={thumbRef} aria-hidden className="absolute top-0 right-[4px] w-[4px] rounded-[2px] bg-[rgba(255,255,255,0.16)] pointer-events-none will-change-transform" />
          </Glass>
        </div>
        <Glass
          as="form"
          onSubmit={(e) => { e.preventDefault(); add(draft) }}
          className="flex gap-[8px] items-center pl-[12px] pr-[6px] py-[5px] w-full focus-within:border-[rgba(94,171,255,0.4)] transition-colors"
        >
          <input value={draft} onChange={(e) => setDraft(e.target.value)} className="relative flex-1 min-w-0 bg-transparent outline-none text-[14px] leading-[18px] placeholder:text-[rgba(255,255,255,0.4)]" placeholder="Write your own question" />
          <button type="button" onClick={() => add('Which word best describes this logo?')} className="pl-btn relative flex gap-[4px] items-center pl-[8px] pr-[10px] py-[4px] rounded-[999px] bg-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.1)]">
            <img alt="" src="/figma/magic-stick-12.svg" className="size-[12px]" />
            <span className="text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)]">Suggest</span>
            <span className="flex gap-[2px] items-center"><img alt="" src="/figma/credit.svg" className="size-[12px]" /><span className="text-[12px] leading-[16px] text-[#9e9e9e]">2</span></span>
          </button>
          <Glass as="button" type="submit" aria-label="Add question" radius={8} fill="linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)" className="pl-btn flex items-center justify-center size-[28px]">
            <img alt="" src="/figma/arrow-up-14.svg" className="relative size-[14px]" />
          </Glass>
        </Glass>
      </div>
    </div>
  )
}

/* ---------- Size ---------- */

const DEPTHS = [
  { key: 'Quick', icon: '/figma/bolt.svg', answers: 6, mult: 1 },
  { key: 'Standard', icon: '/figma/layers-min.svg', answers: 12, mult: 2 },
  { key: 'Deep', icon: '/figma/layers.svg', answers: 12, mult: 2 },
]

function Toggle({ on, onChange }) {
  return (
    // Settings/Toggle (761:5276). Off (Figma 3087:46703): dark inset track #181818→#2A2A2A with a 4→14% white
    // hairline, dim grey knob #B4B4B4→#767676. On: blue track, white knob. Both looks are stacked and crossfade
    // (opacity); the knob slides on transform, never `left`.
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="pl-toggle group relative h-[20px] w-[36px] shrink-0 rounded-[10px]">
      <span className="absolute inset-0 rounded-[10px] bg-gradient-to-b from-[#181818] to-[#2a2a2a] shadow-[inset_0px_1px_3px_0px_rgba(0,0,0,0.7)]" />
      <span className="absolute inset-0 rounded-[10px] p-px" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.14))', WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude' }} />
      <span className={`absolute inset-0 rounded-[10px] bg-gradient-to-b from-[#0160de] to-[#4fd1ff] shadow-[0_0_10px_rgba(79,209,255,0.4),inset_0_1px_2px_rgba(0,0,0,0.3)] transition-opacity duration-[240ms] ease-[cubic-bezier(0.215,0.61,0.355,1)] ${on ? 'opacity-100' : 'opacity-0'}`} />
      <span className="pl-toggle-knob absolute left-[2px] top-[2px] size-[16px] rounded-full shadow-[0px_1px_3px_0px_rgba(0,0,0,0.55),0px_2px_6px_0px_rgba(0,0,0,0.25)]" style={{ transform: on ? 'translate3d(16px,0,0)' : 'none' }}>
        <span className="absolute inset-0 rounded-full bg-gradient-to-b from-[#b4b4b4] to-[#767676]" />
        <span className={`absolute inset-0 rounded-full bg-gradient-to-b from-white to-[#d9d9de] transition-opacity duration-[240ms] ${on ? 'opacity-100' : 'opacity-0'}`} />
        <span className="absolute inset-0 rounded-full p-[0.5px]" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.08))', WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude' }} />
      </span>
    </button>
  )
}

function CreditPill() {
  return (
    <div className="bg-gradient-to-b from-[rgba(255,255,255,0.09)] to-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.12)] shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] rounded-[36px]">
      <img alt="" src="/figma/coin-12.svg" className="size-[12px]" />
      <span className="pl-[2px] text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)]">+1,000</span>
    </div>
  )
}

function Size({ depth, setDepth, news, setNews, past, setPast }) {
  const idx = DEPTHS.findIndex((d) => d.key === depth)
  const gated = depth === GATED_DEPTH
  return (
    <div className="flex flex-col gap-[12px] w-full pl-stagger">
      <p className="font-medium text-[14px] leading-[18px]">How deep should it go?</p>
      <div className="flex flex-col gap-[20px] w-full">
        <div className="flex flex-col gap-[8px] w-full">
          <p className="text-[12px] leading-[16px] text-[#9e9e9e]">Answers per group</p>
          {/* Deep on a Starter plan (Figma 3087:52987): the tabs sit in a purple 8% wrapper with the plan note under them */}
          <div className="relative w-full rounded-[12px]">
          <NoteBox tone="purple" aria-hidden className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${gated ? 'opacity-100' : 'opacity-0'}`} />
          {/* depth tabs = the Who toggle's style (3155:53692 / 53693), radii kept at 12 / 8 */}
          <div className="relative flex gap-[2px] p-[4px] rounded-[12px] border border-[rgba(255,255,255,0.16)] w-full" style={{ backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.03), rgba(255,255,255,0.03)), linear-gradient(90deg, #17171a, #17171a)' }}>
            <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_2px_6px_0px_rgba(0,0,0,0.35)] pointer-events-none" />
            <span aria-hidden className="absolute top-[4px] left-[4px] h-[28px] w-[calc((100%-12px)/3)] rounded-[8px] border border-[rgba(255,255,255,0.28)] bg-gradient-to-b from-[rgba(255,255,255,0.14)] to-[rgba(255,255,255,0.05)] shadow-[0px_2px_6px_0px_rgba(0,0,0,0.45)] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: `translateX(calc(${idx} * (100% + 2px)))` }} />
            {DEPTHS.map((d) => (
              <button type="button" key={d.key} onClick={() => setDepth(d.key)} className="relative flex flex-1 basis-0 gap-[6px] h-[28px] items-center justify-center px-[10px] rounded-[8px]">
                <img alt="" src={d.icon} className={`size-[16px] transition-opacity ${depth === d.key ? 'opacity-100' : 'opacity-70'}`} />
                <span className={`font-medium text-[12px] leading-[16px] transition-colors ${depth === d.key ? 'text-white' : 'text-[#9e9e9e]'}`}>{d.key}</span>
              </button>
            ))}
          </div>
          {gated && (
            <div role="status" className="pl-band-in flex items-center justify-between gap-[8px] px-[12px] py-[10px] w-full">
              <p className="text-[12px] leading-[16px] text-[#9e71ff] whitespace-nowrap">Deep is on the Growth plan</p>
              <button type="button" className="pl-textbtn flex gap-[4px] items-center">
                <span className="font-medium text-[12px] leading-[16px] text-[#9e71ff] whitespace-nowrap">Move to Growth</span>
                <img alt="" src="/figma/setup/arrow-right-up-purple-14.svg" className="size-[14px]" />
              </button>
            </div>
          )}
          </div>
          <p className={`pl-dim text-[12px] leading-[16px] ${gated ? 'text-white opacity-40' : 'text-[#9e9e9e]'}`} key={depth}>
            {depth === 'Quick' && (<><span className="text-white">6 answers</span> per group. Standard gives <span className="text-white">12</span>. <span className="text-white">Deep</span> asks why.</>)}
            {depth === 'Standard' && (<><span className="text-white">12 answers</span> per group. <span className="text-white">Deep</span> also asks why.</>)}
            {depth === 'Deep' && 'Adds two why questions where each group split most.'}
          </p>
        </div>
        <div className={`pl-dim flex flex-col gap-[8px] pt-[4px] w-full ${gated ? 'opacity-40 pointer-events-none' : ''}`} inert={gated || undefined}>
          <p className="text-[12px] leading-[16px] text-[#9e9e9e]">More options</p>
          <Glass fill={LIST_FILL} className="flex flex-col px-[16px] py-[4px] w-full [&>div]:relative">
            <div className="flex gap-[8px] items-center py-[8px]">
              <p className="flex-1 text-[14px] leading-[18px] text-[rgba(255,255,255,0.85)]">Where it runs</p>
              <button type="button" className="pl-btn flex gap-[6px] items-center pl-[10px] pr-[8px] py-[6px] rounded-[8px] hover:bg-[rgba(255,255,255,0.06)]">
                <img alt="" src="/figma/flag-us.svg" className="size-[16px]" />
                <span className="text-[14px] leading-[18px] text-[rgba(255,255,255,0.85)] whitespace-nowrap">United States</span>
                <img alt="" src="/figma/arrow-down-12.svg" className="size-[12px]" />
              </button>
            </div>
            <div className="flex gap-[8px] items-center py-[8px]">
              <div className="flex flex-1 gap-[6px] items-center"><p className="text-[14px] leading-[18px] text-[rgba(255,255,255,0.85)] whitespace-nowrap">Use today’s news</p><CreditPill /></div>
              <Toggle on={news} onChange={setNews} />
            </div>
            <div className="flex gap-[8px] items-center py-[8px]">
              <div className="flex flex-1 gap-[6px] items-center"><p className="text-[14px] leading-[18px] text-[rgba(255,255,255,0.85)] whitespace-nowrap">Web as of a past date</p><CreditPill /></div>
              <Toggle on={past} onChange={setPast} />
            </div>
          </Glass>
        </div>
      </div>
    </div>
  )
}

const CTA_GRADIENT = 'linear-gradient(181.17deg, rgb(1, 8, 24) 4.4%, rgb(1, 96, 222) 54.3%, rgb(79, 209, 255) 109.5%)'
const CTA_INNER = 'shadow-[inset_0px_8px_14px_0px_rgba(29,159,214,0.5),inset_0px_-4px_16px_0px_rgba(34,211,197,0.9),inset_0px_2px_6px_0px_rgba(255,255,255,0.55)]'

function RunButton({ credits, onClick }) {
  const countRef = useCountUp(credits)
  return (
    <button type="button" onClick={onClick} className="pl-btn pl-send-ready relative border-[1.5px] border-[rgba(127,224,255,0.9)] shadow-[0px_0px_1px_black,0px_4px_4px_rgba(0,0,0,0.4)] flex gap-[6px] h-[32px] items-center justify-center px-[12px] rounded-[999px]">
      <span aria-hidden className="absolute inset-0 rounded-[999px]" style={{ backgroundImage: CTA_GRADIENT }} />
      <span className="relative font-medium text-[14px] leading-[18px] whitespace-nowrap">Run test</span>
      <span className="relative flex gap-[4px] items-center">
        <img alt="" src="/figma/star-circle.svg" className="size-[14px]" />
        <span ref={countRef} className="font-medium text-[14px] leading-[18px] tabular" />
      </span>
      <span aria-hidden className={`absolute inset-0 rounded-[inherit] ${CTA_INNER}`} />
    </button>
  )
}

// Deep on the Growth plan (Figma 3087:52953): Run test turns into a dimmed glass pill that can't be pressed
function RunLocked({ credits }) {
  return (
    <Glass as="button" type="button" disabled radius={999} className="flex gap-[6px] h-[32px] items-center justify-center px-[12px] cursor-default">
      <span className="relative font-medium text-[14px] leading-[18px] text-[#9e9e9e] whitespace-nowrap">Run test</span>
      <span className="relative flex gap-[4px] items-center">
        <img alt="" src="/figma/star-circle.svg" className="size-[14px] opacity-50" />
        <span className="font-medium text-[14px] leading-[18px] text-[#9e9e9e] tabular">{credits.toLocaleString('en-US')}</span>
      </span>
    </Glass>
  )
}

// Not enough credits (Figma 3087:53137): the run CTA becomes Top up credits, same blue gradient
function TopUpButton() {
  return (
    // Figma 3087:53207: pl 16 / pr 40, the arrow sits 16px from the right edge
    <button type="button" className="pl-btn pl-send-ready pl-send-in relative border-[1.5px] border-[rgba(127,224,255,0.9)] shadow-[0px_0px_1px_black,0px_4px_4px_rgba(0,0,0,0.4)] flex h-[32px] items-center justify-center pl-[16px] pr-[40px] rounded-[999px]">
      <span aria-hidden className="absolute inset-0 rounded-[999px]" style={{ backgroundImage: CTA_GRADIENT }} />
      <span className="relative font-medium text-[14px] leading-[18px] whitespace-nowrap">Top up credits</span>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="absolute right-[14.5px] top-1/2 -translate-y-1/2"><path d="M4 12L12 4M12 10V4H6" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span aria-hidden className={`absolute inset-0 rounded-[inherit] ${CTA_INNER}`} />
    </button>
  )
}

/* ---------- Flow ---------- */

const BALANCE = 6000 // account credits (prototype constant)
const GATED_DEPTH = 'Deep' // not on the current plan
// interest groups also match their topic words in search ("finance" finds both, Figma 3087:49910)
const BASE_GROUPS = GROUPS.map(([name, detail, , interest, face], i) => ({ id: `g${i}`, name, detail, interest: !!interest, face, kw: interest ? 'finance investing money' : '' }))
const NEW_GROUPS = [
  { id: 'n1', name: 'Parents investing monthly', detail: '', tag: 'new' },
  { id: 'n2', name: 'First-time investors 30–39', detail: '', tag: 'new' },
]
const CUSTOM_RE = /crypto|app/i
const CUSTOM_TEXT = 'US adults who use crypto apps'
const FIND_TEXT = 'Parents in their 30s who invest'

export const INITIAL_SETUP = {
  groups: BASE_GROUPS,
  picked: BASE_GROUPS.map((g) => g.id), // the main flow picks all 12 (price 2,804 is for 12)
  questions: QUESTIONS.map(([text, pick]) => ({ text, pick, on: true })),
  depth: 'Quick',
  priceDepth: 'Quick',
  news: false,
  past: false,
  seen: false, // the Who loading skeleton plays once per study
}

// Figma cover order (Running a study: Who, custom group, Ask, Size, error states)
export const SETUP_DEMOS = [
  { id: 'who-loading', label: 'Picking groups for your logo' },
  { id: 'who-picked', label: 'See the 12 you picked' },
  { id: 'who-saved', label: 'No saved groups yet' },
  { id: 'who-search', label: 'Search for a group' },
  { id: 'who-none', label: 'None picked' },
  { id: 'who-typing', label: 'Typing a description' },
  { id: 'who-finding', label: 'Finding groups from a description' },
  { id: 'who-added', label: 'New groups added' },
  { id: 'custom-describe', label: 'Describe who you want' },
  { id: 'custom-panel', label: 'We fill in the details' },
  { id: 'custom-building', label: 'Building, 12 is the most' },
  { id: 'custom-ready', label: 'Ready and swapped in' },
  { id: 'ask', label: 'What should they be asked?' },
  { id: 'size', label: 'How deep should it go?' },
  { id: 'size-deep', label: 'Deep needs the Growth plan' },
  { id: 'size-credits', label: 'Not enough credits' },
]

// a ready custom group takes the top spot; at 12, Men 55+ (or the last picked plain age group) makes room
function finishBuild(s, id) {
  let groups = s.groups.map((g) => (g.id === id ? { ...g, status: 'ready' } : g))
  let picked = s.picked
  if (picked.length >= MAX_GROUPS) {
    const plain = groups.filter((g) => picked.includes(g.id) && !g.custom && !g.interest && !g.detail && !g.tag)
    const out = plain.find((g) => g.name === 'Men 55+') || plain[plain.length - 1]
    if (out) {
      picked = picked.filter((x) => x !== out.id)
      groups = groups.filter((g) => g.id !== out.id)
      groups.splice(groups.findIndex((g) => g.id === id) + 1, 0, { ...out, status: 'made-room' })
    }
  }
  return { ...s, groups, picked: [id, ...picked] }
}

function addFound(s) {
  const have = new Set(s.groups.map((g) => g.id))
  const ids = NEW_GROUPS.map((g) => g.id)
  return { ...s, groups: [...NEW_GROUPS.filter((g) => !have.has(g.id)), ...s.groups], picked: [...ids, ...s.picked.filter((x) => !ids.includes(x))] }
}

const nextCustomId = (groups) => `c${groups.filter((g) => g.custom).length + 1}`
function addBuilding(s, desc) {
  return { ...s, groups: [{ id: nextCustomId(s.groups), name: desc, custom: true, status: 'building' }, ...s.groups] }
}

function demoStart(demo) {
  const seen = { ...INITIAL_SETUP, seen: true }
  const s = { setup: seen, ui: WHO_UI, step: 0 }
  switch (demo) {
    case 'who-loading': return { ...s, setup: INITIAL_SETUP }
    case 'who-picked': return { ...s, ui: { ...WHO_UI, view: 'picked' } }
    case 'who-saved': return { ...s, ui: { ...WHO_UI, tab: 'saved' } }
    case 'who-search': return { ...s, ui: { ...WHO_UI, search: 'finance' } }
    case 'who-none': return { ...s, setup: { ...seen, picked: [] } }
    case 'who-typing': return { ...s, ui: { ...WHO_UI, view: 'picked', ai: FIND_TEXT } }
    case 'who-finding': return { ...s, ui: { ...WHO_UI, view: 'picked', ai: FIND_TEXT, finding: true } }
    case 'who-added': return { ...s, setup: addFound(seen), ui: { ...WHO_UI, view: 'picked' } }
    case 'custom-describe': return { ...s, ui: { ...WHO_UI, ai: CUSTOM_TEXT } }
    case 'custom-panel': return { ...s, ui: { ...WHO_UI, panel: { desc: CUSTOM_TEXT } } }
    case 'custom-building': return { ...s, setup: addBuilding(seen, CUSTOM_TEXT) }
    case 'custom-ready': return { ...s, setup: finishBuild(addBuilding(seen, CUSTOM_TEXT), 'c1') }
    case 'ask': return { ...s, step: 1 }
    case 'size': return { ...s, step: 2 }
    case 'size-deep': return { ...s, setup: { ...seen, depth: 'Deep' }, step: 2 }
    // Figma 3087:53137: Quick, nothing extra, 2,804 needed against a 1,950 balance
    case 'size-credits': return { ...s, setup: { ...seen, balance: 1950 }, step: 2 }
    default: return null
  }
}

export default function SetupFlow({ study, onRun, onCancel, setup: outerSetup, setSetup: setOuterSetup, demo, onStepChange, initialStep = 0 }) {
  // a demo (screen index) starts from its own state; the parent remounts with a new key when it changes
  const [start] = useState(() => demoStart(demo))
  const [ownSetup, setOwnSetup] = useState(() => start?.setup || outerSetup || INITIAL_SETUP)
  const own = !!start || !outerSetup
  const setup = own ? ownSetup : outerSetup
  const setSetup = own ? setOwnSetup : setOuterSetup

  const [step, setStep] = useState(start?.step || initialStep) // initialStep: resuming a study left part-way
  const [dir, setDir] = useState('fwd')
  const [ui, setUi] = useState(start?.ui || WHO_UI)
  const [panelOut, setPanelOut] = useState(false)
  const [justLoaded, setJustLoaded] = useState(false)
  const { picked, questions, depth, news, past, groups: allGroups } = setup
  const set = (k) => (v) => setSetup((s) => ({ ...s, [k]: typeof v === 'function' ? v(s[k]) : v }))
  const setDepth = (v) => setSetup((s) => ({ ...s, depth: v, priceDepth: v === GATED_DEPTH ? s.priceDepth : v }))

  const [leavingStep, setLeavingStep] = useState(null)
  const leaveTimer = useRef(0)
  const go = (n) => {
    if (n === step) return
    setDir(n > step ? 'fwd' : 'back'); setLeavingStep(step); setStep(n)
    // fallback in case animationend never fires (hidden tab)
    clearTimeout(leaveTimer.current); leaveTimer.current = setTimeout(() => setLeavingStep(null), 300)
  }
  useEffect(() => () => clearTimeout(leaveTimer.current), [])
  // tell the app which step is showing (resume notice); on mount too
  const stepCb = useRef(onStepChange)
  useLayoutEffect(() => { stepCb.current = onStepChange })
  useEffect(() => { stepCb.current?.(step) }, [step])

  /* timed states are effects on the state itself, so a demo that starts mid-way plays on from there */
  // 1. first visit: groups are picked for ~1.1s, then the list arrives
  const loading = !setup.seen
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => {
      setSetup((s) => ({ ...s, seen: true }))
      setJustLoaded(true)
    }, 1100)
    return () => clearTimeout(t)
  }, [loading, setSetup])
  useEffect(() => {
    if (!justLoaded) return
    const t = setTimeout(() => setJustLoaded(false), 700)
    return () => clearTimeout(t)
  }, [justLoaded])
  // 2. finding groups from a description: ~1.4s, then 2 new groups at the top of the picked list
  useEffect(() => {
    if (!ui.finding) return
    const t = setTimeout(() => {
      setSetup(addFound)
      setUi((u) => ({ ...u, finding: false, ai: '', view: 'picked', search: null, tab: 'suggested', fresh: NEW_GROUPS.map((g) => g.id) }))
    }, 1400)
    return () => clearTimeout(t)
  }, [ui.finding, setSetup])
  // 3. a custom group builds for ~2.2s, then swaps in
  const buildingId = allGroups.find((g) => g.status === 'building')?.id
  useEffect(() => {
    if (!buildingId) return
    const t = setTimeout(() => setSetup((s) => finishBuild(s, buildingId)), 2200)
    return () => clearTimeout(t)
  }, [buildingId, setSetup])
  // fresh rows animate once
  useEffect(() => {
    if (!ui.fresh.length) return
    const t = setTimeout(() => setUi((u) => ({ ...u, fresh: [] })), 900)
    return () => clearTimeout(t)
  }, [ui.fresh])

  const submitAI = () => {
    const text = ui.ai.trim()
    if (!text || ui.finding) return
    if (CUSTOM_RE.test(text)) { setPanelOut(false); setUi((u) => ({ ...u, ai: '', panel: { desc: text } })) }
    else setUi((u) => ({ ...u, finding: true }))
  }

  // custom group panel: scrim + panel leave on their own short exit, then unmount
  const panelTimer = useRef(0)
  const closePanel = () => {
    if (panelOut) return
    setPanelOut(true)
    clearTimeout(panelTimer.current)
    panelTimer.current = setTimeout(() => { setUi((u) => ({ ...u, panel: null })); setPanelOut(false) }, 170)
  }
  useEffect(() => () => clearTimeout(panelTimer.current), [])
  const build = (keepOpen) => {
    const desc = ui.panel?.desc.trim()
    if (!desc) return
    const id = nextCustomId(allGroups)
    setSetup((s) => addBuilding(s, desc))
    setUi((u) => ({ ...u, view: 'list', search: null, tab: 'suggested', fresh: [id], panel: keepOpen ? { desc: '' } : u.panel }))
    if (!keepOpen) closePanel()
  }
  const panelOpen = !!ui.panel
  const closeRef = useRef(closePanel)
  useLayoutEffect(() => { closeRef.current = closePanel })
  useEffect(() => {
    if (!panelOpen) return
    const onKey = (e) => { if (e.key === 'Escape') closeRef.current() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panelOpen])

  const stageLabel = useMemo(() => <span>{attachmentName(study)}</span>, [study])
  const groups = picked.length
  const qCount = questions.filter((q) => q.on).length
  const gated = depth === GATED_DEPTH
  const mult = DEPTHS.find((d) => d.key === (gated ? setup.priceDepth || 'Quick' : depth)).mult
  const credits = Math.round((2804 / 12) * groups * mult) + (news ? 1000 : 0) + (past ? 1000 : 0)
  const balance = setup.balance ?? BALANCE
  const short = !gated && credits > balance
  const whoBlocked = loading || groups === 0 || groups > MAX_GROUPS

  let pillLabel
  if (loading) pillLabel = 'Picking groups'
  else if (groups === 0) pillLabel = 'No groups picked'
  else pillLabel = (<><span key={groups} className="pl-count">{groups}</span> {groups === 1 ? 'group' : 'groups'} picked</>)

  return (
    <div className="relative flex h-full w-full p-[4px] bg-[#0e0e0e]">
      <div className="relative flex w-full h-full min-h-0 rounded-[12px] overflow-hidden" inert={panelOpen || undefined}>
        {/* left panel */}
        <div className="relative flex flex-col w-[420px] min-[1600px]:w-[460px] h-full shrink-0 bg-[#131313] rounded-tl-[12px] rounded-bl-[12px] rounded-br-[12px] overflow-hidden" data-name="Panel">
          <PanelGlow scaled />
          <Header onCancel={step > 0 ? onCancel : undefined} />
          <div className="relative flex flex-1 flex-col justify-between min-h-0 px-[20px] pt-[24px] pb-[24px]">
            <div className="flex flex-col gap-[24px] w-full">
              <AttachmentRow study={study} />
              <div className="flex flex-col gap-[24px] w-full">
                <Stepper current={step} onStepClick={(n) => { if (!(step === 0 && n > 0 && whoBlocked)) go(n) }} />
                {/* the leaving step keeps its instance (same key) and plays a short exit on top while the next one comes in */}
                <div className="relative">
                  {[leavingStep, step].map((n, i) => {
                    if (n == null || (i === 0 && n === step)) return null
                    const out = i === 0
                    return (
                      <div
                        key={n}
                        className={out ? `absolute inset-x-0 top-0 pl-leaving ${dir === 'fwd' ? 'pl-step-out-fwd' : 'pl-step-out-back'}` : dir === 'fwd' ? 'pl-step-fwd' : 'pl-step-back'}
                        aria-hidden={out || undefined}
                        inert={out || undefined}
                        onAnimationEnd={out ? (e) => { if (e.target === e.currentTarget) setLeavingStep(null) } : undefined}
                      >
                        {n === 0 && <Who setup={setup} setSetup={setSetup} ui={ui} setUi={setUi} loading={loading} justLoaded={justLoaded} onSubmitAI={submitAI} autoFocusAI={demo === 'who-typing' || demo === 'custom-describe'} />}
                        {n === 1 && <Ask questions={questions} setQuestions={set('questions')} />}
                        {n === 2 && <Size depth={depth} setDepth={setDepth} news={news} setNews={set('news')} past={past} setPast={set('past')} />}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {step < 2 ? (
              <div className="flex items-center justify-between w-full">
                {step === 0 ? (
                  <CountPill icon="/figma/users-group.svg" open={ui.view === 'picked' && !loading && ui.tab === 'suggested' && ui.search == null} onClick={loading ? undefined : () => setUi((u) => ({ ...u, view: u.view === 'picked' && u.tab === 'suggested' && u.search == null ? 'list' : 'picked', tab: 'suggested', search: null }))}>
                    {pillLabel}
                  </CountPill>
                ) : (
                  <CountPill icon="/figma/checklist.svg"><span key={qCount} className="pl-count">{qCount}</span> {qCount === 1 ? 'question' : 'questions'}</CountPill>
                )}
                <ContinueButton onClick={() => go(step + 1)} disabled={step === 0 ? whoBlocked : qCount === 0} />
              </div>
            ) : (
              <div className="flex flex-col gap-[12px] w-full">
                {short ? (
                  // Credits note (Figma 3087:53201): lime note container, the two numbers in white
                  <NoteBox tone="lime" role="status" className="pl-band-in px-[16px] py-[12px] w-full">
                    <p className="relative text-[12px] leading-[16px] text-[#d4f25c]">
                      This run needs up to <span className="text-white tabular">{credits.toLocaleString('en-US')}</span> credits. You have <span className="text-white tabular">{balance.toLocaleString('en-US')}</span>.
                    </p>
                  </NoteBox>
                ) : !gated && (
                  <p className="text-[12px] leading-[16px] text-[#9e9e9e]">
                    {groups} {groups === 1 ? 'group' : 'groups'} at {depth} depth. You pay what the run uses, never more than this.
                  </p>
                )}
                <div className="flex items-center justify-between w-full">
                  <Glass as="button" type="button" onClick={() => go(1)} radius={999} className="pl-btn flex h-[32px] items-center px-[16px] font-medium text-[14px] leading-[18px]">
                    <span className="relative">Back</span>
                  </Glass>
                  {gated ? <RunLocked credits={credits} /> : short ? <TopUpButton /> : <RunButton credits={credits} onClick={() => onRun?.({ credits })} />}
                </div>
              </div>
            )}
          </div>
        </div>
        <Stage urlLabel={stageLabel} />
      </div>

      {ui.panel && (
        // Custom group (Figma 3087:51650): scrim over the whole screen, panel centred
        <div className={`absolute inset-0 z-50 flex items-center justify-center p-[16px] bg-[rgba(0,0,0,0.5)] ${panelOut ? 'pl-scrim-out' : 'pl-scrim-in'}`} onClick={closePanel}>
          <CustomGroupPanel
            desc={ui.panel.desc}
            setDesc={(d) => setUi((u) => ({ ...u, panel: { desc: d } }))}
            leaving={panelOut}
            reactsTo={attachmentName(study)}
            onClose={closePanel}
            onBuild={() => build(false)}
            onAddAnother={() => build(true)}
          />
        </div>
      )}
    </div>
  )
}
