/* Overview tab sections rebuilt from Figma 3087:34804 (Content of "Study overview: full page" 3087:34710), Nov 22.
   Copied literally from Figma. Fluid: bars that stretch in Figma's layout use % widths and background patterns.
   Animation: shared reveal classes from src/index.css (pl-rv-*, pl-hov-*), count-up via data-count. */
import './overview.css'

const A = '/figma/overview/'
const ins = (v) => ({ inset: v.replace(/_/g, ' ') })
const imgInfo = A + 'c87ea.svg'
const imgChatRoundLine = A + '89b86.svg'
const imgCopy = A + '0ad95.svg'
const imgLightbulb = A + '43d14.svg'
const imgCoin = A + '0f066.svg'

const T = {
  primary: 'text-[color:var(--text\\/primary,white)]',
  secondary: 'text-[color:var(--text\\/secondary,rgba(255,255,255,0.85))]',
  muted: 'text-[color:var(--text\\/muted,#9e9e9e)]',
  faint: 'text-[color:var(--text\\/faint,rgba(255,255,255,0.4))]',
}

function Info() {
  return (
    <div className="relative shrink-0 size-[14px]" data-name="info">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInfo} />
    </div>
  )
}

function SectionTitle({ title, sub, subClass = 'max-w-[560px] w-full' }) {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-name="title-block">
      <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-name="title-row">
        <p className={`[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] ${T.primary} whitespace-nowrap`}>{title}</p>
        <Info />
      </div>
      <p className={`[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] ${T.secondary} ${subClass}`}>{sub}</p>
    </div>
  )
}

function Pill({ tone, children }) {
  const tones = {
    green: ['from-[rgba(0,212,146,0.2)] to-[rgba(0,212,146,0.1)]', 'text-[color:var(--accent\\/green,#00d492)]'],
    orange: ['from-[rgba(255,153,84,0.16)] to-[rgba(255,153,84,0.06)]', 'text-[color:var(--accent\\/orange,#ff9954)]'],
  }[tone]
  return (
    <div className={`bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex ${tones[0]} gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0`} data-name="Settings/Pill">
      <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-name="Label wrap">
        <p className={`[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${tones[1]} whitespace-nowrap`}>{children}</p>
      </div>
    </div>
  )
}

/* ---------- 1. Top answer (3087:34852) ---------- */
const DONUT_DOTS = [
  [137, 87, 'rgba(0,212,146,0.4)'], [137, 94, 'rgba(158,113,255,0.16)'], [135, 100, 'rgba(158,113,255,0.16)'], [133, 106, 'rgba(158,113,255,0.16)'],
  [130, 112, 'rgba(158,113,255,0.16)'], [127, 117, 'rgba(158,113,255,0.16)'], [122, 122, 'rgba(158,113,255,0.16)'], [117, 127, 'rgba(158,113,255,0.18)'],
  [112, 130, 'rgba(158,113,255,0.2)'], [106, 133, 'rgba(158,113,255,0.23)'], [100, 135, 'rgba(158,113,255,0.25)'], [94, 137, 'rgba(158,113,255,0.28)'],
  [87, 137, 'rgba(158,113,255,0.3)'], [80, 137, 'rgba(158,113,255,0.33)'], [74, 135, 'rgba(158,113,255,0.35)'], [68, 133, 'rgba(158,113,255,0.38)'],
  [62, 130, 'rgba(158,113,255,0.4)'], [57, 127, 'rgba(158,113,255,0.42)'], [52, 122, 'rgba(158,113,255,0.45)'], [47, 117, 'rgba(158,113,255,0.48)'],
  [44, 112, 'rgba(158,113,255,0.5)'], [41, 106, 'rgba(158,113,255,0.52)'], [39, 100, 'rgba(158,113,255,0.55)'], [37, 94, 'rgba(158,113,255,0.57)'],
  [37, 87, 'rgba(158,113,255,0.6)'], [37, 80, 'rgba(158,113,255,0.62)'], [39, 74, 'rgba(158,113,255,0.65)'], [41, 68, 'rgba(158,113,255,0.67)'],
  [44, 62, 'rgba(158,113,255,0.69)'], [47, 57, 'rgba(158,113,255,0.72)'], [52, 52, 'rgba(158,113,255,0.74)'], [57, 47, 'rgba(255,255,255,0.12)'],
  [62, 44, 'rgba(255,255,255,0.12)'], [68, 41, 'rgba(255,255,255,0.12)'], [74, 39, 'rgba(255,255,255,0.12)'], [80, 37, 'rgba(255,255,255,0.12)'],
  [87, 37, 'rgba(255,255,255,0.12)'], [94, 37, 'rgba(255,255,255,0.12)'], [100, 39, 'rgba(255,255,255,0.12)'], [106, 41, 'rgba(255,255,255,0.12)'],
  [112, 44, 'rgba(255,255,255,0.12)'], [117, 47, 'rgba(255,255,255,0.12)'], [122, 52, 'rgba(255,255,255,0.12)'], [127, 57, 'rgba(255,255,255,0.12)'],
  [130, 62, 'rgba(0,212,146,0.43)'], [133, 68, 'rgba(0,212,146,0.55)'], [135, 74, 'rgba(0,212,146,0.67)'], [137, 80, 'rgba(0,212,146,0.78)'],
]

function LegendRow({ swatch, shine, label, children, i }) {
  return (
    <div className="pl-rv-fade content-stretch flex gap-[8px] items-start overflow-clip relative shrink-0" style={{ '--i': i }}>
      <div className="h-[16px] relative shrink-0 w-[8px]" data-name="Chart">
        <div className="absolute left-0 pointer-events-none rounded-[2px] size-[8px] top-[4px]" data-name="Swatch">
          <div aria-hidden className={`absolute bg-gradient-to-b ${swatch} inset-0 rounded-[2px]`} />
          <div className={`absolute inset-0 rounded-[inherit] ${shine}`} />
        </div>
      </div>
      <div className="[word-break:break-word] content-stretch flex flex-col gap-[2px] items-start leading-[16px] overflow-clip relative shrink-0 text-[12px] whitespace-nowrap">
        <p className={`font-['Geist'] font-medium relative shrink-0 ${T.muted}`}>{label}</p>
        {children}
      </div>
    </div>
  )
}

export function TopAnswer() {
  return (
    <div className="content-stretch flex items-start relative shrink-0 w-full" data-node-id="3087:34852" data-name="Most people wouldnt ctn">
      <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px px-[28px] py-[24px] relative self-stretch" data-node-id="3087:34853">
        <div className="content-stretch flex items-center relative shrink-0 w-full">
          <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative">
            <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full">
              <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full">
                <p className={`font-['Archivo'] font-semibold leading-[36px] relative shrink-0 text-[30px] ${T.primary} tracking-[-0.3px] w-[456px] max-w-full`} style={{ fontVariationSettings: '"wdth" 100' }}>
                  Most people wouldn’t sign up for a crypto platform with this logo.
                </p>
                <p className={`font-['Geist'] font-normal leading-[22px] relative shrink-0 text-[14px] ${T.secondary} w-full`}>
                  64% said no and 9% said yes. Nearly half called the logo generic or boring.
                </p>
              </div>
              <div className="bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--surface\/4,rgba(255,255,255,0.08))] border-solid content-stretch flex gap-[8px] items-center overflow-clip px-[10px] py-[7px] relative rounded-[8px] shrink-0" data-name="Asked chip">
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0">
                  <div className="relative shrink-0 size-[14px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChatRoundLine} />
                  </div>
                  <p className={`font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] ${T.muted} whitespace-nowrap`}>Asked</p>
                </div>
                <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.primary} whitespace-nowrap`}>Would you sign up for a crypto platform that uses this logo?</p>
              </div>
              <div className="content-stretch flex gap-[20px] items-center relative shrink-0" data-name="Scored highest ctn">
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0">
                  <Pill tone="green">Scored highest</Pill>
                  <div className="content-stretch flex font-['Geist'] font-normal gap-[4px] items-center leading-[16px] relative shrink-0 text-[12px] whitespace-nowrap">
                    <p className="relative shrink-0 text-[#d9d9d9]">Men 25–34</p>
                    <p className={`relative shrink-0 ${T.muted}`}>29 / 100</p>
                  </div>
                </div>
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0">
                  <Pill tone="orange">Scored lowest</Pill>
                  <div className="content-stretch flex font-['Geist'] font-normal gap-[4px] items-center leading-[16px] relative shrink-0 text-[12px] whitespace-nowrap">
                    <p className="relative shrink-0 text-[#d9d9d9]">Women 55+</p>
                    <p className={`relative shrink-0 ${T.muted}`}>16 / 100</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="shadow-[inset_1px_0px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex flex-col items-start px-[28px] py-[24px] relative self-stretch shrink-0" data-node-id="3087:34876" data-name="Would sign up card">
        <div className="content-stretch flex gap-[12px] items-center relative shrink-0">
          <div className="pl-hov-dim content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-name="Legend">
            <LegendRow i={0} label="Would sign up" swatch="from-[#22d3c5] to-[#00d492]" shine="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.3)]">
              <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--accent\/green,#00d492)]">9%</p>
            </LegendRow>
            <LegendRow i={1} label="Wouldn’t sign up" swatch="from-[#5640c0] to-[#7c5cff]" shine="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.2)]">
              <div className="content-stretch flex font-['Geist'] font-normal gap-[4px] items-baseline relative shrink-0">
                <p className={`relative shrink-0 ${T.primary}`}>64%</p>
                <p className={`relative shrink-0 ${T.muted}`}>likely 58 to 68</p>
              </div>
            </LegendRow>
            <LegendRow i={2} label="Not sure" swatch="from-[#30333c] to-[#4a4f5e]" shine="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.2)]">
              <p className={`font-['Geist'] font-normal relative shrink-0 ${T.primary}`}>27%</p>
            </LegendRow>
          </div>
          <div className="relative shrink-0 size-[176px]" data-node-id="3087:34900" data-name="Wrap">
            <div className="pl-rv-ring absolute inset-0">
              <div className="absolute left-[8px] size-[160px] top-[8px]" data-name="Track">
                <div className="absolute inset-[-5%_-7.5%_-10%_-7.5%]"><img alt="" className="block max-w-none size-full" src={A + 'b8e1e.webp'} /></div>
              </div>
              <div className="absolute h-[134.991px] left-[8px] top-[33.01px] w-[158.782px]" data-name="Segment no">
                <div className="absolute inset-[-10.37%_-8.82%]"><img alt="" className="block max-w-none size-full" src={A + '2722d.png'} /></div>
              </div>
              <div className="absolute h-[43.774px] left-[43.75px] top-[8px] w-[105.552px]" data-name="Segment not sure">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={A + '545a6.png'} />
              </div>
              <div className="absolute h-[34.488px] left-[141.15px] top-[51.59px] w-[25.632px]" data-name="Segment yes">
                <div className="absolute inset-[-92.79%_-124.85%]"><img alt="" className="block max-w-none size-full" src={A + 'ed87d.png'} /></div>
              </div>
              <div className="absolute h-[29px] left-[144px] top-[55px] w-[15px]" data-name="Green pixels"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + '5896e.svg'} /></div>
              <div className="absolute h-[31px] left-[62px] top-[14px] w-[76px]" data-name="Not sure pixels"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + '77391.svg'} /></div>
              <div className="absolute h-[54px] left-[18px] top-[102px] w-[132px]" data-name="Violet pixels"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + 'e80a4.svg'} /></div>
            </div>
            <div className="absolute left-[34px] size-[108px] top-[34px]" data-name="Hole"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + 'fb774.webp'} /></div>
            <div className="pl-rv-fade absolute inset-0" style={{ '--i': 3 }} data-name="Dotted ring">
              {DONUT_DOTS.map(([l, t, c], k) => <div key={k} className="absolute size-[2px]" style={{ left: l, top: t, background: c }} />)}
            </div>
            <div className="[word-break:break-word] absolute content-stretch flex flex-col items-center left-[48px] overflow-clip top-[60px] w-[80px] whitespace-nowrap" data-name="Value ctn">
              <div className="content-stretch flex font-['Geist'] font-medium gap-[2px] items-baseline overflow-clip relative shrink-0 w-[38px]">
                <p className={`leading-[40px] relative shrink-0 text-[36px] ${T.primary} tracking-[-0.72px]`} data-count="9">9</p>
                <p className={`leading-[18px] relative shrink-0 text-[14px] ${T.secondary}`}>%</p>
              </div>
              <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.muted} text-center`}>would sign up</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- 2. Do this first + Next up (3087:34910) ---------- */
function CopyButton({ glass }) {
  return (
    <div className="flex flex-row items-center self-stretch">
      <div className="content-stretch flex flex-col h-full items-end justify-between relative shrink-0" data-name="Actions">
        <div
          className={`${glass ? '' : 'bg-[var(--surface\\/3,rgba(255,255,255,0.06))] '}border border-[var(--surface\\/4,rgba(255,255,255,0.08))] border-solid content-stretch flex items-center justify-center relative rounded-[999px] shrink-0 size-[26px]`}
          style={glass ? { backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.06) 100%), linear-gradient(90deg, rgba(18,18,20,0.56) 0%, rgba(18,18,20,0.56) 100%)' } : undefined}
          data-name="Copy button"
        >
          <div className="relative shrink-0 size-[12px]"><img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCopy} /></div>
        </div>
      </div>
    </div>
  )
}

export function DoThisFirst() {
  return (
    <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex items-start relative shrink-0 w-full" data-node-id="3087:34910" data-name="Do this first card">
      <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-start min-w-px px-[28px] py-[24px] relative">
        <div className="pl-rv-fade pl-hov-lift border border-[rgba(255,255,255,0.42)] border-solid content-stretch flex flex-[1_0_0] gap-[24px] items-center min-w-px overflow-clip p-[20px] relative rounded-[12px]" data-node-id="3087:34912" data-name="Do this first card">
          <div aria-hidden className="absolute inset-0 pointer-events-none rounded-[12px]" style={{ backgroundImage: 'linear-gradient(180deg, rgba(94, 171, 255, 0.06) 0%, rgba(94, 171, 255, 0) 60%), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.03) 100%)' }} />
          <div className="absolute inset-[-1px] pointer-events-none" data-name="Brand art">
            <div className="absolute h-[320px] left-[105px] top-[-170px] w-[560px]" data-name="Blue wash"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + 'b0efb.svg'} /></div>
            <div className="absolute h-[160px] left-[275px] top-[-92px] w-[240px]" data-name="Hotspot"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + '1729a.svg'} /></div>
            <div className="absolute h-[156px] left-0 top-0 w-[485px]" style={{ backgroundImage: 'linear-gradient(197.83deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.015) 28%, rgba(255, 255, 255, 0) 50%)' }} data-name="Card sheen" />
            <div className="absolute flex h-[205.779px] items-center justify-center left-[363.95px] top-[-9.97px] w-[203.956px]">
              <div className="flex-none rotate-[40.39deg]">
                <div className="h-[153.358px] relative w-[137.309px]" data-name="Mark glass">
                  <div className="absolute inset-[0_-6.37%_-6.98%_0]"><img alt="" className="block max-w-none size-full" src={A + '63a10.webp'} /></div>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px relative" data-name="Text ctn">
            <div className="bg-gradient-to-b border border-[rgba(94,171,255,0.4)] border-solid content-stretch flex from-[rgba(94,171,255,0.22)] gap-[6px] items-center px-[8px] py-[1px] relative rounded-[36px] shrink-0 to-[rgba(94,171,255,0.1)]" data-name="Do this first chip">
              <div className="relative shrink-0 size-[12px]"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + 'de519.svg'} /></div>
              <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/blue,#5eabff)] whitespace-nowrap">Do this first</p>
            </div>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full">
              <p className={`[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] ${T.primary} w-full`}>
                Test a logo with a clearer finance cue against this one. Only 30% said it fits a crypto or finance brand.
              </p>
              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] h-[26px] items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-name="Source chip">
                <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.primary} whitespace-nowrap`}>From Q4 and the written answers</p>
              </div>
            </div>
          </div>
          <CopyButton glass />
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)]" />
        </div>
        <div className="pl-rv-fade pl-hov-lift bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] gap-[24px] items-center min-w-px overflow-clip p-[20px] relative rounded-[12px]" style={{ '--i': 2 }} data-node-id="3087:34925" data-name="Next up card">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px relative" data-name="Text ctn">
            <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center px-[8px] py-[1px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-name="Next up chip">
              <div className="relative shrink-0 size-[12px]"><img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLightbulb} /></div>
              <p className={`font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] ${T.secondary} whitespace-nowrap`}>Next up</p>
            </div>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full">
              <p className={`[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] ${T.primary} w-full`}>
                Ask the 12 groups what would make it feel trustworthy. 42% weren’t sure, the largest answer on trust.
              </p>
              <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-name="Cost chip">
                <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.primary} whitespace-nowrap`}>Follow-up</p>
                <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-name="Settings/Pill">
                  <div className="relative shrink-0 size-[12px]"><img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCoin} /></div>
                  <div className="content-stretch flex items-center pl-[2px] relative shrink-0">
                    <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.secondary} whitespace-nowrap`}>2,400</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <CopyButton />
        </div>
      </div>
    </div>
  )
}

/* ---------- 3. How the idea landed (3087:34939) ---------- */
const RINGS = [
  { n: 22, title: 'Study score', sub: 'Across 4 scored questions', dotted: 'f560b', fill: ['23e93.webp', 51.478, 59.302, '-27.2%_-23.61%'], tick: ['d090e', 114.87, 49.22, 9.411, 5.705, '-17.53%_-10.63%'],
    stars: [[107, 26, 0.49], [106, 29, 0.68], [103, 28, 0.37], [115, 37, 0.39], [113, 36, 0.74]] },
  { n: 36, title: 'Trust', q: 'Q1', dotted: '4eeac', fill: ['db622.webp', 97.952, 62.019, '-14.29%_-22.57%'], tick: ['9c815', 108.49, 94.5, 8.699, 6.898, '-14.5%_-11.5%'],
    stars: [[119, 43, 0.47], [118, 61, 0.42], [114, 37, 0.55], [120, 77, 0.59], [121, 76, 0.58], [113, 42, 0.46], [95, 23, 0.42], [105, 27, 0.36]] },
  { n: 30, title: 'Fits the category', q: 'Q4', dotted: '98c7e', fill: ['81922.webp', 78.776, 62.02, '-17.77%_-22.57%'], tick: ['977eb', 116.04, 77.16, 9.677, 5.063, '-19.75%_-10.34%_-19.75%_-10.33%'],
    stars: [[122, 56, 0.76], [116, 45, 0.54], [95, 19, 0.36], [120, 57, 0.74], [112, 39, 0.4], [117, 55, 0.66], [99, 19, 0.5], [98, 24, 0.51]] },
  { n: 14, title: 'Would click', q: 'Q3', dotted: '367ac', fill: ['310bc.webp', 28.402, 44.605, '-49.29%_-31.39%'], tick: ['4a268', 101.85, 23.84, 7.731, 8.002, '-12.5%_-12.93%_-12.5%_-12.94%'],
    stars: [[85, 17, 0.56], [92, 18, 0.49]] },
  { n: 9, title: 'Would sign up', q: 'Q5', dotted: '317ef', fill: ['3339e.webp', 18.754, 30.359, '-74.65%_-46.12%'], tick: ['5d314', 89.03, 13.11, 6.304, 9.091, '-11%_-15.87%'], stars: [] },
]

export function HowIdeaLanded() {
  return (
    <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex flex-col gap-[20px] items-start px-[28px] py-[32px] relative shrink-0 w-full" data-node-id="3087:34939" data-name="How the idea card">
      <SectionTitle title="How the idea landed" sub="Trust is strongest and signing up is weakest. Sign-up trails trust by 27 points." />
      <div className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:34946" data-name="Row">
        {RINGS.map((r, i) => (
          <div key={r.title} className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-center min-w-px relative" data-name="Stack">
            <div className="relative shrink-0 size-[134px]" data-name="Wrap">
              <div className="absolute left-[5px] size-[124px] top-[5px]" data-name="track">
                <div className="absolute inset-[-6.45%_-9.68%_-12.9%_-9.68%]"><img alt="" className="block max-w-none size-full" src={A + '978be.webp'} /></div>
              </div>
              <div className="absolute left-0 size-[134px] top-0" data-name="dotted ring"><img alt="" className="absolute block inset-0 max-w-none size-full" src={A + r.dotted + '.svg'} /></div>
              <div className="pl-rv-ring absolute inset-0" style={{ '--i': i * 2 }}>
                <div className="absolute left-[66.98px] top-[5.44px]" style={{ height: r.fill[1], width: r.fill[2] }} data-name="fill">
                  <div className="absolute" style={ins(r.fill[3])}><img alt="" className="block max-w-none size-full" src={A + r.fill[0]} /></div>
                </div>
                <div className="absolute" style={{ left: r.tick[1], top: r.tick[2], width: r.tick[3], height: r.tick[4] }} data-name="end tick">
                  <div className="absolute" style={ins(r.tick[5])}><img alt="" className="block max-w-none size-full" src={A + r.tick[0] + '.svg'} /></div>
                </div>
              </div>
              <div className="pl-rv-fade absolute left-0 size-[134px] top-0" style={{ '--i': i * 2 + 8 }} data-name="pixel stars">
                {r.stars.map(([l, t, o], k) => <div key={k} className="absolute size-[2px]" style={{ left: l, top: t, background: `rgba(255,255,255,${o})` }} />)}
              </div>
              <div className="[word-break:break-word] absolute content-stretch flex flex-col items-center left-[35px] top-[49px] w-[64px] whitespace-nowrap">
                <p className={`ov-ring-num font-['Geist'] font-medium leading-[20px] relative shrink-0 text-[22px] ${T.primary} text-center`} data-count={r.n}>{r.n}</p>
                <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[10px] ${T.muted}`}>of 100</p>
              </div>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] items-center relative shrink-0 text-center w-full" data-name="Text">
              <p className={`leading-[18px] relative shrink-0 text-[14px] ${T.primary} whitespace-nowrap`}>{r.title}</p>
              {r.q ? (
                <p className={`leading-[16px] relative shrink-0 text-[12px] ${T.secondary} w-full`}>
                  <span>Yes</span><span className={T.muted}>{' on '}</span><span>{r.q}</span>
                </p>
              ) : (
                <p className={`leading-[16px] relative shrink-0 text-[12px] ${T.secondary} w-full`}>{r.sub}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- 4. Every question at a glance (3087:34998) ---------- */
const FILL_GREY = 'linear-gradient(90deg, rgba(93, 99, 117, 0.45) 0%, rgba(93, 99, 117, 0.9) 55%, rgb(140, 149, 170) 88%, rgb(201, 208, 222) 100%)'
const FILL_GREEN = 'linear-gradient(90deg, rgba(34, 211, 197, 0.45) 0%, rgba(34, 211, 197, 0.9) 55%, rgb(0, 212, 146) 88%, rgb(216, 255, 242) 100%)'
const FILL_VIOLET = 'linear-gradient(90deg, rgba(124, 92, 255, 0.45) 0%, rgba(124, 92, 255, 0.9) 55%, rgb(168, 139, 255) 88%, rgb(238, 232, 255) 100%)'
const QUESTIONS = [
  { q: 'Q1', text: 'Does it feel trustworthy?', lead: 'Not sure', fill: 126, bg: FILL_GREY, glow: '', empty: ['f6b51', 130, 166], lit: ['8e7b8', 4, 110],
    hatch: ['53a28', 111, 30, '-1.77%_-1.18%'], head: [120, false], next: [108, 'Yes', '36%'], pct: 42, likely: 'likely 37 to 47', verdict: 'No clear winner', note: 'Ahead by 6 points. Ranges overlap.' },
  { q: 'Q2', text: 'What does it suggest about the brand?', lead: 'Modern and minimal', fill: 144, bg: FILL_GREEN, glow: '0px 0px 10px 0px rgba(0,212,146,0.2)', empty: ['7949b', 148, 146], lit: ['15c7c', 4, 130],
    hatch: ['cfc11', 129, 27, '-1.77%_-1.31%'], head: [138, true], next: [84, 'Too vague to say', '28%'], pct: 48, likely: 'likely 43 to 52', verdict: 'Clear lead', note: 'Ahead by 20 points' },
  { q: 'Q3', text: 'Would you click on an ad from this brand?', lead: 'Wouldn’t click', fill: 168, bg: FILL_VIOLET, glow: '0px 0px 10px 0px rgba(168,139,255,0.2)', empty: ['9f6d1', 172, 122], lit: ['6f91a', 12, 146],
    hatch: ['a91fb', 144, 39, '-1.77%_-0.91%'], head: [162, true], next: [42, 'Would click', '14%'], pct: 56, likely: 'likely 48 to 61', verdict: 'Clear lead', note: 'Ahead by 42 points' },
  { q: 'Q4', text: 'Does it look like a finance or crypto platform?', lead: 'Doesn’t fit', fill: 132, bg: FILL_GREY, glow: '', empty: ['468f2', 136, 158], lit: ['103b7', 8, 114],
    hatch: ['63537', 111, 45, '-1.77%_-0.79%'], head: [126, false], next: [90, 'Fits', '30%'], pct: 44, likely: 'likely 37 to 52', verdict: 'No clear winner', note: 'Ahead by 14 points. Wide range.' },
  { q: 'Q5', text: 'Would you sign up for a crypto platform with it?', lead: 'Wouldn’t sign up', fill: 192, bg: FILL_VIOLET, glow: '0px 0px 12px 0px rgba(168,139,255,0.3)', empty: ['9a535', 196, 98], lit: ['bfb2c', 4, 178],
    hatch: ['53a28', 174, 30, '-1.77%_-1.18%'], head: [186, true], next: [27, 'Would sign up', '9%'], pct: 64, likely: 'likely 58 to 68', verdict: 'Clear lead', note: 'Ahead by 55 points', groups: '48% to 80%' },
]

export function EveryQuestion() {
  return (
    <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex flex-col gap-[20px] items-start px-[28px] py-[32px] relative shrink-0 w-full" data-node-id="3087:34998" data-name="every-question-at-a-glance">
      <div className="content-stretch flex items-end justify-between relative shrink-0 w-full" data-name="header">
        <SectionTitle title="Every question at a glance" sub="Click and sign-up are a clear no. Trust and category fit have no clear winner." subClass="w-[560px] max-w-full" />
        <div className="pl-rv-fade content-stretch flex gap-[16px] items-center relative shrink-0" style={{ '--i': 2 }} data-name="legend">
          <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
            <div className="h-[8px] pointer-events-none relative rounded-[2px] shrink-0 w-[16px]">
              <div aria-hidden className="absolute bg-gradient-to-r from-[rgba(124,92,255,0.5)] inset-0 rounded-[2px] to-[#eee8ff] via-[#a88bff] via-[80%]" />
              <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.32)]" />
            </div>
            <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.muted} whitespace-nowrap`}>Leading answer</p>
          </div>
          <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
            <div className="relative shrink-0 size-[12px]">
              <div className="absolute inset-[-2.95%_0_-2.95%_-2.95%]"><img alt="" className="block max-w-none size-full" src={A + 'fbc6c.svg'} /></div>
            </div>
            <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.muted} whitespace-nowrap`}>Likely range</p>
          </div>
          <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
            <div className="bg-gradient-to-r from-[#3a3e48] h-[4px] relative rounded-[2px] shrink-0 to-[#6b7385] w-[16px]" />
            <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.muted} whitespace-nowrap`}>Next most picked</p>
          </div>
        </div>
      </div>
      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-name="questions">
        {QUESTIONS.map((r, i) => (
          <div key={r.q} className={`pl-hov-row ${i ? 'shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] ' : ''}content-stretch flex gap-[24px] items-center py-[16px] relative shrink-0 w-full`} data-name={'row-' + r.q.toLowerCase()}>
            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] items-start relative shrink-0 w-[300px] whitespace-nowrap" data-name="question">
              <div className="content-stretch flex gap-[6px] items-center leading-[16px] relative shrink-0 text-[12px]">
                <p className={`relative shrink-0 ${T.faint}`}>{r.q}</p>
                <p className={`relative shrink-0 ${T.muted}`}>{r.text}</p>
              </div>
              <p className={`leading-[20px] relative shrink-0 text-[14px] ${T.primary}`}>{r.lead}</p>
            </div>
            <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-name="share">
              <div className="h-[40px] relative shrink-0 w-[300px]" data-name="track">
                <div className="absolute h-[20px] left-0 pointer-events-none rounded-[6px] top-0 w-[300px]" data-name="bar-track">
                  <div aria-hidden className="absolute bg-gradient-to-b from-[#202227] inset-0 rounded-[6px] to-[#16171a]" />
                  <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_rgba(255,255,255,0.06),inset_0px_2px_4px_0px_rgba(0,0,0,0.55)]" />
                </div>
                <div className="absolute h-[10px] top-[5px]" style={{ left: r.empty[1], width: r.empty[2] }} data-name="empty-dots">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={A + r.empty[0] + '.svg'} />
                </div>
                <div className="pl-rv-bar absolute h-[20px] left-0 top-0" style={{ width: r.fill, '--i': i }} data-name="fill">
                  <div className="absolute inset-0 pointer-events-none rounded-[6px]" style={{ backgroundImage: r.bg, boxShadow: r.glow || undefined }} />
                  <div className="absolute inset-0 rounded-[6px] shadow-[inset_0px_-2px_4px_0px_rgba(0,0,0,0.22),inset_0px_1px_0px_0px_rgba(255,255,255,0.32)]" />
                  <div className="absolute h-[10px] top-[5px]" style={{ left: r.lit[1], width: r.lit[2] }} data-name="lit-dots">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={A + r.lit[0] + '.svg'} />
                  </div>
                </div>
                <div className="pl-rv-fade absolute inset-0" style={{ '--i': i + 10 }} data-name="likely-range">
                  <div className="absolute h-[20px] top-0" style={{ left: r.hatch[1], width: r.hatch[2] }} data-name="likely-range-hatch">
                    <div className="absolute" style={ins(r.hatch[3])}><img alt="" className="block max-w-none size-full" src={A + r.hatch[0] + '.svg'} /></div>
                  </div>
                  <div className="absolute bg-[rgba(255,255,255,0.45)] h-[24px] top-[-2px] w-px" style={{ left: r.hatch[1] }} data-name="range-low" />
                  <div className="absolute bg-[rgba(255,255,255,0.45)] h-[24px] top-[-2px] w-px" style={{ left: r.hatch[1] + r.hatch[2] }} data-name="range-high" />
                </div>
                <div className={`pl-rv-mark absolute bg-[rgba(255,255,255,0.95)] h-[12px] rounded-[1px] top-[4px] w-[2px]${r.head[1] ? ' shadow-[0px_0px_6px_0px_rgba(255,255,255,0.5)]' : ''}`} style={{ left: r.head[0], '--i': i }} data-name="head" />
                <div className="absolute content-stretch flex gap-[8px] items-center left-0 overflow-clip top-[24px]" data-name="next-answer">
                  <div className="pl-rv-bar h-[4px] pointer-events-none relative rounded-[2px] shrink-0" style={{ width: r.next[0], '--i': i + 4 }} data-name="next-bar">
                    <div aria-hidden className="absolute bg-gradient-to-r from-[#3a3e48] inset-0 rounded-[2px] to-[#6b7385]" />
                    <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.18)]" />
                  </div>
                  <div className="content-stretch flex font-['Geist'] font-normal gap-[4px] items-baseline leading-[16px] relative shrink-0 text-[12px] whitespace-nowrap">
                    <p className={`relative shrink-0 ${T.faint}`}>{r.next[1]}</p>
                    <p className={`relative shrink-0 ${T.muted}`}>{r.next[2]}</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] items-start relative shrink-0 w-[84px] whitespace-nowrap" data-name="value">
                <p className={`leading-[20px] relative shrink-0 text-[14px] ${T.primary}`} data-count={r.pct} data-count-suffix="%">{r.pct}%</p>
                <p className={`leading-[16px] relative shrink-0 text-[12px] ${T.muted}`}>{r.likely}</p>
              </div>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col font-['Geist'] font-normal gap-[4px] items-start min-w-px relative" data-name="verdict">
              <p className={`leading-[20px] relative shrink-0 text-[14px] ${T.secondary} w-full`}>{r.verdict}</p>
              {r.groups ? (
                <div className={`content-stretch flex gap-[8px] items-start relative shrink-0 text-[12px] ${T.muted} leading-[16px] whitespace-nowrap`}>
                  <p className="relative shrink-0">{r.note}</p>
                  <p className="relative shrink-0"><span>{'Groups '}</span><span className={T.secondary}>{r.groups}</span></p>
                </div>
              ) : (
                <p className={`leading-[16px] relative shrink-0 text-[12px] ${T.muted} w-full`}>{r.note}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- fluid pixel bar (What people said, Who it's for) ----------
   Figma px at the design width -> % of the track, so the bar matches Figma at 1280 and stretches beyond. */
function PixelBar({ track, fill, lit, litLeft, litRight = 10, emptyRight, fillStyle, fillShadow, inset, head, tick, i = 0 }) {
  const pct = (px) => `${(px / track) * 100}%`
  return (
    <div className="h-[22px] relative shrink-0 w-full" data-name="bar">
      <div className="absolute inset-0 pointer-events-none rounded-[8px]" data-name="track">
        <div aria-hidden className="absolute bg-gradient-to-b from-[#202227] inset-0 rounded-[8px] to-[#16171a]" />
        <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_rgba(255,255,255,0.06),inset_0px_2px_4px_0px_rgba(0,0,0,0.55)]" />
      </div>
      <div className="ov-empty-dots absolute h-[14px] top-[4px]" style={{ left: `calc(${pct(fill)} + 4px)`, right: emptyRight }} data-name="empty-dots" />
      <div className="pl-rv-bar absolute h-[22px] left-0 top-0" style={{ width: pct(fill), '--i': i }} data-name="fill">
        <div className="absolute inset-0 pointer-events-none rounded-[8px]" style={{ ...fillStyle, boxShadow: fillShadow }} />
        <div className={`absolute inset-0 rounded-[8px] ${inset}`} />
        <div className="ov-lit-dots absolute h-[14px] top-[4px]" style={{ left: litLeft, right: litRight, backgroundImage: `url(${lit})` }} data-name="lit-dots" />
      </div>
      <div className={`pl-rv-mark absolute h-[14px] top-[4px] w-[2px] ${head}`} style={{ left: `calc(${pct(fill)} - 6px)`, '--i': i }} data-name="head" />
      {tick != null && <div className="pl-rv-mark absolute bg-[rgba(255,255,255,0.85)] h-[26px] rounded-[1px] top-[-2px] w-[2px]" style={{ left: pct(tick), '--i': i + 2 }} data-name="study-score" />}
    </div>
  )
}

/* ---------- 5. What people said + How everyone answered (3087:35108) ---------- */
const THEMES = [
  { label: 'Generic or boring logo', meta: '47% in 12 groups', fill: 218, lit: '2a20c', litLeft: 4, lead: true },
  { label: 'App icon or software graphic', meta: '25% in 11 groups', fill: 116, lit: '225cc', litLeft: 4 },
  { label: 'Confusing abstract shape or circle', meta: '16% in 9 groups', fill: 74, lit: '97040', litLeft: 8 },
  { label: 'Corporate design vibes', meta: '11% in 8 groups', fill: 52, lit: 'd9326', litLeft: 4 },
]

export function SaidAndAnswered() {
  return (
    <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.07)] content-stretch flex items-stretch relative shrink-0 w-full" data-node-id="3087:35108" data-name="What people said card">
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[32px] items-start min-w-px px-[28px] py-[32px] relative" data-node-id="3087:35109" data-name="What people said ctn">
        <SectionTitle title="What people said" sub="Why did you answer the way you did? Themes from all 144 written answers, largest first." />
        <div className="content-stretch flex flex-col gap-[10px] items-start relative shrink-0 w-full">
          {THEMES.map((t, i) => (
            <div key={t.label} className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal items-start justify-between relative shrink-0 w-full whitespace-nowrap">
                <p className="leading-[18px] relative shrink-0 text-[14px] text-white">{t.label}</p>
                <p className="leading-[16px] relative shrink-0 text-[#9e9e9e] text-[12px]">{t.meta}</p>
              </div>
              <PixelBar
                i={i} track={464} fill={t.fill} lit={A + t.lit + '.svg'} litLeft={t.litLeft} emptyRight={8}
                fillStyle={t.lead
                  ? { backgroundImage: 'linear-gradient(90deg, rgba(124, 92, 255, 0.5) 0%, rgba(124, 92, 255, 0.92) 50%, rgb(168, 139, 255) 88%, rgb(238, 232, 255) 100%)' }
                  : { backgroundImage: 'linear-gradient(90deg, #211852, #6247d6)' }}
                fillShadow={t.lead ? '0px 0px 2px 0px rgba(168,139,255,0.6), 0px 0px 16px 0px rgba(168,139,255,0.5)' : undefined}
                inset={t.lead ? 'shadow-[inset_0px_-2px_4px_0px_rgba(0,0,0,0.2),inset_0px_1px_0px_0px_rgba(255,255,255,0.45)]' : 'shadow-[inset_0px_-2px_4px_0px_rgba(0,0,0,0.2),inset_0px_1px_0px_0px_rgba(255,255,255,0.22)]'}
                head={t.lead ? 'bg-white rounded-[2px] shadow-[0px_0px_6px_0px_rgba(255,255,255,0.7)]' : 'bg-[rgba(255,255,255,0.75)] rounded-[2px]'}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="shadow-[inset_1px_0px_0px_0px_rgba(255,255,255,0.07)] content-stretch flex flex-[1_0_0] flex-col items-start justify-between min-w-px px-[28px] py-[32px] relative" data-node-id="3087:35453" data-name="How everyone answered card">
        <SectionTitle title="How everyone answered" sub="Almost half the answers were negative. The 31% who were unsure are the ones a clearer mark could still win." />
        <div className="absolute h-[188px] left-[27px] top-[154px] w-[465px]" data-node-id="3087:35460" data-name="Wrap">
          <div className="absolute h-[188px] left-0 top-0 w-[465px]" data-node-id="3238:12108" data-name="floor">
            <div className="absolute inset-[0_0_-22.64%_-0.23%]">
              <img alt="" className="block max-w-none size-full" src="/figma/overview/39915.svg" />
            </div>
          </div>
          <div className="absolute h-[188px] left-0 top-0 w-[465px]" data-node-id="3238:12111" data-name="positive-tank">
            <div className="absolute h-[40px] left-[-4px] top-[154px] w-[72px]" data-node-id="3241:12126" data-name="floor-spill">
              <div className="absolute inset-[-16.43%_-9.76%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/55dd9.webp" />
              </div>
            </div>
            <div className="absolute h-[50px] left-[6px] top-[160px] w-[52px]" data-node-id="3241:12158" data-name="reflection">
              <div className="absolute inset-[-4.07%_-3.27%_-3.54%_-3.27%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/aa421.webp" />
              </div>
            </div>
            <div className="absolute h-[30px] left-[4px] top-[147px] w-[56px]" data-node-id="3238:12113" data-name="contact-shadow">
              <div className="absolute inset-[-10%_-5.36%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/63f1b.webp" />
              </div>
            </div>
            <div className="absolute h-[14px] left-[6px] top-[146px] w-[52px]" data-node-id="3238:12116" data-name="glass-back-edges">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/e6072.svg" />
              </div>
            </div>
            <div className="absolute h-[124px] left-[32px] top-[22px] w-0" data-node-id="3238:12117" data-name="glass-back-corner">
              <div className="absolute inset-[-0.4%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/3b7b3.svg" />
              </div>
            </div>
            <div className="absolute inset-0 pl-rv-col" style={{ "--i": 0, transformOrigin: "center 174px" }} data-name="liquid">
              <div className="absolute h-[42px] left-[6px] top-[132px] w-[26px]" data-node-id="3238:12118" data-name="liquid-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/2a721.svg" />
              </div>
              <div className="absolute h-[42px] left-[32px] top-[132px] w-[26px]" data-node-id="3238:12119" data-name="liquid-right">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/37a4a.svg" />
              </div>
              <div className="absolute h-[18px] left-[12px] top-[150px] w-[40px]" data-node-id="3238:12120" data-name="liquid-core-glow">
                <div className="absolute inset-[-33.33%_-15%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/2299d.webp" />
                </div>
              </div>
              <div className="absolute h-[188px] left-0 top-0 w-[465px]" data-node-id="3238:12121" data-name="light-streaks">
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[6px] left-[9px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[153px] via-[70%] via-[rgba(210,255,240,0.36)] w-[2px]" data-node-id="3238:12122" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.48)] left-[9px] size-[2px] top-[146px]" data-node-id="3238:12123" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[14px] left-[11px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[146px] via-[70%] via-[rgba(210,255,240,0.16)] w-px" data-node-id="3238:12124" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[6px] left-[13px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[155px] via-[70%] via-[rgba(210,255,240,0.36)] w-[2px]" data-node-id="3238:12125" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.48)] left-[13px] size-[2px] top-[146px]" data-node-id="3238:12126" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[16px] left-[15px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[146px] via-[70%] via-[rgba(210,255,240,0.16)] w-px" data-node-id="3238:12127" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[18px] left-[17px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[145px] via-[70%] via-[rgba(210,255,240,0.36)] w-[2px]" data-node-id="3238:12128" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[6px] left-[19px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[159px] via-[70%] via-[rgba(210,255,240,0.16)] w-px" data-node-id="3238:12129" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[10px] left-[21px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[156px] via-[70%] via-[rgba(210,255,240,0.36)] w-[2px]" data-node-id="3238:12130" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.48)] left-[21px] size-[2px] top-[149px]" data-node-id="3238:12131" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[8px] left-[23px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[159px] via-[70%] via-[rgba(210,255,240,0.16)] w-px" data-node-id="3238:12132" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[14px] left-[25px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[154px] via-[70%] via-[rgba(210,255,240,0.36)] w-[2px]" data-node-id="3238:12133" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[18px] left-[27px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[151px] via-[70%] via-[rgba(210,255,240,0.16)] w-px" data-node-id="3238:12134" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[12px] left-[29px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[158px] via-[70%] via-[rgba(210,255,240,0.36)] w-[2px]" data-node-id="3238:12135" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[6px] left-[33px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[164px] via-[70%] via-[rgba(210,255,240,0.23)] w-[2px]" data-node-id="3238:12136" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.31)] left-[33px] size-[2px] top-[160px]" data-node-id="3238:12137" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[14px] left-[35px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[155px] via-[70%] via-[rgba(210,255,240,0.11)] w-px" data-node-id="3238:12138" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[20px] left-[37px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[148px] via-[70%] via-[rgba(210,255,240,0.23)] w-[2px]" data-node-id="3238:12139" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[6px] left-[39px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[161px] via-[70%] via-[rgba(210,255,240,0.11)] w-px" data-node-id="3238:12140" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.14)] left-[39px] size-[2px] top-[148px]" data-node-id="3238:12141" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[14px] left-[41px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[152px] via-[70%] via-[rgba(210,255,240,0.23)] w-[2px]" data-node-id="3238:12142" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[12px] left-[43px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[153px] via-[70%] via-[rgba(210,255,240,0.11)] w-px" data-node-id="3238:12143" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[12px] left-[45px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[151px] via-[70%] via-[rgba(210,255,240,0.23)] w-[2px]" data-node-id="3238:12144" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[14px] left-[47px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[148px] via-[70%] via-[rgba(210,255,240,0.11)] w-px" data-node-id="3238:12145" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[10px] left-[49px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[151px] via-[70%] via-[rgba(210,255,240,0.23)] w-[2px]" data-node-id="3238:12146" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[16px] left-[51px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[144px] via-[70%] via-[rgba(210,255,240,0.11)] w-px" data-node-id="3238:12147" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[12px] left-[53px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[147px] via-[70%] via-[rgba(210,255,240,0.23)] w-[2px]" data-node-id="3238:12148" data-name="streak" />
              </div>
              <div className="absolute h-[24px] left-[10px] top-[114px] w-[44px]" data-node-id="3238:12149" data-name="surface-haze">
                <div className="absolute inset-[-33.33%_-18.18%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/002f7.webp" />
                </div>
              </div>
              <div className="absolute h-[28px] left-[6px] top-[118px] w-[52px]" data-node-id="3238:12150" data-name="surface">
                <div className="absolute inset-[-28.57%_-15.38%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/92923.webp" />
                </div>
              </div>
              <div className="absolute h-[14px] left-[6px] top-[132px] w-[52px]" data-node-id="3238:12151" data-name="meniscus">
                <div className="absolute inset-[-3.57%_-0.96%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/b052b.svg" />
                </div>
              </div>
              <div className="absolute h-[14px] left-[6px] top-[118px] w-[52px]" data-node-id="3238:12152" data-name="surface-back">
                <div className="absolute inset-[-3.57%_-0.96%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/7837f.svg" />
                </div>
              </div>
            </div>
            <div className="absolute h-[138px] left-[6px] top-[36px] w-[26px]" data-node-id="3238:12153" data-name="glass-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/cf86c.svg" />
            </div>
            <div className="absolute h-[138px] left-[32px] top-[36px] w-[26px]" data-node-id="3238:12154" data-name="glass-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/a6b83.svg" />
            </div>
            <div className="absolute h-[117.231px] left-[11px] top-[42.69px] w-[6px]" data-node-id="3238:12155" data-name="specular-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/663e0.svg" />
            </div>
            <div className="absolute h-[115.077px] left-[37px] top-[50.23px] w-[2px]" data-node-id="3238:12156" data-name="specular-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/08368.svg" />
            </div>
            <div className="absolute h-[120px] left-[30px] top-[51px] w-0" data-node-id="3238:12157" data-name="bevel-front">
              <div className="absolute inset-[-0.42%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/8501c.svg" />
              </div>
            </div>
            <div className="absolute h-[138px] left-[6px] top-[36px] w-[52px]" data-node-id="3238:12158" data-name="edge-sides">
              <div className="absolute inset-[-0.36%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/349a7.svg" />
              </div>
            </div>
            <div className="absolute h-[124px] left-[32px] top-[50px] w-0" data-node-id="3238:12159" data-name="edge-front">
              <div className="absolute inset-[-0.4%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/4eb44.svg" />
              </div>
            </div>
            <div className="absolute h-[28px] left-[6px] top-[22px] w-[52px]" data-node-id="3238:12160" data-name="lid">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/660a8.svg" />
            </div>
            <div className="absolute h-[14px] left-[6px] top-[22px] w-[52px]" data-node-id="3238:12161" data-name="lid-back">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/7f031.svg" />
              </div>
            </div>
            <div className="absolute h-[14px] left-[6px] top-[36px] w-[52px]" data-node-id="3238:12162" data-name="lid-front">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/7544d.svg" />
              </div>
            </div>
            <p className="[word-break:break-word] absolute pl-rv-fade font-['Geist'] font-medium leading-[20px] left-[18px] text-[14px] text-white top-[92px] whitespace-nowrap" data-node-id="3238:12163">
              22%
            </p>
          </div>
          <div className="absolute h-[188px] left-0 top-0 w-[465px]" data-node-id="3238:12164" data-name="unsure-tank">
            <div className="absolute h-[40px] left-[62px] top-[154px] w-[72px]" data-node-id="3241:12159" data-name="floor-spill">
              <div className="absolute inset-[-16.43%_-9.76%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/e4ae8.webp" />
              </div>
            </div>
            <div className="absolute h-[50px] left-[72px] top-[160px] w-[52px]" data-node-id="3241:12190" data-name="reflection">
              <div className="absolute inset-[-4.07%_-3.27%_-3.54%_-3.27%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/a1ac0.webp" />
              </div>
            </div>
            <div className="absolute h-[30px] left-[70px] top-[147px] w-[56px]" data-node-id="3238:12166" data-name="contact-shadow">
              <div className="absolute inset-[-10%_-5.36%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/63f1b.webp" />
              </div>
            </div>
            <div className="absolute h-[14px] left-[72px] top-[146px] w-[52px]" data-node-id="3238:12169" data-name="glass-back-edges">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/e6072.svg" />
              </div>
            </div>
            <div className="absolute h-[124px] left-[98px] top-[22px] w-0" data-node-id="3238:12170" data-name="glass-back-corner">
              <div className="absolute inset-[-0.4%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/3b7b3.svg" />
              </div>
            </div>
            <div className="absolute inset-0 pl-rv-col" style={{ "--i": 1, transformOrigin: "center 174px" }} data-name="liquid">
              <div className="absolute h-[52px] left-[72px] top-[122px] w-[26px]" data-node-id="3238:12171" data-name="liquid-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/7a105.svg" />
              </div>
              <div className="absolute h-[52px] left-[98px] top-[122px] w-[26px]" data-node-id="3238:12172" data-name="liquid-right">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/b4fd1.svg" />
              </div>
              <div className="absolute h-[18px] left-[78px] top-[150px] w-[40px]" data-node-id="3238:12173" data-name="liquid-core-glow">
                <div className="absolute inset-[-33.33%_-15%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/8624a.webp" />
                </div>
              </div>
              <div className="absolute h-[188px] left-0 top-0 w-[465px]" data-node-id="3238:12174" data-name="light-streaks">
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[8px] left-[75px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[151px] via-[70%] via-[rgba(244,247,255,0.36)] w-[2px]" data-node-id="3238:12175" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[30px] left-[77px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[130px] via-[70%] via-[rgba(244,247,255,0.16)] w-px" data-node-id="3238:12176" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[16px] left-[79px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[145px] via-[70%] via-[rgba(244,247,255,0.36)] w-[2px]" data-node-id="3238:12177" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.48)] left-[79px] size-[2px] top-[134px]" data-node-id="3238:12178" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[12px] left-[81px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[150px] via-[70%] via-[rgba(244,247,255,0.16)] w-px" data-node-id="3238:12179" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[28px] left-[83px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[135px] via-[70%] via-[rgba(244,247,255,0.36)] w-[2px]" data-node-id="3238:12180" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[26px] left-[85px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[139px] via-[70%] via-[rgba(244,247,255,0.16)] w-px" data-node-id="3238:12181" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[28px] left-[87px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[138px] via-[70%] via-[rgba(244,247,255,0.36)] w-[2px]" data-node-id="3238:12182" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[24px] left-[89px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[143px] via-[70%] via-[rgba(244,247,255,0.16)] w-px" data-node-id="3238:12183" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[10px] left-[91px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[158px] via-[70%] via-[rgba(244,247,255,0.36)] w-[2px]" data-node-id="3238:12184" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.48)] left-[91px] size-[2px] top-[143px]" data-node-id="3238:12185" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[24px] left-[93px] rounded-[2px] to-[rgba(255,255,255,0.27)] top-[145px] via-[70%] via-[rgba(244,247,255,0.16)] w-px" data-node-id="3238:12186" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[26px] left-[95px] rounded-[2px] to-[rgba(255,255,255,0.6)] top-[144px] via-[70%] via-[rgba(244,247,255,0.36)] w-[2px]" data-node-id="3238:12187" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[6px] left-[99px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[164px] via-[70%] via-[rgba(244,247,255,0.23)] w-[2px]" data-node-id="3238:12188" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.31)] left-[99px] size-[2px] top-[150px]" data-node-id="3238:12189" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[22px] left-[101px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[147px] via-[70%] via-[rgba(244,247,255,0.11)] w-px" data-node-id="3238:12190" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[20px] left-[103px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[148px] via-[70%] via-[rgba(244,247,255,0.23)] w-[2px]" data-node-id="3238:12191" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[8px] left-[105px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[159px] via-[70%] via-[rgba(244,247,255,0.11)] w-px" data-node-id="3238:12192" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[16px] left-[107px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[150px] via-[70%] via-[rgba(244,247,255,0.23)] w-[2px]" data-node-id="3238:12193" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[28px] left-[109px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[137px] via-[70%] via-[rgba(244,247,255,0.11)] w-px" data-node-id="3238:12194" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[28px] left-[111px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[135px] via-[70%] via-[rgba(244,247,255,0.23)] w-[2px]" data-node-id="3238:12195" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[30px] left-[113px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[132px] via-[70%] via-[rgba(244,247,255,0.11)] w-px" data-node-id="3238:12196" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[16px] left-[115px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[145px] via-[70%] via-[rgba(244,247,255,0.23)] w-[2px]" data-node-id="3238:12197" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.31)] left-[115px] size-[2px] top-[141px]" data-node-id="3238:12198" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[26px] left-[117px] rounded-[2px] to-[rgba(255,255,255,0.18)] top-[134px] via-[70%] via-[rgba(244,247,255,0.11)] w-px" data-node-id="3238:12199" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[18px] left-[119px] rounded-[2px] to-[rgba(255,255,255,0.39)] top-[141px] via-[70%] via-[rgba(244,247,255,0.23)] w-[2px]" data-node-id="3238:12200" data-name="streak" />
              </div>
              <div className="absolute h-[24px] left-[76px] top-[104px] w-[44px]" data-node-id="3238:12201" data-name="surface-haze">
                <div className="absolute inset-[-33.33%_-18.18%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/ecb6d.webp" />
                </div>
              </div>
              <div className="absolute h-[28px] left-[72px] top-[108px] w-[52px]" data-node-id="3238:12202" data-name="surface">
                <div className="absolute inset-[-28.57%_-15.38%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/1ed40.webp" />
                </div>
              </div>
              <div className="absolute h-[14px] left-[72px] top-[122px] w-[52px]" data-node-id="3238:12203" data-name="meniscus">
                <div className="absolute inset-[-3.57%_-0.96%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/131f6.svg" />
                </div>
              </div>
              <div className="absolute h-[14px] left-[72px] top-[108px] w-[52px]" data-node-id="3238:12204" data-name="surface-back">
                <div className="absolute inset-[-3.57%_-0.96%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/db658.svg" />
                </div>
              </div>
            </div>
            <div className="absolute h-[138px] left-[72px] top-[36px] w-[26px]" data-node-id="3238:12205" data-name="glass-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/cf86c.svg" />
            </div>
            <div className="absolute h-[138px] left-[98px] top-[36px] w-[26px]" data-node-id="3238:12206" data-name="glass-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/a6b83.svg" />
            </div>
            <div className="absolute h-[117.231px] left-[77px] top-[42.69px] w-[6px]" data-node-id="3238:12207" data-name="specular-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/663e0.svg" />
            </div>
            <div className="absolute h-[115.077px] left-[103px] top-[50.23px] w-[2px]" data-node-id="3238:12208" data-name="specular-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/08368.svg" />
            </div>
            <div className="absolute h-[120px] left-[96px] top-[51px] w-0" data-node-id="3238:12209" data-name="bevel-front">
              <div className="absolute inset-[-0.42%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/8501c.svg" />
              </div>
            </div>
            <div className="absolute h-[138px] left-[72px] top-[36px] w-[52px]" data-node-id="3238:12210" data-name="edge-sides">
              <div className="absolute inset-[-0.36%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/349a7.svg" />
              </div>
            </div>
            <div className="absolute h-[124px] left-[98px] top-[50px] w-0" data-node-id="3238:12211" data-name="edge-front">
              <div className="absolute inset-[-0.4%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/4eb44.svg" />
              </div>
            </div>
            <div className="absolute h-[28px] left-[72px] top-[22px] w-[52px]" data-node-id="3238:12212" data-name="lid">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/660a8.svg" />
            </div>
            <div className="absolute h-[14px] left-[72px] top-[22px] w-[52px]" data-node-id="3238:12213" data-name="lid-back">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/7f031.svg" />
              </div>
            </div>
            <div className="absolute h-[14px] left-[72px] top-[36px] w-[52px]" data-node-id="3238:12214" data-name="lid-front">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/7544d.svg" />
              </div>
            </div>
            <p className="[word-break:break-word] absolute pl-rv-fade font-['Geist'] font-medium leading-[20px] left-[86px] text-[14px] text-white top-[82px] whitespace-nowrap" data-node-id="3238:12215">
              31%
            </p>
          </div>
          <div className="absolute h-[188px] left-0 top-0 w-[465px]" data-node-id="3238:12216" data-name="negative-tank">
            <div className="absolute h-[40px] left-[128px] top-[154px] w-[72px]" data-node-id="3241:12191" data-name="floor-spill">
              <div className="absolute inset-[-16.43%_-9.76%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/bf807.webp" />
              </div>
            </div>
            <div className="absolute h-[50px] left-[138px] top-[160px] w-[52px]" data-node-id="3241:12218" data-name="reflection">
              <div className="absolute inset-[-4.07%_-3.27%_-3.54%_-3.27%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/10959.webp" />
              </div>
            </div>
            <div className="absolute h-[30px] left-[136px] top-[147px] w-[56px]" data-node-id="3238:12218" data-name="contact-shadow">
              <div className="absolute inset-[-10%_-5.36%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/63f1b.webp" />
              </div>
            </div>
            <div className="absolute h-[14px] left-[138px] top-[146px] w-[52px]" data-node-id="3238:12221" data-name="glass-back-edges">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/e6072.svg" />
              </div>
            </div>
            <div className="absolute h-[124px] left-[164px] top-[22px] w-0" data-node-id="3238:12222" data-name="glass-back-corner">
              <div className="absolute inset-[-0.4%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/3b7b3.svg" />
              </div>
            </div>
            <div className="absolute inset-0 pl-rv-col" style={{ "--i": 2, transformOrigin: "center 174px" }} data-name="liquid">
              <div className="absolute h-[72px] left-[138px] top-[102px] w-[26px]" data-node-id="3238:12223" data-name="liquid-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/af569.svg" />
              </div>
              <div className="absolute h-[72px] left-[164px] top-[102px] w-[26px]" data-node-id="3238:12224" data-name="liquid-right">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/00a3b.svg" />
              </div>
              <div className="absolute h-[18px] left-[144px] top-[150px] w-[40px]" data-node-id="3238:12225" data-name="liquid-core-glow">
                <div className="absolute inset-[-33.33%_-15%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/6e676.webp" />
                </div>
              </div>
              <div className="absolute h-[188px] left-0 top-0 w-[465px]" data-node-id="3238:12226" data-name="light-streaks">
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[28px] left-[141px] rounded-[2px] to-[rgba(255,255,255,0.9)] top-[131px] via-[70%] via-[rgba(237,230,255,0.54)] w-[2px]" data-node-id="3238:12227" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.72)] left-[141px] size-[2px] top-[119px]" data-node-id="3238:12228" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[28px] left-[143px] rounded-[2px] to-[rgba(255,255,255,0.41)] top-[132px] via-[70%] via-[rgba(237,230,255,0.24)] w-px" data-node-id="3238:12229" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[36px] left-[145px] rounded-[2px] to-[rgba(255,255,255,0.9)] top-[125px] via-[70%] via-[rgba(237,230,255,0.54)] w-[2px]" data-node-id="3238:12230" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.72)] left-[145px] size-[2px] top-[116px]" data-node-id="3238:12231" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[18px] left-[147px] rounded-[2px] to-[rgba(255,255,255,0.41)] top-[144px] via-[70%] via-[rgba(237,230,255,0.24)] w-px" data-node-id="3238:12232" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[42px] left-[149px] rounded-[2px] to-[rgba(255,255,255,0.9)] top-[121px] via-[70%] via-[rgba(237,230,255,0.54)] w-[2px]" data-node-id="3238:12233" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[32px] left-[151px] rounded-[2px] to-[rgba(255,255,255,0.41)] top-[133px] via-[70%] via-[rgba(237,230,255,0.24)] w-px" data-node-id="3238:12234" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[22px] left-[153px] rounded-[2px] to-[rgba(255,255,255,0.9)] top-[144px] via-[70%] via-[rgba(237,230,255,0.54)] w-[2px]" data-node-id="3238:12235" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[32px] left-[155px] rounded-[2px] to-[rgba(255,255,255,0.41)] top-[135px] via-[70%] via-[rgba(237,230,255,0.24)] w-px" data-node-id="3238:12236" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[28px] left-[157px] rounded-[2px] to-[rgba(255,255,255,0.9)] top-[140px] via-[70%] via-[rgba(237,230,255,0.54)] w-[2px]" data-node-id="3238:12237" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[46px] left-[159px] rounded-[2px] to-[rgba(255,255,255,0.41)] top-[123px] via-[70%] via-[rgba(237,230,255,0.24)] w-px" data-node-id="3238:12238" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[48px] left-[161px] rounded-[2px] to-[rgba(255,255,255,0.9)] top-[122px] via-[70%] via-[rgba(237,230,255,0.54)] w-[2px]" data-node-id="3238:12239" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[26px] left-[165px] rounded-[2px] to-[rgba(255,255,255,0.58)] top-[144px] via-[70%] via-[rgba(237,230,255,0.35)] w-[2px]" data-node-id="3238:12240" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.47)] left-[165px] size-[2px] top-[133px]" data-node-id="3238:12241" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[36px] left-[167px] rounded-[2px] to-[rgba(255,255,255,0.26)] top-[133px] via-[70%] via-[rgba(237,230,255,0.16)] w-px" data-node-id="3238:12242" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.21)] left-[167px] size-[2px] top-[124px]" data-node-id="3238:12243" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[34px] left-[169px] rounded-[2px] to-[rgba(255,255,255,0.58)] top-[134px] via-[70%] via-[rgba(237,230,255,0.35)] w-[2px]" data-node-id="3238:12244" data-name="streak" />
                <div className="absolute bg-[rgba(255,255,255,0.47)] left-[169px] size-[2px] top-[126px]" data-node-id="3238:12245" data-name="particle" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[30px] left-[171px] rounded-[2px] to-[rgba(255,255,255,0.26)] top-[137px] via-[70%] via-[rgba(237,230,255,0.16)] w-px" data-node-id="3238:12246" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[32px] left-[173px] rounded-[2px] to-[rgba(255,255,255,0.58)] top-[134px] via-[70%] via-[rgba(237,230,255,0.35)] w-[2px]" data-node-id="3238:12247" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[44px] left-[175px] rounded-[2px] to-[rgba(255,255,255,0.26)] top-[121px] via-[70%] via-[rgba(237,230,255,0.16)] w-px" data-node-id="3238:12248" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[32px] left-[177px] rounded-[2px] to-[rgba(255,255,255,0.58)] top-[131px] via-[70%] via-[rgba(237,230,255,0.35)] w-[2px]" data-node-id="3238:12249" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[32px] left-[179px] rounded-[2px] to-[rgba(255,255,255,0.26)] top-[130px] via-[70%] via-[rgba(237,230,255,0.16)] w-px" data-node-id="3238:12250" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[36px] left-[181px] rounded-[2px] to-[rgba(255,255,255,0.58)] top-[125px] via-[70%] via-[rgba(237,230,255,0.35)] w-[2px]" data-node-id="3238:12251" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[42px] left-[183px] rounded-[2px] to-[rgba(255,255,255,0.26)] top-[118px] via-[70%] via-[rgba(237,230,255,0.16)] w-px" data-node-id="3238:12252" data-name="streak" />
                <div className="absolute bg-gradient-to-b from-[rgba(255,255,255,0)] h-[36px] left-[185px] rounded-[2px] to-[rgba(255,255,255,0.58)] top-[123px] via-[70%] via-[rgba(237,230,255,0.35)] w-[2px]" data-node-id="3238:12253" data-name="streak" />
              </div>
              <div className="absolute h-[24px] left-[142px] top-[84px] w-[44px]" data-node-id="3238:12254" data-name="surface-haze">
                <div className="absolute inset-[-33.33%_-18.18%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/2fde6.webp" />
                </div>
              </div>
              <div className="absolute h-[28px] left-[138px] top-[88px] w-[52px]" data-node-id="3238:12255" data-name="surface">
                <div className="absolute inset-[-50%_-26.92%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/acc2f.webp" />
                </div>
              </div>
              <div className="absolute h-[14px] left-[138px] top-[102px] w-[52px]" data-node-id="3238:12256" data-name="meniscus">
                <div className="absolute inset-[-3.57%_-0.96%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/b052b.svg" />
                </div>
              </div>
              <div className="absolute h-[14px] left-[138px] top-[88px] w-[52px]" data-node-id="3238:12257" data-name="surface-back">
                <div className="absolute inset-[-3.57%_-0.96%]">
                  <img alt="" className="block max-w-none size-full" src="/figma/overview/7837f.svg" />
                </div>
              </div>
            </div>
            <div className="absolute h-[138px] left-[138px] top-[36px] w-[26px]" data-node-id="3238:12258" data-name="glass-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/cf86c.svg" />
            </div>
            <div className="absolute h-[138px] left-[164px] top-[36px] w-[26px]" data-node-id="3238:12259" data-name="glass-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/a6b83.svg" />
            </div>
            <div className="absolute h-[117.231px] left-[143px] top-[42.69px] w-[6px]" data-node-id="3238:12260" data-name="specular-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/663e0.svg" />
            </div>
            <div className="absolute h-[115.077px] left-[169px] top-[50.23px] w-[2px]" data-node-id="3238:12261" data-name="specular-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/08368.svg" />
            </div>
            <div className="absolute h-[120px] left-[162px] top-[51px] w-0" data-node-id="3238:12262" data-name="bevel-front">
              <div className="absolute inset-[-0.42%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/8501c.svg" />
              </div>
            </div>
            <div className="absolute h-[138px] left-[138px] top-[36px] w-[52px]" data-node-id="3238:12263" data-name="edge-sides">
              <div className="absolute inset-[-0.36%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/349a7.svg" />
              </div>
            </div>
            <div className="absolute h-[124px] left-[164px] top-[50px] w-0" data-node-id="3238:12264" data-name="edge-front">
              <div className="absolute inset-[-0.4%_-0.5px]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/4eb44.svg" />
              </div>
            </div>
            <div className="absolute h-[28px] left-[138px] top-[22px] w-[52px]" data-node-id="3238:12265" data-name="lid">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/overview/660a8.svg" />
            </div>
            <div className="absolute h-[14px] left-[138px] top-[22px] w-[52px]" data-node-id="3238:12266" data-name="lid-back">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/7f031.svg" />
              </div>
            </div>
            <div className="absolute h-[14px] left-[138px] top-[36px] w-[52px]" data-node-id="3238:12267" data-name="lid-front">
              <div className="absolute inset-[-3.57%_-0.96%]">
                <img alt="" className="block max-w-none size-full" src="/figma/overview/7544d.svg" />
              </div>
            </div>
            <p className="[word-break:break-word] absolute pl-rv-fade font-['Geist'] font-medium leading-[20px] left-[150px] text-[14px] text-white top-[62px] whitespace-nowrap" data-node-id="3238:12268">
              47%
            </p>
          </div>
          <div className="pl-hov-dim pl-rv-fade absolute gap-x-[8px] gap-y-[8px] grid grid-cols-[repeat(1,minmax(0,1fr))] grid-rows-[repeat(3,fit-content(100%))] left-[214px] top-[56px] w-[250px]" data-node-id="3087:35479" data-name="Positive ctn" style={{ "--i": 4 }}>
            <div className="content-stretch flex items-center justify-between justify-self-stretch relative self-start shrink-0" data-node-id="3087:35480" data-name="Positive ctn">
              <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="3087:35481" data-name="Positive ctn">
                <div className="h-[12px] relative shrink-0 w-[12.83px]" data-node-id="3087:35482" data-name="Chart">
                  <div className="absolute inset-[-183.33%_-171.48%_-145.06%_-171.48%]">
                    <img alt="" className="block max-w-none size-full" src="/figma/overview/f76e8.webp" />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:35487">
                  Positive
                </p>
              </div>
              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:35488">
                22%
              </p>
            </div>
            <div className="content-stretch flex items-center justify-between justify-self-stretch relative self-start shrink-0" data-node-id="3087:35489" data-name="Unsure ctn">
              <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="3087:35490" data-name="Unsure ctn">
                <div className="h-[12px] relative shrink-0 w-[12.83px]" data-node-id="3087:35491" data-name="Chart">
                  <div className="absolute inset-[-183.33%_-171.48%_-145.06%_-171.48%]">
                    <img alt="" className="block max-w-none size-full" src="/figma/overview/be089.webp" />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:35496">
                  Unsure
                </p>
              </div>
              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:35497">
                31%
              </p>
            </div>
            <div className="content-stretch flex items-center justify-between justify-self-stretch relative self-start shrink-0" data-node-id="3087:35498" data-name="Negative ctn">
              <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="3087:35499" data-name="Negative ctn">
                <div className="h-[12px] relative shrink-0 w-[12.83px]" data-node-id="3087:35500" data-name="Chart">
                  <div className="absolute inset-[-45.27%_-42.34%_-7%_-42.34%]">
                    <img alt="" className="block max-w-none size-full" src="/figma/overview/21c27.webp" />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:35505">
                  Negative
                </p>
              </div>
              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:35506">
                47%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- 6. Who it's for (3087:35507) ---------- */
const PINK = { backgroundImage: 'linear-gradient(90deg, #3A0F2E, #C23A82)' }
const PINK_LEAD = { backgroundImage: 'linear-gradient(90deg, rgba(255,79,160,0.5) 0%, rgba(255,79,160,0.92) 50%, #FF8AC4 88%, #FFE6F3 100%)' }
const WHO = [
  { name: 'Men', range: '18 to 29', rows: [
    { label: '18–24', score: 28, fill: 84, lit: 'm1824', litLeft: 4 },
    { label: '25–34', score: 29, fill: 88, lit: 'm2534', litLeft: 12, pill: ['green', 'Highest'], lead: true },
    { label: '35–44', score: 25, fill: 76, lit: 'm3544', litLeft: 4 },
    { label: '45–54', score: 22, fill: 66, lit: 'm4554', litLeft: 4 },
    { label: '55+', score: 18, fill: 54, lit: 'm55', litLeft: 4 },
  ] },
  { name: 'Women', range: '16 to 21', rows: [
    { label: '18–24', score: 20, fill: 60, lit: 'w1824', litLeft: 8 },
    { label: '25–34', score: 21, fill: 64, lit: 'w2534', litLeft: 4 },
    { label: '35–44', score: 21, fill: 64, lit: 'w3544', litLeft: 4 },
    { label: '45–54', score: 19, fill: 58, lit: 'w4554', litLeft: 12 },
    { label: '55+', score: 16, fill: 48, lit: 'w55', litLeft: 4, pill: ['orange', 'Lowest'] },
  ] },
  { name: 'Interest groups', range: '26 to 27', wrap: true, rows: [
    { label: 'US adults who follow news and investing', score: 27, fill: 82, lit: 'i1', litLeft: 4 },
    { label: 'US adults who comment on finance and politics', score: 26, fill: 78, lit: 'i2', litLeft: 4 },
  ] },
]

export function WhoItsFor() {
  return (
    <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.07)] content-stretch flex flex-col gap-[32px] items-start px-[28px] py-[32px] relative shrink-0 w-full" data-node-id="3087:35507" data-name="who-its-for">
      <div className="content-stretch flex items-end justify-between relative shrink-0 w-full" data-name="header">
        <SectionTitle title="Who it’s for" sub="Men under 35 like it most. Women score lower at every age." subClass="w-[560px] max-w-full" />
        <div className="pl-rv-fade content-stretch flex gap-[16px] items-center relative shrink-0" style={{ '--i': 2 }} data-name="legend">
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0">
            <div className="bg-gradient-to-r from-[rgba(255,79,160,0.6)] h-[8px] relative rounded-[2px] shrink-0 to-[#ff8ac4] w-[12px]" />
            <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.muted} whitespace-nowrap`}>Score out of 100</p>
          </div>
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0">
            <div className="bg-[var(--text\/primary,rgba(255,255,255,0.4))] h-[12px] opacity-85 relative rounded-[2px] shrink-0 w-[2px]" />
            <p className={`font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.muted} whitespace-nowrap`}>Study score 22</p>
          </div>
        </div>
      </div>
      <div className="content-stretch flex gap-[40px] items-start relative shrink-0 w-full" data-name="groups">
        {WHO.map((col, c) => (
          <div key={col.name} className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-0 relative" data-name="column">
            <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[6px] items-baseline relative shrink-0 whitespace-nowrap" data-name="column-header">
              <p className={`leading-[20px] relative shrink-0 text-[14px] ${T.primary}`}>{col.name}</p>
              <p className={`leading-[16px] relative shrink-0 text-[12px] ${T.muted}`}>scores</p>
              <p className={`leading-[16px] relative shrink-0 text-[12px] ${T.secondary}`}>{col.range}</p>
            </div>
            <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-name="rows">
              {col.rows.map((r, k) => (
                <div key={r.label} className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-name="row">
                  <div className={`content-stretch flex ${col.wrap ? 'items-start gap-[24px]' : 'h-[20px] items-center'} justify-between relative shrink-0 w-full`} data-name="label-line">
                    <div className={`content-stretch flex ${col.wrap ? 'flex-[1_0_0] min-w-px' : ''} gap-[8px] items-center relative shrink-0`}>
                      <p className={`[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative text-[14px] ${T.primary} ${col.wrap ? 'flex-[1_0_0] min-w-px' : 'shrink-0 whitespace-nowrap'}`}>{r.label}</p>
                      {r.pill && <div className="pl-rv-pop" style={{ '--i': k + 6 }}><Pill tone={r.pill[0]}>{r.pill[1]}</Pill></div>}
                    </div>
                    <p className={`[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] ${T.muted} whitespace-nowrap`}>{r.score} / 100</p>
                  </div>
                  <PixelBar
                    i={c * 2 + k} track={300} fill={r.fill} lit={A + 'wif-lit-' + r.lit + '.svg'} litLeft={r.litLeft} emptyRight={6} tick={66}
                    fillStyle={r.lead ? PINK_LEAD : PINK}
                    fillShadow={r.lead ? '0px 0px 16px 0px rgba(255,79,160,0.5), 0px 0px 2px 0px rgba(255,138,196,0.6)' : undefined}
                    inset="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.22),inset_0px_-2px_4px_0px_rgba(0,0,0,0.2)]"
                    head={r.lead ? 'bg-white rounded-[1px] shadow-[0px_0px_6px_0px_rgba(255,255,255,0.7)]' : 'bg-[rgba(255,255,255,0.75)] rounded-[1px]'}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
