import { useEffect, useRef, useState } from 'react'

/* Screen index: the Figma cover "00 Cover: Study test flow" (3087:48902) as a review tool.
   "Click any screen name to go straight to it." Opens from the small button bottom-right or Shift+?.
   Each entry jumps to a screen and, for edge states, opens it already in that state. */

const COLUMNS = [
  {
    title: 'Running a study',
    items: [
      ['Landing page', { screen: 'home' }],
      ['The chat box', { screen: 'start' }],
      ['Who reacts: 12 groups', { screen: 'setup' }],
      ['Ask: the 6 questions', { screen: 'setup', demo: 'ask' }],
      ['Size: Quick depth and the price', { screen: 'setup', demo: 'size' }],
      ['Running: what it’s doing now', { screen: 'running' }],
      ['Overview, first screen', { screen: 'results', tab: 'overview' }],
    ],
  },
  {
    title: 'Picking who reacts',
    items: [
      ['Picking groups for your logo', { screen: 'setup', demo: 'who-loading' }],
      ['See the 12 you picked', { screen: 'setup', demo: 'who-picked' }],
      ['No saved groups yet', { screen: 'setup', demo: 'who-saved' }],
      ['Search for a group', { screen: 'setup', demo: 'who-search' }],
      ['None picked', { screen: 'setup', demo: 'who-none' }],
      ['Typing a description', { screen: 'setup', demo: 'who-typing' }],
      ['Finding groups from a description', { screen: 'setup', demo: 'who-finding' }],
      ['New groups added', { screen: 'setup', demo: 'who-added' }],
    ],
  },
  {
    title: 'Building your own group',
    items: [
      ['Describe who you want', { screen: 'setup', demo: 'custom-describe' }],
      ['We fill in the details', { screen: 'setup', demo: 'custom-panel' }],
      ['Building, 12 is the most', { screen: 'setup', demo: 'custom-building' }],
      ['Ready and swapped in', { screen: 'setup', demo: 'custom-ready' }],
    ],
  },
  {
    title: 'When setup goes wrong',
    items: [
      ['The logo can’t be read', { screen: 'start', demo: 'invalid' }],
      ['Deep needs the Growth plan', { screen: 'setup', demo: 'size-deep' }],
      ['Not enough credits', { screen: 'setup', demo: 'size-credits' }],
      ['Stop the run and see what you pay', { screen: 'running', demo: 'stop-confirm' }],
      ['Stopped early', { screen: 'running', demo: 'stopped' }],
      ['One group couldn’t answer', { screen: 'running', demo: 'one-failed' }],
      ['Left off, kept for 24 hours', { screen: 'start', demo: 'left-off' }],
    ],
  },
  {
    title: 'The study',
    items: [
      ['The study overview', { screen: 'results', tab: 'overview' }],
      ['Every group’s answers', { screen: 'results', tab: 'data' }],
      ['The written report', { screen: 'results', tab: 'report' }],
    ],
  },
  {
    title: 'Follow-ups',
    items: [
      ['Ask everyone', { screen: 'results', tab: 'followups', demo: 'ask-everyone' }],
      ['Hover a suggestion', { screen: 'results', tab: 'followups', demo: 'hover-suggestion' }],
      ['Ask 2 groups', { screen: 'results', tab: 'followups', demo: 'ask-two' }],
      ['Answers coming in', { screen: 'results', tab: 'followups', demo: 'answers-coming' }],
      ['Group discussion', { screen: 'results', tab: 'followups', demo: 'discussion' }],
      ['Discussion answers coming in', { screen: 'results', tab: 'followups', demo: 'discussion-coming' }],
    ],
  },
]

export default function ScreenIndex({ open, onOpen, onClose, onJump }) {
  const [shown, setShown] = useState(open)
  const [closing, setClosing] = useState(false)
  const timer = useRef(0)
  // keep it mounted for its 140ms exit
  if (open && (!shown || closing)) { setShown(true); setClosing(false) }
  if (!open && shown && !closing) setClosing(true)
  useEffect(() => {
    if (!closing) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { setShown(false); setClosing(false) }, 140)
    return () => clearTimeout(timer.current)
  }, [closing])

  return (
    <>
      {/* the bottom "Screens" pill was removed (Rishabh, Nov 23); the index still opens with Shift+? */}
      {shown && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-[32px] ${closing ? 'pl-more-out' : ''}`} role="dialog" aria-label="All screens">
          <div className="absolute inset-0 bg-[rgba(8,8,10,0.72)] pl-scrim-in" onClick={onClose} />
          <div className="pl-index-in relative w-full max-w-[1280px] max-h-full overflow-y-auto pl-scroll rounded-[16px] border border-[rgba(255,255,255,0.12)] bg-[#141416] shadow-[0px_24px_48px_rgba(0,0,0,0.6)] p-[32px]">
            <div className="flex items-baseline justify-between gap-[16px] mb-[24px]">
              <div className="flex flex-col gap-[4px]">
                <p className="font-['Archivo'] font-extrabold text-[24px] leading-[32px] text-white">Study test</p>
                <p className="text-[14px] leading-[20px] text-[#9e9e9e]">Click any screen name to go straight to it.</p>
              </div>
              <button type="button" onClick={onClose} className="pl-btn h-[32px] px-[12px] rounded-[999px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.06)] text-[14px] leading-[18px] font-medium">Close</button>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-[32px] gap-y-[32px]">
              {COLUMNS.map((col) => (
                <div key={col.title} className="flex flex-col gap-[8px]">
                  <p className="text-[12px] leading-[16px] font-medium text-[#5eabff]">{col.title}</p>
                  <div className="flex flex-col">
                    {col.items.map(([label, target]) => (
                      <button
                        type="button"
                        key={label}
                        onClick={() => onJump(target)}
                        className="text-left -mx-[8px] px-[8px] py-[6px] rounded-[8px] text-[14px] leading-[20px] text-[rgba(255,255,255,0.85)] transition-colors duration-[160ms] hover:bg-[rgba(255,255,255,0.06)] hover:text-white"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
