import RingFill from './RingFill.jsx'

/* App sidebar, from the run frames (Figma 3777:13042), Overview (3728:14563) and Results (3726:16191).
   The study sits in Running with its run badge while it runs, then moves to Completed with "Now". */

const F = '/figma/logo-flow'
const SELECTED = 'lf-selected'

// The same idea as the stage, tiny: their logo inside a ring that fills as it runs (dev handoff "Small sizes")
export function RunBadge({ size = 16, progress, logo }) {
  const pad = size === 16 ? 3 : Math.round(size * 0.19)
  const inner = size - pad * 2
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <RingFill size={size} stroke={size === 16 ? 1.5 : 2} progress={progress} color="#5EABFF" track="rgba(255,255,255,0.12)" className="absolute inset-0" />
      <img alt="" src={logo} className="absolute object-contain" style={{ left: pad, top: pad, width: inner, height: inner, borderRadius: inner / 4 }} />
    </div>
  )
}

function Header({ label, open }) {
  return (
    <div className="flex gap-[4px] h-[28px] items-center px-[12px] w-full">
      <p className="text-[12px] leading-[16px] text-[#9e9e9e] whitespace-nowrap">{label}</p>
      <img alt="" src={open ? `${F}/sb-8e63c.svg` : `${F}/arrow-right-12.svg`} className="size-[12px]" />
    </div>
  )
}

function Row({ children, selected, onClick, className = '' }) {
  return (
    <div onClick={onClick} className={`flex gap-[8px] h-[32px] items-center px-[12px] w-full shrink-0 ${selected ? `${SELECTED} rounded-[10px]` : 'rounded-[8px]'} ${onClick ? 'lf-row-btn' : ''} ${className}`}>
      {children}
    </div>
  )
}

const name = 'flex-1 min-w-0 text-[14px] leading-[18px] overflow-hidden text-ellipsis whitespace-nowrap'
const date = 'shrink-0 text-[12px] leading-[16px] text-[rgba(255,255,255,0.4)] whitespace-nowrap'

export default function Sidebar({ view, study, running, progress, onOverview, onStudy }) {
  const results = view === 'results'
  const overview = view === 'overview'
  const studyRow = (selected, done) => (
    <Row selected={selected} onClick={onStudy}>
      <p className={`${name} text-white`}>{study.name}</p>
      {done ? <p className={date}>Now</p> : <RunBadge progress={progress} logo={study.logo.src} />}
    </Row>
  )
  return (
    <div className="lf-sidebar">
      <div className="flex h-[48px] items-center justify-between pb-[12px] pt-[16px] px-[12px] w-full shrink-0">
        <img alt="" src={`${F}/sb-9aed6.svg`} className="size-[20px]" />
        <img alt="" src={`${F}/sb-aa0e7.svg`} className="size-[16px]" />
      </div>
      <div className="relative flex flex-1 flex-col gap-[20px] min-h-0 overflow-hidden pb-[8px] pt-[12px] px-[8px] w-full">
        <div className="flex flex-col gap-[12px] w-full shrink-0">
          <div className="lf-chip flex items-center justify-between px-[12px] py-[10px] rounded-[10px] w-full">
            <div className="flex gap-[6px] items-center">
              <img alt="" src={`${F}/sb-103fc.svg`} className="size-[20px]" />
              <p className="text-[14px] leading-[18px] text-white">Studio Maydit</p>
            </div>
            <img alt="" src={`${F}/sb-7a84f.svg`} className="size-[14px]" />
          </div>
          <div className="flex flex-col gap-[8px] w-full">
            <div className="lf-newtest flex gap-[10px] h-[36px] items-center px-[12px] rounded-[10px] w-full">
              <img alt="" src={`${F}/sb-7d69a.svg`} className="size-[16px]" />
              <p className="text-[14px] leading-[18px] text-white">New test</p>
            </div>
            <div className="flex gap-[10px] h-[36px] items-center px-[12px] rounded-[10px] w-full bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.04)]">
              <div className="flex flex-1 gap-[10px] items-center">
                <img alt="" src={`${F}/sb-1be4c.svg`} className="size-[16px]" />
                <p className="text-[14px] leading-[18px] text-[rgba(255,255,255,0.4)]">Search</p>
              </div>
              <p className="text-[12px] leading-[16px] text-[#9e9e9e]">⌘K</p>
            </div>
          </div>
          <div className="flex flex-col w-full">
            <div onClick={onOverview} className={`lf-row-btn flex gap-[10px] h-[36px] items-center px-[12px] rounded-[10px] w-full ${overview ? SELECTED : ''}`}>
              <img alt="" src={`${F}/sb-ea1c3.svg`} className="size-[16px]" />
              <p className="text-[14px] leading-[18px] text-white">Overview</p>
            </div>
            <div className="flex gap-[10px] h-[36px] items-center px-[12px] rounded-[10px] w-full">
              <img alt="" src={`${F}/sb-e3a34.svg`} className="size-[16px]" />
              <p className="text-[14px] leading-[18px] text-[#9e9e9e]">Audiences</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-[12px] w-full shrink-0">
          <div className="flex flex-col w-full">
            <Header label="Folders" open={!results} />
            {!results && ['Seasonal ads', 'Website tests', 'Hiring freelancers'].map((f) => (
              <div key={f} className="flex gap-[10px] h-[32px] items-center px-[12px] rounded-[8px] w-full">
                <img alt="" src={`${F}/sb-77cdd.svg`} className="size-[14px]" />
                <p className={`${name} text-[rgba(255,255,255,0.85)]`}>{f}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col w-full">
            <Header label="Running" open />
            {running && studyRow(view === 'run', false)}
            {['Freelancer video ad', 'How teams hire freelancers'].map((t) => (
              <Row key={t}>
                <p className={`${name} text-white`}>{t}</p>
                <img alt="" src={`${F}/sb-89b86.svg`} className="size-[14px]" />
              </Row>
            ))}
            <Row>
              <p className={`${name} lf-shimmer-text`}>Welcome email test</p>
              <p className={date}>4 min</p>
            </Row>
          </div>
          <div className="flex flex-col w-full">
            <Header label="Drafts" open={!results} />
            {!results && [['Checkout page flow', 'Oct 15'], ['Homepage hero', 'Oct 12']].map(([t, d]) => (
              <Row key={t}><p className={`${name} text-[rgba(255,255,255,0.85)]`}>{t}</p><p className={date}>{d}</p></Row>
            ))}
          </div>
          <div className="flex flex-col w-full">
            <Header label="Completed" open />
            {!running && studyRow(results, true)}
            {!results && [['Freelancer hiring: headline', 'Oct 25'], ['Prime Day banner', 'Oct 23'], ['Holiday landing page', 'Oct 20']].map(([t, d]) => (
              <Row key={t}><p className={`${name} text-[rgba(255,255,255,0.85)]`}>{t}</p><p className={date}>{d}</p></Row>
            ))}
            <div className="flex h-[32px] items-center pl-[12px] w-full">
              <p className="text-[14px] leading-[18px] text-[rgba(255,255,255,0.4)]">Show more</p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-[40px] bg-gradient-to-b from-[rgba(14,14,14,0)] to-[#0e0e0e] pointer-events-none" />
      </div>
      <div className="flex flex-col gap-[8px] pb-[8px] px-[8px] w-full shrink-0">
        <div className="flex h-[36px] items-center px-[12px] py-[8px] rounded-[8px] w-full">
          <div className="flex gap-[8px] items-center">
            <img alt="" src={`${F}/sb-1ba7c.svg`} className="size-[16px]" />
            <p className="text-[12px] leading-[16px] whitespace-nowrap"><span className="text-white">1,096,672 </span><span className="text-[#9e9e9e]">credits left</span></p>
          </div>
        </div>
        <div className="lf-chip border border-[rgba(255,255,255,0.04)] flex items-center justify-between px-[12px] py-[10px] rounded-[10px] w-full">
          <div className="flex gap-[8px] items-center">
            <img alt="" src={`${F}/sb-avatar.png`} className="size-[20px] rounded-full" />
            <p className="text-[14px] leading-[18px] text-white">Zac Stern</p>
          </div>
          <img alt="" src={`${F}/sb-0cd1d.svg`} className="size-[16px]" />
        </div>
      </div>
    </div>
  )
}
