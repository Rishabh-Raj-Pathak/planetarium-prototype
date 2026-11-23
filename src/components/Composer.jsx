import { useEffect, useRef, useState } from 'react'
import TypeMenu from './TypeMenu.jsx'
import './run-start-states.css'

/* Start screen chat box, built from Figma:
   empty 3087:45116 (Start: the chat box), menu 3087:45715 (pick Logo),
   attached + note 3087:45960 (the mark added and the question asked).
   Real input: type a question, attach or drop an image, Enter sends.
   Invalid file 3087:52550: a file that isn't PNG/JPG or is over 40 MB turns the chip red,
   the box gets a red wash and an error note, send is off until it's removed or replaced.
   Left off 3087:53658: `resume` ({ step, title }) shows the notice under the box. */

const imgClip = '/figma/start/e8e0b.svg'
const imgDown = '/figma/start/8e63c.svg'
const imgUp = '/figma/start/cdb20.svg'
const imgNote = '/figma/added/b8667.svg'
const imgDanger = '/figma/composer-danger-14.svg'
const imgSendOff = '/figma/composer-send-off.svg'
const imgResume = '/figma/resume-14.svg'
const imgChevron = '/figma/chevron-right-12.svg'

const MAX_BYTES = 40 * 1024 * 1024
const isValidFile = (f) => (/^image\/(png|jpeg)$/.test(f.type) || /\.(png|jpe?g)$/i.test(f.name)) && f.size <= MAX_BYTES
const DEMO_INVALID = {
  file: { name: 'Logo mark.png', url: '/figma/composer-logo-mark.svg', isImage: true, invalid: true },
  text: 'Would you sign up for a crypto platform that uses this logo?',
}

const BOX =
  "border border-[rgba(255,255,255,0.04)] shadow-[0px_4.889px_4.889px_rgba(0,0,0,0.08),0px_2.444px_2.444px_rgba(0,0,0,0.12),0px_14px_15px_rgba(0,0,0,0.15)] flex flex-col gap-[24px] items-start pb-[12px] pt-[16px] px-[16px] relative rounded-[20px] w-full transition-colors duration-150"

export default function Composer({ onSend, demo = null, resume = null, onResume, onDiscard }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [type, setType] = useState('Logo')
  const [file, setFile] = useState(() => (demo === 'invalid' ? DEMO_INVALID.file : null)) // { name, url, isImage, invalid }
  const [text, setText] = useState(() => (demo === 'invalid' ? DEMO_INVALID.text : ''))
  // left-off notice: 'in' while shown, 'out' while it leaves (140ms), 'gone' after Discard
  const [resumePhase, setResumePhase] = useState('in')
  const [prevResume, setPrevResume] = useState(resume)
  if (resume !== prevResume) { setPrevResume(resume); setResumePhase('in') }
  const showResume = !!resume && resumePhase !== 'gone'
  const [dragging, setDragging] = useState(false)
  const wrapRef = useRef(null)
  const inputRef = useRef(null)
  const fileRef = useRef(null)
  const invalid = !!file?.invalid
  const ready = text.trim().length > 0 && !invalid
  const filled = text.trim().length > 0 || !!file

  useEffect(() => { inputRef.current?.focus() }, [])

  // grow the textarea with its content
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = '0px'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [text])

  // close the menu on outside click / Esc
  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e) => { if (!wrapRef.current?.contains(e.target)) setMenuOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey) }
  }, [menuOpen])

  const takeFile = (f) => {
    if (!f) return
    setFile({ name: f.name, url: URL.createObjectURL(f), isImage: f.type.startsWith('image/'), invalid: !isValidFile(f) })
    inputRef.current?.focus()
  }

  const onMenuClick = (e) => {
    const row = e.target.closest('.pl-menu > div')
    if (!row) return
    const label = row.querySelector('p')?.textContent?.trim()
    if (label) setType(label)
    setMenuOpen(false)
    inputRef.current?.focus()
  }

  useEffect(() => {
    if (resumePhase !== 'out') return
    const t = setTimeout(() => { setResumePhase('gone'); onDiscard?.() }, 140)
    return () => clearTimeout(t)
  }, [resumePhase, onDiscard])

  const send = () => {
    if (!ready) return
    onSend?.({ text: text.trim(), file, type })
  }

  return (
    <div ref={wrapRef} className="relative w-full">
      <div className="flex flex-col items-start relative rounded-[20px] w-full">
        {/* note container (3087:53862): blue wash from the left and bottom + inner blue glow + 4% hairline, faded in on its own layer */}
        <div aria-hidden className={`pl-err-layer absolute inset-0 rounded-[20px] border border-[rgba(255,255,255,0.04)] ${!invalid && (filled || showResume) ? 'is-on' : ''}`}>
          <div className="absolute inset-0 rounded-[20px]" style={{ backgroundImage: 'linear-gradient(90deg, rgba(94, 171, 255, 0.1) 0%, rgba(94, 171, 255, 0) 56%), linear-gradient(180deg, rgba(94, 171, 255, 0) 0%, rgba(94, 171, 255, 0.04) 72%, rgba(94, 171, 255, 0.14) 100%)' }} />
          <div className="absolute inset-0 rounded-[20px] shadow-[inset_0px_-2px_12px_0px_rgba(94,171,255,0.2)]" />
        </div>
        {/* invalid file: red wash from the left and bottom + inner red glow (3087:52753), faded in on its own layer */}
        <div aria-hidden className={`pl-err-layer absolute inset-0 rounded-[20px] ${invalid ? 'is-on' : ''}`}>
          <div className="absolute inset-0 rounded-[20px]" style={{ backgroundImage: 'linear-gradient(90deg, rgba(255, 107, 107, 0.1) 0%, rgba(255, 107, 107, 0) 56%), linear-gradient(180deg, rgba(255, 107, 107, 0) 0%, rgba(255, 107, 107, 0.04) 72%, rgba(255, 107, 107, 0.14) 100%)' }} />
          <div className="absolute inset-0 rounded-[20px] shadow-[inset_0px_-2px_12px_0px_rgba(255,107,107,0.2)]" />
        </div>
        <div
          className={`${BOX} ${filled ? 'bg-[#161618]' : 'bg-[rgba(255,255,255,0.04)]'} ${dragging ? 'border-[rgba(94,171,255,0.6)]' : ''}`}
          onClick={(e) => { if (!e.target.closest('button, textarea')) inputRef.current?.focus() }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); takeFile(e.dataTransfer.files?.[0]) }}
        >
          <div className="flex flex-col gap-[12px] items-start w-full cursor-text">
            {file && (
              <div className={`pl-pop pl-file-chip group relative flex gap-[10px] items-center pl-[6px] pr-[8px] py-[6px] rounded-[12px] border ${invalid ? 'bg-[rgba(255,107,107,0.08)] border-[rgba(255,107,107,0.16)] shadow-[inset_0px_-2px_8px_0px_rgba(255,107,107,0.16)]' : 'bg-[rgba(255,255,255,0.04)] border-[rgba(255,255,255,0.06)]'}`}>
                <div className={`border border-[rgba(255,255,255,0.06)] relative rounded-[8px] size-[36px] overflow-hidden bg-[#1c1c1c] ${invalid ? 'opacity-40' : ''}`}>
                  {file.isImage && <img alt="" className="absolute inset-0 size-full object-cover" src={file.url} />}
                </div>
                <div className="flex flex-col gap-[2px] items-start leading-[16px] text-[12px] whitespace-nowrap max-w-[220px]">
                  <p className="font-medium text-white truncate max-w-full">{file.name}</p>
                  {invalid
                    ? <p className="text-[#ff6b6b]">Invalid format</p>
                    : <p className="text-[#9e9e9e]">{file.isImage ? 'Image' : 'File'}</p>}
                </div>
                {/* Figma shows the chip without a remove control: it appears on hover / keyboard focus only */}
                <button type="button" onClick={() => setFile(null)} aria-label="Remove file" className="absolute -right-[8px] -top-[8px] size-[20px] rounded-full grid place-items-center bg-[#2a2a2c] border border-[rgba(255,255,255,0.12)] text-[#9e9e9e] hover:text-white text-[12px] leading-none opacity-0 scale-90 transition-[opacity,scale] duration-150 group-hover:opacity-100 group-hover:scale-100 focus-visible:opacity-100 focus-visible:scale-100">
                  ×
                </button>
              </div>
            )}
            <textarea
              ref={inputRef}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder="Describe what to test or drop the file"
              className="w-full resize-none bg-transparent outline-none text-[14px] leading-[18px] text-white placeholder:text-[#9e9e9e] caret-[#5eabff]"
            />
          </div>

          <div className="flex items-end justify-between w-full">
            <div className="flex gap-[8px] items-center">
              <button type="button" className="pl-chip border border-[rgba(255,255,255,0.04)] flex h-[28px] items-center px-[8px] rounded-[999px]" onClick={() => fileRef.current?.click()} aria-label="Attach a file">
                <img alt="" className="size-[12px]" src={imgClip} />
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => { takeFile(e.target.files?.[0]); e.target.value = '' }} />
              <button
                type="button"
                className={`pl-chip border border-[rgba(255,255,255,0.04)] flex gap-[6px] h-[28px] items-center pl-[10px] pr-[8px] rounded-[999px] ${menuOpen ? 'opacity-100 bg-[rgba(255,255,255,0.06)]' : 'opacity-80'}`}
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
              >
                <span className="flex gap-[4px] items-center text-[12px] leading-[16px] whitespace-nowrap">
                  <span className="text-[#9e9e9e]">Test</span>
                  <span className="text-white">{type}</span>
                </span>
                <img alt="" className={`size-[12px] transition-transform duration-150 ${menuOpen ? 'rotate-180' : ''}`} src={imgDown} />
              </button>
            </div>
            <button
              type="button"
              onClick={send}
              disabled={!ready}
              aria-label="Send"
              className={invalid
                ? 'pl-send flex h-[28px] items-center px-[13px] relative rounded-[999px] bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] cursor-default'
                : `pl-send border-[1.5px] border-[rgba(127,224,255,0.9)] shadow-[0px_0px_1px_black,0px_4px_4px_rgba(0,0,0,0.4)] flex h-[28px] items-center px-[13.5px] relative rounded-[999px] ${ready ? 'opacity-100 pl-send-ready' : showResume ? 'opacity-100 cursor-default' : 'opacity-40 cursor-default'}`}
            >
              {invalid ? (
                <img alt="" className="relative size-[14px]" src={imgSendOff} />
              ) : (
                <>
                  <span aria-hidden className="absolute inset-0 rounded-[999px]" style={{ backgroundImage: 'linear-gradient(183.58deg, rgb(1, 8, 24) 4.4%, rgb(1, 96, 222) 54.3%, rgb(79, 209, 255) 109.5%)' }} />
                  <img alt="" className="relative size-[14px]" src={imgUp} />
                  <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_8px_14px_0px_rgba(29,159,214,0.5),inset_0px_-4px_16px_0px_rgba(34,211,197,0.9),inset_0px_2px_6px_0px_rgba(255,255,255,0.55)]" />
                </>
              )}
            </button>
          </div>
        </div>

        {invalid ? (
          <div key="err" role="alert" className="pl-pop relative flex gap-[6px] items-center px-[16px] py-[12px] w-full">
            <img alt="" className="size-[14px] shrink-0" src={imgDanger} />
            <p className="leading-[16px] text-[12px] text-[#ff6b6b] whitespace-nowrap">Invalid format</p>
            <p className="leading-[16px] text-[12px] text-[#9e9e9e]">Upload a PNG or JPG under 40 MB, or paste a link</p>
          </div>
        ) : showResume ? (
          <div key="resume" className={`${resumePhase === 'out' ? 'pl-resume-out' : 'pl-resume-in'} flex gap-[8px] items-center px-[16px] py-[12px] w-full`}>
            <img alt="" className="size-[14px] shrink-0" src={imgResume} />
            <p className="flex-1 min-w-0 truncate leading-[16px] text-[12px] text-[#5eabff]">
              Left off at {resume.step} on {resume.title}
            </p>
            <div className="flex gap-[16px] items-center shrink-0">
              <button type="button" onClick={() => setResumePhase('out')} className="pl-link pl-link-muted leading-[16px] text-[12px] text-[#9e9e9e] whitespace-nowrap">
                Discard
              </button>
              <button type="button" onClick={() => onResume?.()} className="pl-link pl-link-strong flex gap-[4px] items-center">
                <span className="font-medium leading-[16px] text-[12px] text-white whitespace-nowrap">Continue</span>
                <img alt="" className="size-[12px]" src={imgChevron} />
              </button>
            </div>
          </div>
        ) : filled && (
          <div key="note" className="pl-pop flex gap-[4px] items-center px-[16px] py-[12px] w-full">
            <img alt="" className="size-[14px]" src={imgNote} />
            <p className="flex-1 leading-[16px] text-[12px] text-[#5eabff]">
              Picking who reacts uses about 4 credits. You see the full price before anything runs.
            </p>
          </div>
        )}
      </div>

      {menuOpen && (
        <div className="pl-menu-pos absolute left-[52px] top-[calc(100%-2px)] z-30">
          <TypeMenu onMenuClick={onMenuClick} />
        </div>
      )}
    </div>
  )
}
