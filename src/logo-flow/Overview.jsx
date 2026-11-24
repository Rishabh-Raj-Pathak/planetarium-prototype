import { RunBadge } from './Sidebar.jsx'

/* Overview while the study runs in the background (Figma 3728:14562) and once it is done (3728:15050).
   The study tops the Running list with the run badge; when it finishes it leaves the list and a toast
   says it is ready wherever they are. */

const F = '/figma/logo-flow'
const PILL = {
  aqua: ['rgba(79,209,255,0.18)', 'rgba(79,209,255,0.08)', '#4fd1ff'],
  blue: ['rgba(94,171,255,0.18)', 'rgba(94,171,255,0.08)', '#5eabff'],
  indigo: ['rgba(124,131,255,0.18)', 'rgba(124,131,255,0.08)', '#7c83ff'],
  teal: ['rgba(34,211,197,0.18)', 'rgba(34,211,197,0.08)', '#22d3c5'],
}
function Tag({ tone, children }) {
  const [a, b, c] = PILL[tone]
  return (
    <div className="lf-tag" style={{ backgroundImage: `linear-gradient(180deg, ${a}, ${b})`, color: c }}>{children}</div>
  )
}
const Divider = () => <div className="bg-[rgba(255,255,255,0.06)] h-px shrink-0 w-full" />
const Button = ({ children }) => (
  <div className="bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.06)] flex h-[32px] items-center justify-center px-[12px] rounded-[999px] shrink-0">
    <p className="font-medium text-[14px] leading-[18px] text-white whitespace-nowrap">{children}</p>
  </div>
)

function Row({ title, tag, tone, sub, right, shimmer, onClick }) {
  return (
    <div onClick={onClick} className={`bg-[rgba(255,255,255,0.04)] flex gap-[10px] items-center px-[16px] py-[10px] w-full ${onClick ? 'lf-row-btn' : ''}`}>
      <div className="flex flex-1 flex-col gap-[4px] min-w-0">
        <div className="flex gap-[8px] items-center">
          <p className={`text-[14px] leading-[18px] whitespace-nowrap ${shimmer ? 'lf-shimmer-text' : 'text-white'}`}>{title}</p>
          <Tag tone={tone}>{tag}</Tag>
        </div>
        <p className="text-[12px] leading-[16px] text-[#9e9e9e]">{sub}</p>
      </div>
      {right}
    </div>
  )
}

export default function Overview({ study, running, answers, total, left, progress, onStudy }) {
  return (
    <div className="lf-panel-scroll">
      <div className="relative flex flex-col gap-[80px] items-center overflow-hidden pb-[132px] rounded-[12px] w-full min-h-full">
        <img alt="" src={`${F}/ov-stars.webp`} className="absolute left-0 top-0 h-[340px] w-[1050px] max-w-none pointer-events-none" />
        <img alt="" src={`${F}/ov-glow.webp`} className="absolute max-w-none pointer-events-none" style={{ left: -570, top: -507, width: 2081, height: 876 }} />
        <div className="relative flex h-[62px] items-center pb-[12px] pt-[16px] px-[20px] w-full shrink-0">
          <p className="font-medium text-[14px] leading-[18px] text-white">Overview</p>
        </div>
        <div className="relative flex flex-col gap-[40px] items-start max-w-[1042px] pt-[24px] px-[200px] w-full shrink-0">
          <div className="flex flex-col gap-[32px] items-center w-full">
            <div className="lf-page-title text-center w-[642px]">
              <p>What would you like</p>
              <p>to test today?</p>
            </div>
            <div className="lf-composer flex flex-col gap-[24px] items-start pb-[12px] pt-[16px] px-[16px] rounded-[20px] w-full">
              <p className="text-[14px] leading-[18px] text-[#9e9e9e]">Describe what to test or drop the file</p>
              <div className="flex items-end justify-between w-full">
                <div className="flex gap-[8px] items-center">
                  <div className="border border-[rgba(255,255,255,0.04)] flex h-[28px] items-center px-[8px] rounded-[999px]">
                    <img alt="" src={`${F}/paperclip-12.svg`} className="size-[12px]" />
                  </div>
                  <div className="border border-[rgba(255,255,255,0.04)] flex gap-[6px] h-[28px] items-center opacity-80 pl-[10px] pr-[8px] rounded-[999px]">
                    <p className="text-[12px] leading-[16px]"><span className="text-[#9e9e9e]">Test </span><span className="text-white">Study</span></p>
                    <img alt="" src={`${F}/arrow-down-12.svg`} className="size-[12px]" />
                  </div>
                </div>
                <div className="lf-send">
                  <img alt="" src={`${F}/arrow-up-14.svg`} className="relative size-[14px]" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-[12px] w-full">
            <p className="font-medium text-[14px] leading-[18px] text-white">Running</p>
            <div className="lf-list">
              {running && (
                <>
                  <Row
                    title={study.name} tag="Logo" tone="aqua" shimmer onClick={onStudy}
                    sub={`${answers} of ${total} answers in`}
                    right={(
                      <div className="flex gap-[8px] items-center shrink-0">
                        <RunBadge progress={progress} logo={study.logo.src} />
                        <p className="text-[12px] leading-[16px] text-[#9e9e9e] whitespace-nowrap">About {left} left</p>
                      </div>
                    )}
                  />
                  <Divider />
                </>
              )}
              <Row title="Freelancer video ad" tag="Ads" tone="blue" sub="Waiting for your answer" right={<Button>Answer</Button>} />
              <Divider />
              <Row title="How teams hire freelancers" tag="Study" tone="indigo" sub="3 questions to review" right={<Button>Review</Button>} />
              <Divider />
              <Row title="Welcome email test" tag="Copy" tone="teal" shimmer sub="12 of 20 people done" right={<p className="text-[12px] leading-[16px] text-[#9e9e9e] whitespace-nowrap">4 min left</p>} />
            </div>
          </div>

          <div className="flex flex-col gap-[12px] w-full">
            <div className="flex items-center justify-between w-full">
              <p className="font-medium text-[14px] leading-[18px] text-white">Latest results</p>
              <div className="flex gap-[6px] items-center">
                <p className="text-[12px] leading-[16px] text-[#9e9e9e]">View all</p>
                <img alt="" src={`${F}/arrow-right-12.svg`} className="size-[12px]" />
              </div>
            </div>
            <div className="lf-list">
              <div className="flex flex-col gap-[12px] p-[16px] w-full">
                <div className="flex items-center justify-between w-full">
                  <div className="flex gap-[8px] items-center">
                    <p className="font-medium text-[14px] leading-[18px] text-white">Freelancer hiring: headline</p>
                    <Tag tone="teal">Copy</Tag>
                  </div>
                  <p className="text-[12px] leading-[16px] text-[#9e9e9e]">Oct 25</p>
                </div>
                <div className="flex flex-col gap-[12px] w-full">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex gap-[8px] items-center">
                      <p className="text-[14px] leading-[18px] text-white">Headline 3</p>
                      <div className="lf-tag gap-[4px] pl-[6px]" style={{ backgroundImage: 'linear-gradient(180deg, rgba(245,196,0,0.22), rgba(245,196,0,0.12))', color: '#f5c400', borderRadius: 999 }}>
                        <img alt="" src={`${F}/crown-12.svg`} className="size-[12px]" />Winner
                      </div>
                    </div>
                    <p className="text-[12px] leading-[16px] text-[#9e9e9e]">12 of 20 picked this</p>
                  </div>
                  <div className="relative h-[22px] w-full">
                    <img alt="" src={`${F}/ov-bars.webp`} className="absolute max-w-none" style={{ left: -19, top: -17, width: 627, height: 57 }} />
                  </div>
                </div>
                <div className="flex gap-[4px] items-center">
                  <p className="text-[12px] leading-[16px] text-[#9e9e9e]">Open report</p>
                  <img alt="" src={`${F}/arrow-right-up-14.svg`} className="size-[14px]" />
                </div>
              </div>
              {[['Prime Day banner', 'Ads', 'blue', '11 of 20 picked banner A', 'Oct 23'], ['Holiday landing page', 'Website', 'aqua', '15 of 20 stayed on the page', 'Oct 20'], ['Pricing page copy', 'Copy', 'teal', '13 of 20 picked version A', 'Oct 18']].map(([t, g, tone, sub, d]) => (
                <div key={t} className="w-full">
                  <Divider />
                  <div className="flex gap-[10px] items-center px-[16px] py-[10px] w-full">
                    <div className="flex flex-1 flex-col gap-[4px] min-w-0">
                      <div className="flex gap-[8px] items-center"><p className="text-[14px] leading-[18px] text-white whitespace-nowrap">{t}</p><Tag tone={tone}>{g}</Tag></div>
                      <p className="text-[12px] leading-[16px] text-[#9e9e9e]">{sub}</p>
                    </div>
                    <p className="text-[12px] leading-[16px] text-[#9e9e9e]">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-[12px] w-full">
            <div className="flex items-center justify-between w-full">
              <p className="font-medium text-[14px] leading-[18px] text-white">Drafts</p>
              <div className="flex gap-[6px] items-center">
                <p className="text-[12px] leading-[16px] text-[#9e9e9e]">View all</p>
                <img alt="" src={`${F}/arrow-right-12.svg`} className="size-[12px]" />
              </div>
            </div>
            <div className="flex gap-[12px] w-full">
              {[['Checkout page flow', 'Website', 'aqua', 'Oct 15', 'stepper-1'], ['Homepage hero', 'Copy', 'teal', 'Oct 12', 'stepper-2']].map(([t, g, tone, d, s]) => (
                <div key={t} className="border border-dashed border-[rgba(255,255,255,0.06)] flex flex-1 flex-col p-[4px] rounded-[12px]">
                  <div className="flex flex-col gap-[12px] p-[8px] w-full">
                    <div className="flex items-center justify-between w-full">
                      <p className="text-[14px] leading-[18px] text-white">{t}</p>
                      <img alt="" src={`${F}/${s}.svg`} className="size-[18px]" />
                    </div>
                    <div className="flex items-center justify-between w-full">
                      <Tag tone={tone}>{g}</Tag>
                      <p className="text-[12px] leading-[16px] text-[#9e9e9e]">{d}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Figma 3728:15540: bottom right, auto-dismisses; Open results goes to the overview of the study
export function ReadyToast({ onOpen, onDone }) {
  return (
    <div className="lf-toast" onAnimationEnd={(e) => { if (e.animationName === 'lf-toast-timer') onDone?.() }}>
      <img alt="" src={`${F}/check-circle-16.svg`} className="size-[16px] shrink-0" />
      <p className="text-[14px] leading-[18px] text-[rgba(255,255,255,0.85)] whitespace-nowrap">Your logo study is ready</p>
      <button type="button" onClick={onOpen} className="lf-toast-action">Open results</button>
      <div className="lf-toast-track" />
      <div className="lf-toast-timer" />
    </div>
  )
}
