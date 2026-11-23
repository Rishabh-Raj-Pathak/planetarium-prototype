import { useLayoutEffect, useRef } from 'react'
import MoreMenuButton from '../components/MoreMenu.jsx'
import { TopAnswer, DoThisFirst, HowIdeaLanded, EveryQuestion, SaidAndAnswered, WhoItsFor } from './OverviewSections.jsx'
const imgBrandPlanetariumMark = "/figma/results/9aed6.svg";
const imgCircle = "/figma/results/ea3a8.png";
const imgBoldNetworkItProgrammingSidebarMinimalistic = "/figma/results/5d887.svg";
const imgChart = "/figma/results/103fc.svg";
const imgBoldArrowsSortVertical = "/figma/results/83da7.svg";
const imgBoldMessagesConversationChatRound = "/figma/results/7d69a.svg";
const imgBoldSearchMagnifer = "/figma/results/7caf9.svg";
const imgBoldSettingsFineTuningWidget = "/figma/results/0f45e.svg";
const imgBoldMapLocationPeopleNearby = "/figma/results/e3a34.svg";
const imgLinearArrowsAltArrowRight = "/figma/results/80601.svg";
const imgLinearArrowsAltArrowDown = "/figma/results/8e63c.svg";
const imgLinearMessagesConversationChatRoundLine = "/figma/results/89b86.svg";
const imgBoldAstronomyStarCircle = "/figma/results/1ba7c.svg";
const imgBoldArrowsSortVertical1 = "/figma/results/c2ae2.svg";
const imgLinearArrowsRestart = "/figma/results/6a32d.svg";
const imgTrailing = "/figma/results/f7c15.svg";
const imgIcon = "/figma/results/ba196.svg";
const imgLinearEssentionalUiMenuDots = "/figma/results/13c5e.svg";
const imgLinearDesignToolsLayers = "/figma/results/d0711.svg";
const imgLinearUsersUsersGroupRounded = "/figma/results/05130.svg";
const imgLinearNotesDocumentText = "/figma/results/ff168.svg";
const imgLinearTimeCalendar = "/figma/results/e9dc0.svg";
const imgDepthYes = "/figma/results/882d6.svg";
const imgDepthNo = "/figma/results/c8329.svg";
const imgDepthNotSure = "/figma/results/41545.svg";
const imgEllipseYes = "/figma/results/1ae5a.webp";
const imgEllipseNo = "/figma/results/db311.webp";
const imgEllipseNotSure = "/figma/results/8e185.webp";
const imgLinearElectronicDevicesLightbulbMinimalistic = "/figma/results/64a0e.svg";
const imgLinearEssentionalUiCopy = "/figma/results/5c210.svg";
const imgLinearEssentionalUiInfoCircle = "/figma/results/c87ea.svg";
const imgCircle1 = "/figma/results/29181.svg";
const imgCircle2 = "/figma/results/7abfe.webp";
const imgCircle3 = "/figma/results/a2b24.webp";
const imgCircle4 = "/figma/results/701e2.webp";
const imgCircle5 = "/figma/results/4b264.webp";
const imgCircle6 = "/figma/results/18410.webp";
const imgDot = "/figma/results/c42f1.webp";
const imgDot1 = "/figma/results/fd1ae.svg";
const imgDot2 = "/figma/results/61571.svg";
const imgDot3 = "/figma/results/127f6.webp";
const imgShape = "/figma/results/fb277.svg";
const imgChart1 = "/figma/results/1d2eb.webp";
const imgChart2 = "/figma/results/eff90.webp";
const imgChart3 = "/figma/results/6c7ef.webp";
const imgChart4 = "/figma/results/4598a.webp";
const imgChart5 = "/figma/results/ef940.webp";
const imgChart6 = "/figma/results/70418.webp";
const imgPersonFace = "/figma/results/6222f.svg";
const imgGroup = "/figma/results/3efdf.svg";
const imgGroup1 = "/figma/results/29162.svg";
const imgGroup2 = "/figma/results/a419b.svg";
const imgGroup3 = "/figma/results/8bd4b.svg";
const imgGroup4 = "/figma/results/48b75.svg";
const imgGroup5 = "/figma/results/96930.svg";
const imgPersonFace1 = "/figma/results/82521.svg";
const imgGroup6 = "/figma/results/e4d56.svg";
const imgGroup7 = "/figma/results/23278.svg";
const imgGroup8 = "/figma/results/8fa57.svg";
const imgTrailing1 = "/figma/results/b4249.svg";
const imgIcon1 = "/figma/results/0f066.svg";
const imgLinearMessagesConversationChatRoundDots = "/figma/results/1938c.svg";
const imgLinearUsersUsersGroupRounded1 = "/figma/results/e011c.svg";
const imgLinearArrowsRestart1 = "/figma/results/e427e.svg";
const imgLinearArrowsActionMinimizeSquareMinimalistic = "/figma/results/f4caa.svg";
const imgLinearEssentionalUiInfoCircle1 = "/figma/results/94c4b.svg";

function BrandPlanetariumMark({ className }) {
  return (
    <div className={className || "relative size-[20px]"} data-node-id="1429:17706" data-name="Brand/Planetarium mark">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBrandPlanetariumMark} />
    </div>
  );
}

export const TABS = [['overview', 'Overview'], ['data', 'Data'], ['followups', 'Follow-ups'], ['report', 'Report']]

export default function Results({ tab = 'overview', onTab, children, onMore }) {
  // each tab opens at its top (the scroll container is shared)
  const scrollRef = useRef(null)
  useLayoutEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 }, [tab])
  return (
    <div className="bg-[var(--background\/app,#0e0e0e)] content-stretch flex items-start relative size-full" data-node-id="3087:46991" data-name="Results: overview first screen">
      <div className=" content-stretch flex flex-col h-full items-start relative shrink-0 w-[230px]" data-node-id="3087:46992" data-name="Sidebar">
        <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px relative w-full" data-node-id="3087:46993" data-name="Studio Maydit ctn">
          <div className="content-stretch flex h-[48px] items-center justify-between pb-[12px] pt-[16px] px-[12px] relative shrink-0 w-full" data-node-id="3087:46994" data-name="Row">
            <BrandPlanetariumMark className="relative shrink-0 size-[20px]" />
            <div className="relative shrink-0 size-[16px]" data-node-id="3087:46996" data-name="Bold / Network, IT, Programming / Sidebar Minimalistic">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldNetworkItProgrammingSidebarMinimalistic} />
            </div>
          </div>
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[20px] items-start min-h-px pb-[8px] pt-[12px] px-[8px] relative w-full" data-node-id="3087:46997" data-name="Studio Maydit ctn">
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:46998" data-name="Studio Maydit ctn">
              <div className="content-stretch flex items-center justify-between overflow-clip px-[12px] py-[10px] relative rounded-[10px] shadow-[0px_4.889px_9.778px_0px_rgba(0,0,0,0.08),0px_2.444px_4.889px_0px_rgba(0,0,0,0.12),0px_1.222px_2.444px_0px_rgba(0,0,0,0.16)] shrink-0 w-full" data-node-id="3087:46999" data-name="Studio Maydit chip">
                <div aria-hidden className="absolute bg-[var(--surface\/1,rgba(255,255,255,0.02))] inset-0 pointer-events-none rounded-[10px]" />
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="3087:47000" data-name="Studio Maydit ctn">
                  <div className="relative shrink-0 size-[20px]" data-node-id="3087:47001" data-name="Chart">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChart} />
                  </div>
                  <div className="[word-break:break-word] flex flex-col font-['Geist'] font-normal justify-center leading-[0] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:47003">
                    <p className="leading-[18px]">Studio Maydit</p>
                  </div>
                </div>
                <div className="relative shrink-0 size-[14px]" data-node-id="3087:47004" data-name="Bold / Arrows / Sort Vertical">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldArrowsSortVertical} />
                </div>
                <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_0px_0px_1.222px_rgba(253,253,255,0.04)]" />
              </div>
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:47005" data-name="New test ctn">
                <div className="bg-[var(--surface\/3,rgba(255,255,255,0.06))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex gap-[10px] h-[36px] items-center overflow-clip px-[12px] py-[8px] relative rounded-[10px] shadow-[0px_2px_4px_-1px_rgba(0,0,0,0.08),0px_1px_1px_-1px_rgba(0,0,0,0.12),0px_0px_0px_1px_rgba(0,0,0,0.12)] shrink-0 w-full" data-node-id="3087:47006" data-name="New test chip">
                  <div className="relative shrink-0 size-[16px]" data-node-id="3087:47007" data-name="Bold / Messages, Conversation / Chat Round">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldMessagesConversationChatRound} />
                  </div>
                  <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="3087:47008" data-name="New test ctn">
                    <div className="[word-break:break-word] flex flex-col font-['Geist'] font-normal justify-center leading-[0] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:47009">
                      <p className="leading-[18px]">New test</p>
                    </div>
                  </div>
                </div>
                <div className="bg-[var(--surface\/2,rgba(255,255,255,0.04))] border border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-solid content-stretch flex gap-[10px] h-[36px] items-center overflow-clip px-[12px] py-[8px] relative rounded-[10px] shrink-0 w-full" data-node-id="3087:47010" data-name="Search chip">
                  <div className="content-stretch flex flex-[1_0_0] gap-[10px] items-center min-w-px relative" data-node-id="3087:47011" data-name="Search ctn">
                    <div className="relative shrink-0 size-[16px]" data-node-id="3087:47012" data-name="Bold / Search / Magnifer">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldSearchMagnifer} />
                    </div>
                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:47013">
                      Search
                    </p>
                  </div>
                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:47014">
                    ⌘K
                  </p>
                </div>
              </div>
              <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:47015" data-name="Overview ctn">
                <div className="content-stretch flex gap-[10px] h-[36px] items-center overflow-clip px-[12px] py-[8px] relative rounded-[10px] shrink-0 w-full" data-node-id="3087:47016" data-name="Overview ctn">
                  <div className="relative shrink-0 size-[16px]" data-node-id="3087:47017" data-name="Bold / Settings, Fine Tuning / Widget">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldSettingsFineTuningWidget} />
                  </div>
                  <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="3087:47018" data-name="Overview ctn">
                    <div className="[word-break:break-word] flex flex-col font-['Geist'] font-normal justify-center leading-[0] relative shrink-0 text-[14px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:47019">
                      <p className="leading-[18px]">Overview</p>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex gap-[10px] h-[36px] items-center overflow-clip px-[12px] py-[8px] relative rounded-[10px] shrink-0 w-full" data-node-id="3087:47020" data-name="Audiences ctn">
                  <div className="relative shrink-0 size-[16px]" data-node-id="3087:47021" data-name="Bold / Map & Location / People Nearby">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldMapLocationPeopleNearby} />
                  </div>
                  <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="3087:47022" data-name="Audiences ctn">
                    <div className="[word-break:break-word] flex flex-col font-['Geist'] font-normal justify-center leading-[0] relative shrink-0 text-[14px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:47023">
                      <p className="leading-[18px]">Audiences</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:47024" data-name="Folders ctn">
              <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:47025" data-name="Folders ctn">
                <div className="content-stretch flex gap-[4px] h-[28px] items-center px-[12px] relative shrink-0 w-full" data-node-id="3087:47026" data-name="Folders ctn">
                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:47027">
                    Folders
                  </p>
                  <div className="relative shrink-0 size-[12px]" data-node-id="3087:47028" data-name="Linear / Arrows / Alt Arrow Right">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearArrowsAltArrowRight} />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:47038" data-name="Running ctn">
                <div className="content-stretch flex h-[28px] items-center justify-between px-[12px] relative shrink-0 w-full" data-node-id="3087:47039" data-name="Running ctn">
                  <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="3087:47040" data-name="Running ctn">
                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:47041">
                      Running
                    </p>
                    <div className="relative shrink-0 size-[12px]" data-node-id="3087:47042" data-name="Linear / Arrows / Alt Arrow Down">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearArrowsAltArrowDown} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex gap-[8px] h-[32px] items-center overflow-clip px-[12px] relative rounded-[8px] shrink-0 w-full" data-node-id="3087:47044" data-name="Spring ad in ctn">
                  <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[18px] min-w-px overflow-hidden relative text-[14px] text-[color:var(--text\/primary,white)] text-ellipsis whitespace-nowrap" data-node-id="3087:47045">
                    Spring ad in the feed
                  </p>
                  <div className="relative shrink-0 size-[14px]" data-node-id="3087:47046" data-name="Linear / Messages, Conversation / Chat Round Line">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearMessagesConversationChatRoundLine} />
                  </div>
                </div>
                <div className="content-stretch flex gap-[8px] h-[32px] items-center overflow-clip px-[12px] relative rounded-[8px] shrink-0 w-full" data-node-id="3087:47047" data-name="How teams hire ctn">
                  <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[18px] min-w-px overflow-hidden relative text-[14px] text-[color:var(--text\/primary,white)] text-ellipsis whitespace-nowrap" data-node-id="3087:47048">
                    How teams hire freelancers
                  </p>
                  <div className="relative shrink-0 size-[14px]" data-node-id="3087:47049" data-name="Linear / Messages, Conversation / Chat Round Line">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearMessagesConversationChatRoundLine} />
                  </div>
                </div>
                <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] h-[32px] items-center overflow-clip px-[12px] relative rounded-[8px] shrink-0 w-full whitespace-nowrap" data-node-id="3087:47050" data-name="Spring email subject ctn">
                  <p className="bg-clip-text flex-[1_0_0] leading-[18px] min-w-px overflow-hidden relative text-[14px] text-[transparent] text-ellipsis" data-node-id="3087:47051" style={{ backgroundImage: "linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 18%, rgba(255, 255, 255, 0.4) 45%, rgb(255, 255, 255) 72%, rgb(255, 255, 255) 100%)" }}>
                    Spring email subject lines
                  </p>
                  <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))]" data-node-id="3087:47052">
                    4 min
                  </p>
                </div>
              </div>
              <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:47053" data-name="Drafts ctn">
                <div className="content-stretch flex h-[28px] items-center justify-between px-[12px] relative shrink-0 w-full" data-node-id="3087:47054" data-name="Drafts ctn">
                  <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="3087:47055" data-name="Drafts ctn">
                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:47056">
                      Drafts
                    </p>
                    <div className="relative shrink-0 size-[12px]" data-node-id="3087:47057" data-name="Linear / Arrows / Alt Arrow Right">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearArrowsAltArrowRight} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:47065" data-name="Completed ctn">
                <div className="content-stretch flex gap-[4px] h-[28px] items-center px-[12px] relative shrink-0 w-full" data-node-id="3087:47066" data-name="Completed ctn">
                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:47067">
                    Completed
                  </p>
                  <div className="relative shrink-0 size-[12px]" data-node-id="3087:47068" data-name="Linear / Arrows / Alt Arrow Down">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearArrowsAltArrowDown} />
                  </div>
                </div>
                <div className="[word-break:break-word] bg-gradient-to-b border border-[rgba(255,255,255,0.16)] border-solid content-stretch flex font-['Geist'] font-normal from-[rgba(255,255,255,0.09)] gap-[8px] h-[32px] items-center px-[12px] relative rounded-[8px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.35),0px_1px_2px_0px_rgba(0,0,0,0.35)] shrink-0 to-[rgba(255,255,255,0.04)] w-full whitespace-nowrap" data-node-id="3087:47069" data-name="Home page price chip">
                  <p className="flex-[1_0_0] leading-[18px] min-w-px overflow-hidden relative text-[14px] text-[color:var(--text\/primary,white)] text-ellipsis" data-node-id="3087:47070">
                    Home page price check
                  </p>
                  <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))]" data-node-id="3087:47071">
                    Oct 27
                  </p>
                </div>
                <div className="content-stretch flex h-[32px] items-center pl-[12px] relative shrink-0 w-full" data-node-id="3087:47072" data-name="Show more ctn">
                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:47073">
                    Show more
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start pb-[8px] px-[8px] relative shrink-0 w-full" data-node-id="3087:47074" data-name="1096672 credits left ctn">
            <div className="content-stretch flex h-[36px] items-center overflow-clip px-[12px] py-[8px] relative rounded-[8px] shrink-0 w-full" data-node-id="3087:47075" data-name="1096672 credits left ctn">
              <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="3087:47076" data-name="1096672 credits left ctn">
                <div className="relative shrink-0 size-[16px]" data-node-id="3087:47077" data-name="Bold / Astronomy / Star Circle">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldAstronomyStarCircle} />
                </div>
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="3087:47078" data-name="1096672 credits left ctn">
                  <div className="[word-break:break-word] flex flex-col font-['Geist'] font-normal justify-center leading-[0] relative shrink-0 text-[0px] text-white whitespace-nowrap" data-node-id="3087:47079">
                    <p className="text-[12px]">
                      <span className="leading-[16px] text-[color:var(--text\/primary,white)]">{`1,096,672 `}</span>
                      <span className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] text-[color:var(--text\/muted,#9e9e9e)]">credits left</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="border border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-solid content-stretch flex items-center justify-between px-[12px] py-[10px] relative rounded-[10px] shadow-[0px_4.889px_9.778px_0px_rgba(0,0,0,0.08),0px_2.444px_4.889px_0px_rgba(0,0,0,0.12),0px_1.222px_2.444px_0px_rgba(0,0,0,0.16)] shrink-0 w-full" data-node-id="3087:47080" data-name="Zac Stern chip">
              <div aria-hidden className="absolute bg-[var(--surface\/1,rgba(255,255,255,0.02))] inset-0 pointer-events-none rounded-[10px]" />
              <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="3087:47081" data-name="Zac Stern ctn">
                <div className="relative shrink-0 size-[20px]" data-node-id="3087:47082" data-name="Circle">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" height="20" src={imgCircle} width="20" />
                </div>
                <div className="[word-break:break-word] flex flex-col font-['Geist'] font-normal justify-center leading-[0] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:47083">
                  <p className="leading-[18px]">Zac Stern</p>
                </div>
              </div>
              <div className="relative shrink-0 size-[16px]" data-node-id="3087:47084" data-name="Bold / Arrows / Sort Vertical">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldArrowsSortVertical1} />
              </div>
              <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_0px_0px_0px_rgba(253,253,255,0.04)]" />
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex flex-col items-start p-[4px] relative flex-1 min-w-0 !h-full min-h-0 !overflow-hidden" data-node-id="3087:47085" data-name="Content">
        <div className=" bg-[var(--background\/panel,#131313)] content-stretch flex flex-col items-start overflow-hidden relative rounded-[12px] w-full !h-full max-h-full" data-node-id="3087:47086" data-name="Tests card">
          <div className="border-[var(--border\/default,rgba(255,255,255,0.06))] border-b border-solid content-stretch flex h-[56px] items-start relative shrink-0 w-full" data-node-id="3087:47087" data-name="Top bar">
            <div className="content-stretch flex flex-[1_0_0] h-full items-center justify-between min-w-px pl-[28px] pr-[20px] relative" data-node-id="3087:47088" data-name="Tests ctn">
              <div className="[word-break:break-word] content-stretch flex gap-[6px] items-center leading-[18px] relative shrink-0 text-[14px] whitespace-nowrap" data-node-id="3087:47089" data-name="Tests ctn">
                <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:47090">
                  Tests
                </p>
                <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--text\/faint,rgba(255,255,255,0.4))]" data-node-id="3087:47091">
                  /
                </p>
                <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:47092">
                  Logo mark: brand perception and trust
                </p>
                <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--text\/faint,rgba(255,255,255,0.4))]" data-node-id="3087:47093">
                  /
                </p>
                <p key={tab} className="pl-crumb font-['Geist'] font-medium relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:47094">
                  {TABS.find((t) => t[0] === tab)?.[1]}
                </p>
              </div>
              <div className="content-stretch flex gap-[12px] items-center relative shrink-0" data-node-id="3087:47095" data-name="Run with changes ctn">
                <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="3087:47096" data-name="Actions">
                  <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center overflow-clip pl-[10px] pr-[8px] py-[6px] relative rounded-[8px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:47097" data-name="Report/Button">
                    <div className="relative shrink-0 size-[14px]" data-node-id="I3087:47097;1793:15" data-name="Linear / Arrows / Restart">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearArrowsRestart} />
                    </div>
                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="I3087:47097;1793:16">
                      Run with changes
                    </p>
                    <div className="relative shrink-0 size-[12px]" data-node-id="I3087:47097;1793:17" data-name="Trailing">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTrailing} />
                    </div>
                  </div>
                  <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center overflow-clip px-[10px] py-[6px] relative rounded-[8px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:47098" data-name="Report/Button">
                    <div className="relative shrink-0 size-[14px]" data-node-id="I3087:47098;1793:8" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                    </div>
                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="I3087:47098;1793:9">
                      Compare
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex items-center relative shrink-0" data-node-id="3087:47099" data-name="More ctn">
                  <MoreMenuButton icon={imgLinearEssentionalUiMenuDots} onPick={onMore} />
                </div>
              </div>
            </div>
          </div>
          <div ref={scrollRef} className={`content-stretch flex items-start relative w-full flex-1 min-h-0 ${tab === 'followups' ? 'overflow-hidden' : 'overflow-y-auto overflow-x-clip pl-scroll'}`} data-node-id="3087:47101" data-name="Overview ctn">
            <div className={`content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative ${tab === 'followups' ? 'h-full' : ''}`} data-node-id="3087:47102" data-name="Overview ctn">
              <div className="content-stretch flex items-start sticky top-0 z-10 bg-[#131313] shrink-0 w-full" data-node-id="3087:47103" data-name="Overview ctn">
                <div className="border-[var(--border\/default,rgba(255,255,255,0.06))] border-b border-solid content-stretch flex flex-[1_0_0] gap-[24px] h-[44px] items-end min-w-px overflow-clip px-[28px] relative" data-node-id="3087:47104" data-name="Overview card">
                  {TABS.map(([key, label]) => (
                    <button type="button" key={key} onClick={() => onTab?.(key)} className="pl-tab content-stretch flex flex-col gap-[10px] items-start relative shrink-0" aria-current={tab === key ? 'page' : undefined}>
                      <p className={`[word-break:break-word] font-['Geist'] leading-[18px] relative shrink-0 text-[14px] whitespace-nowrap transition-colors duration-[180ms] ${tab === key ? 'font-medium text-[color:var(--text\/primary,white)]' : 'font-normal text-[color:var(--text\/muted,#9e9e9e)] hover:text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]'}`}>
                        {label}
                      </p>
                      <div className={`bg-white h-[2px] relative shrink-0 w-full origin-bottom transition-[opacity,transform] duration-[220ms] ease-[var(--ease-out)] ${tab === key ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0'}`} data-name="Line" />
                    </button>
                  ))}
                </div>
                <div className="border-[var(--border\/default,rgba(255,255,255,0.06))] border-b border-solid content-center flex flex-wrap gap-[6px] items-center px-[20px] relative self-stretch shrink-0" data-node-id="3087:47117" data-name="Logo card">
                  <div className="bg-[var(--accent\/aqua-12,rgba(79,209,255,0.12))] border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex gap-[4px] items-center justify-center pl-[6px] pr-[8px] py-[4px] relative rounded-[36px] shrink-0" data-node-id="3087:47118" data-name="Logo chip">
                    <div className="relative shrink-0 size-[14px]" data-node-id="3087:47119" data-name="Linear / Design, Tools / Layers">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearDesignToolsLayers} />
                    </div>
                    <div className="[word-break:break-word] flex flex-col font-['Geist'] font-normal justify-center leading-[0] relative shrink-0 text-[12px] text-[color:var(--accent\/aqua,#4fd1ff)] whitespace-nowrap" data-node-id="3087:47120">
                      <p className="leading-[16px]">Logo</p>
                    </div>
                  </div>
                  <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[4px] items-center pl-[6px] pr-[8px] py-[4px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:47121" data-name="12 audience groups chip">
                    <div className="relative shrink-0 size-[14px]" data-node-id="3087:47122" data-name="Linear / Users / Users Group Rounded">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearUsersUsersGroupRounded} />
                    </div>
                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:47123">
                      12 audience groups
                    </p>
                  </div>
                  <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[4px] items-center pl-[6px] pr-[8px] py-[4px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:47124" data-name="6 questions chip">
                    <div className="relative shrink-0 size-[14px]" data-node-id="3087:47125" data-name="Linear / Notes / Document Text">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearNotesDocumentText} />
                    </div>
                    <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[4px] items-center leading-[16px] relative shrink-0 text-[12px] whitespace-nowrap" data-node-id="3087:47126" data-name="6 questions ctn">
                      <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:47127">
                        6 questions
                      </p>
                      <p className="relative shrink-0 text-[color:var(--text\/muted,rgba(158,158,158,0.85))]" data-node-id="3087:47128">
                        72 answers each
                      </p>
                    </div>
                  </div>
                  <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[4px] items-center pl-[6px] pr-[8px] py-[4px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:47129" data-name="Oct 22 chip">
                    <div className="relative shrink-0 size-[14px]" data-node-id="3087:47130" data-name="Linear / Time / Calendar">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearTimeCalendar} />
                    </div>
                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:47131">
                      Oct 22
                    </p>
                  </div>
                </div>
              </div>
              {children}
            </div>
          </div>
          <div className={`${tab === 'followups' ? 'hidden' : ''} absolute bg-[var(--background\/raised,#1c1c1c)] border border-[rgba(255,255,255,0.16)] border-solid bottom-[40px] content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3),0px_8px_12px_rgba(0,0,0,0.45)] flex gap-[8px] items-center pl-[6px] pr-[8px] py-[6px] right-[20px] rounded-[12px]`} data-node-id="3087:48872" data-name="Ask about this card">
            <div className="bg-gradient-to-b border border-[#dff7ff] border-solid content-stretch flex from-[rgba(79,209,255,0.38)] items-center justify-center relative rounded-[8px] shadow-[0px_0px_16px_0px_rgba(29,159,214,0.25),0px_0px_8px_0px_rgba(34,184,230,0.43),0px_0px_3px_0px_rgba(127,224,255,0.5)] shrink-0 size-[28px] to-[rgba(29,95,214,0.14)]" data-node-id="3087:48873" data-name="Chat/Avatar">
              <BrandPlanetariumMark className="relative shrink-0 size-[14px]" />
            </div>
            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48874">
              {tab === 'report' ? 'Ask about this report' : 'Ask about this study'}
            </p>
            <div className="bg-[var(--text\/primary-8,rgba(255,255,255,0.08))] border border-[var(--text\/primary-8,rgba(255,255,255,0.08))] border-solid content-stretch flex items-start overflow-clip px-[6px] py-[2px] relative rounded-[6px] shrink-0" data-node-id="3087:48875" data-name="⌘J chip">
              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:48876">
                ⌘J
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Overview tab body (Figma 3087:46991 "Most people wouldnt ctn"), split out so the shell can swap tabs */
export function StudyOverview() {
  return (
    <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:47132" data-name="Most people wouldnt ctn">
                <TopAnswer />
                <DoThisFirst />
                <HowIdeaLanded />
                <EveryQuestion />
                <SaidAndAnswered />
                <WhoItsFor />
                <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.07)] content-stretch flex items-start relative shrink-0 w-full" data-node-id="3087:48739" data-name="In their own card">
                  <div className="content-stretch flex flex-[1_0_0] items-start min-w-px relative" data-node-id="3087:48740" data-name="In their own ctn">
                    <div className="border-0 border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px overflow-clip px-[28px] py-[32px] relative self-stretch" data-node-id="3087:48741" data-name="In their own card">
                      <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:48742" data-name="In their own ctn">
                        <div className="content-stretch flex items-center relative shrink-0 w-full" data-node-id="3087:48743" data-name="In their own ctn">
                          <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="3087:48744" data-name="In their own ctn">
                            <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48745">
                              In their own words
                            </p>
                            <div className="relative shrink-0 size-[14px]" data-node-id="3087:48746" data-name="Linear / Essentional, UI / Info Circle">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearEssentionalUiInfoCircle} />
                            </div>
                          </div>
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] max-w-[720px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:48747">
                          Most groups couldn’t tell what the mark stands for, so they couldn’t judge if it’s legit.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:48748" data-name="Women 25–34 ctn">
                        <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex gap-[12px] items-start py-[8px] relative shrink-0 w-full" data-node-id="3087:48749" data-name="Women 25–34 card">
                          <div className="content-stretch flex flex-col items-start overflow-clip pt-[4px] relative shrink-0" data-node-id="3087:48750" data-name="avatar">
                            <div className="overflow-clip relative rounded-[16px] shrink-0 size-[32px]" data-node-id="3087:48751" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:48751;1019:6502" data-name="Vector">
                                <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:48751;1019:6503" data-name="Group">
                                  <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:48751;1019:6504" data-name="Group">
                                    <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:48751;1019:6505" data-name="Group">
                                      <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:48751;1019:6506" data-name="Group">
                                        <div className="absolute inset-[40.64%_15.98%_12.62%_14.99%]" data-node-id="I3087:48751;1019:6507" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                                        </div>
                                        <div className="absolute inset-[12.88%_21.51%_54.7%_27.27%]" data-node-id="I3087:48751;1019:6510" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup1} />
                                        </div>
                                        <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:48751;1019:6513" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2} />
                                        </div>
                                        <div className="absolute inset-[33.95%_29.08%_61.75%_51.97%]" data-node-id="I3087:48751;1019:6515" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup3} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="3087:48752" data-name="text">
                            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="3087:48753" data-name="meta">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48754">
                                Women 25–34
                              </p>
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(158,113,255,0.18)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(158,113,255,0.08)]" data-node-id="3087:48755" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:48755;2913:59195" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/purple,#9e71ff)] whitespace-nowrap" data-node-id="I3087:48755;776:5805">
                                    Not sure
                                  </p>
                                </div>
                              </div>
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[4px] items-baseline leading-[16px] overflow-clip relative shrink-0 text-[12px] whitespace-nowrap" data-node-id="3087:48756" data-name="question">
                                <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48757">
                                  top answer on
                                </p>
                                <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:48758">
                                  Trust
                                </p>
                              </div>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] max-w-[720px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:48759">
                              “It’s just a random letter floating on red, so honestly it’s like nothing to go off of to know if it’s legit.”
                            </p>
                          </div>
                        </div>
                        <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex gap-[12px] items-start py-[8px] relative shrink-0 w-full" data-node-id="3087:48760" data-name="Men 45–54 card">
                          <div className="content-stretch flex flex-col items-start overflow-clip pt-[4px] relative shrink-0" data-node-id="3087:48761" data-name="avatar">
                            <div className="overflow-clip relative rounded-[16px] shrink-0 size-[32px]" data-node-id="3087:48762" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:48762;1019:6624" data-name="Vector">
                                <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:48762;1019:6625" data-name="Group">
                                  <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:48762;1019:6626" data-name="Group">
                                    <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:48762;1019:6627" data-name="Group">
                                      <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:48762;1019:6628" data-name="Group">
                                        <div className="absolute inset-[39.65%_16.03%_12%_15.99%]" data-node-id="I3087:48762;1019:6629" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup4} />
                                        </div>
                                        <div className="absolute inset-[15.49%_29.04%_54.89%_32.97%]" data-node-id="I3087:48762;1019:6632" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup5} />
                                        </div>
                                        <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:48762;1019:6635" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="3087:48763" data-name="text">
                            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="3087:48764" data-name="meta">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48765">
                                Men 45–54
                              </p>
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(158,113,255,0.18)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(158,113,255,0.08)]" data-node-id="3087:48766" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:48766;2913:59195" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/purple,#9e71ff)] whitespace-nowrap" data-node-id="I3087:48766;776:5805">
                                    Not sure
                                  </p>
                                </div>
                              </div>
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[4px] items-baseline leading-[16px] overflow-clip relative shrink-0 text-[12px] whitespace-nowrap" data-node-id="3087:48767" data-name="question">
                                <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48768">
                                  top answer on
                                </p>
                                <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:48769">
                                  Trust
                                </p>
                              </div>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] max-w-[720px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:48770">
                              “Nah, it’s just some fancy logo, what’s it supposed to mean?”
                            </p>
                          </div>
                        </div>
                        <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex gap-[12px] items-start py-[8px] relative shrink-0 w-full" data-node-id="3087:48771" data-name="Women 18–24 card">
                          <div className="content-stretch flex flex-col items-start overflow-clip pt-[4px] relative shrink-0" data-node-id="3087:48772" data-name="avatar">
                            <div className="overflow-clip relative rounded-[16px] shrink-0 size-[32px]" data-node-id="3087:48773" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace1} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:48773;1019:6672" data-name="Vector">
                                <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:48773;1019:6673" data-name="Group">
                                  <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:48773;1019:6674" data-name="Group">
                                    <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:48773;1019:6675" data-name="Group">
                                      <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:48773;1019:6676" data-name="Group">
                                        <div className="absolute inset-[37.31%_7.59%_12.84%_15.63%]" data-node-id="I3087:48773;1019:6677" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup6} />
                                        </div>
                                        <div className="absolute inset-[5.42%_28.12%_55.17%_23.94%]" data-node-id="I3087:48773;1019:6680" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup7} />
                                        </div>
                                        <div className="absolute inset-[27.83%_33.46%_60.23%_56.56%]" data-node-id="I3087:48773;1019:6683" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup8} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="3087:48774" data-name="text">
                            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="3087:48775" data-name="meta">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48776">
                                Women 18–24
                              </p>
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(158,113,255,0.18)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(158,113,255,0.08)]" data-node-id="3087:48777" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:48777;2913:59195" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/purple,#9e71ff)] whitespace-nowrap" data-node-id="I3087:48777;776:5805">
                                    Not sure
                                  </p>
                                </div>
                              </div>
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[4px] items-baseline leading-[16px] overflow-clip relative shrink-0 text-[12px] whitespace-nowrap" data-node-id="3087:48778" data-name="question">
                                <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48779">
                                  top answer on
                                </p>
                                <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:48780">
                                  Trust
                                </p>
                              </div>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] max-w-[720px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:48781">
                              “It’s literally just a random tilted shape on red.”
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.07)] content-stretch flex items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:48782" data-name="Backlash and virality">
                  <div className="shadow-[inset_-1px_0px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex flex-col gap-[24px] items-start overflow-clip px-[28px] py-[32px] relative self-stretch shrink-0 flex-[521_1_0] min-w-0" data-node-id="3087:48783" data-name="Backlash risk card">
                    <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:48784" data-name="Backlash risk ctn">
                      <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0 w-full" data-node-id="3087:48785" data-name="Backlash risk ctn">
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48786">
                          Backlash risk
                        </p>
                        <div className="relative shrink-0 size-[14px]" data-node-id="3087:48787" data-name="Linear / Essentional, UI / Info Circle">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearEssentionalUiInfoCircle} />
                        </div>
                      </div>
                      <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] max-w-[560px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:48788">
                        Few people would object to it running. Nothing was flagged as serious.
                      </p>
                    </div>
                    <div className="content-stretch flex flex-col gap-[24px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:48789" data-name="Body">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:48790" data-name="Content">
                        <div className="content-stretch flex gap-[40px] items-start overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="3087:48791" data-name="Stats">
                          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-[204px]" data-node-id="3087:48792" data-name="Stat">
                            <p className="font-['Geist'] font-medium leading-[40px] relative shrink-0 text-[36px] text-[color:var(--text\/primary,white)] tracking-[-0.72px]" data-node-id="3087:48793">
                              0%
                            </p>
                            <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48794">
                              peak upset in any group
                            </p>
                          </div>
                          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0" data-node-id="3087:48795" data-name="Stat">
                            <p className="font-['Geist'] font-medium leading-[40px] relative shrink-0 text-[36px] text-[color:var(--text\/primary,white)] tracking-[-0.72px]" data-node-id="3087:48796">
                              0 of 12
                            </p>
                            <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48797">
                              groups called it serious
                            </p>
                          </div>
                        </div>
                        <p className="font-['Geist'] font-normal leading-[22px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:48798">
                          Low risk. Based on likely objections and how strongly groups felt them.
                        </p>
                      </div>
                      <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center overflow-clip pl-[10px] pr-[8px] py-[5px] relative rounded-[8px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48799" data-name="Report/Button">
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="I3087:48799;1793:23">
                          See how risk was assessed
                        </p>
                        <div className="relative shrink-0 size-[12px]" data-node-id="I3087:48799;1793:24" data-name="Trailing">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTrailing1} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[24px] items-start overflow-clip px-[28px] py-[32px] relative self-stretch shrink-0 flex-[521_1_0] min-w-0" data-node-id="3087:48800" data-name="Virality ctn">
                    <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="3087:48801" data-name="Virality ctn">
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" data-node-id="3087:48802" data-name="Virality ctn">
                        <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:48803" data-name="Virality ctn">
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48804">
                            Virality
                          </p>
                          <div className="relative shrink-0 size-[14px]" data-node-id="3087:48805" data-name="Linear / Essentional, UI / Info Circle">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearEssentionalUiInfoCircle} />
                          </div>
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] max-w-[560px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:48806">
                          Unlikely to travel far beyond the people who already follow along.
                        </p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[24px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:48807" data-name="Body">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:48808" data-name="Content">
                        <div className="content-stretch flex gap-[40px] items-start overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="3087:48809" data-name="Stats">
                          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-[204px]" data-node-id="3087:48810" data-name="Stat">
                            <p className="font-['Geist'] font-medium leading-[40px] relative shrink-0 text-[36px] text-[color:var(--text\/primary,white)] tracking-[-0.72px]" data-node-id="3087:48811">
                              0.2×
                            </p>
                            <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48812">
                              against an ordinary post in their feed
                            </p>
                          </div>
                          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0" data-node-id="3087:48813" data-name="Stat">
                            <p className="font-['Geist'] font-medium leading-[40px] relative shrink-0 text-[36px] text-[color:var(--text\/primary,white)] tracking-[-0.72px]" data-node-id="3087:48814">
                              1%
                            </p>
                            <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48815">
                              would share it
                            </p>
                          </div>
                        </div>
                        <p className="font-['Geist'] font-normal leading-[22px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:48816">
                          Quiet and safe. Few would mind, and it is unlikely to travel far on its own.
                        </p>
                      </div>
                      <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center overflow-clip pl-[10px] pr-[8px] py-[5px] relative rounded-[8px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48817" data-name="Report/Button">
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="I3087:48817;1793:23">
                          See the six signals behind it
                        </p>
                        <div className="relative shrink-0 size-[12px]" data-node-id="I3087:48817;1793:24" data-name="Trailing">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTrailing1} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-b border-solid border-t content-stretch flex flex-col gap-[20px] items-start px-[28px] py-[32px] relative shrink-0 w-full" data-node-id="3087:48818" data-name="Next steps card">
                  <div className="content-stretch flex items-start justify-between relative shrink-0 w-full" data-node-id="3087:48819" data-name="Next steps ctn">
                    <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" data-node-id="3087:48820" data-name="Next steps ctn">
                      <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="3087:48821" data-name="Next steps ctn">
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48822">
                          Next steps
                        </p>
                        <div className="relative shrink-0 size-[14px]" data-node-id="3087:48823" data-name="Linear / Essentional, UI / Info Circle">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearEssentionalUiInfoCircle} />
                        </div>
                      </div>
                      <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] max-w-[560px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[355px]" data-node-id="3087:48824">
                        Ask the groups why before you change the logo, then test the new version on the same 12 groups.
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#131314] content-stretch flex gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:48825" data-name="Ask the 12 card">
                    <div className="bg-[var(--surface\/2,rgba(255,255,255,0.04))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] flex-col h-[144px] items-start justify-between min-w-px p-[16px] relative rounded-[16px]" data-node-id="3087:48826" data-name="Ask the 12 card">
                      <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] items-start relative shrink-0 w-full" data-node-id="3087:48827" data-name="Ask the 12 ctn">
                        <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:48828">
                          Ask the 12 groups a follow-up
                        </p>
                        <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:48829">
                          Each group answers on its own
                        </p>
                      </div>
                      <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="3087:48830" data-name="2400 credits ctn">
                        <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48831" data-name="Settings/Pill">
                          <div className="relative shrink-0 size-[12px]" data-node-id="I3087:48831;2913:59180" data-name="Icon">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                          </div>
                          <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:48831;2913:59179" data-name="Label wrap">
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="I3087:48831;776:5797">
                              2,400
                            </p>
                          </div>
                        </div>
                        <div className="bg-[var(--surface\/3,rgba(255,255,255,0.06))] border border-[#dff7ff] border-solid content-stretch flex items-center justify-center relative rounded-[999px] shadow-[0px_0px_16px_0px_rgba(29,159,214,0.25),0px_0px_8px_0px_rgba(34,184,230,0.43),0px_0px_3px_0px_rgba(127,224,255,0.5)] shrink-0 size-[26px]" data-node-id="3087:48832" data-name="Icon slot">
                          <div className="relative shrink-0 size-[12px]" data-node-id="3087:48833" data-name="Linear / Messages, Conversation / Chat Round Dots">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearMessagesConversationChatRoundDots} />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-[var(--surface\/2,rgba(255,255,255,0.04))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] flex-col h-[144px] items-start justify-between min-w-px p-[16px] relative rounded-[16px]" data-node-id="3087:48834" data-name="Start a group card">
                      <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] items-start relative shrink-0 w-full" data-node-id="3087:48835" data-name="Start a group ctn">
                        <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:48836">
                          Start a group discussion
                        </p>
                        <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:48837">
                          Up to 6 groups talk it over
                        </p>
                      </div>
                      <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="3087:48838" data-name="3000 credits ctn">
                        <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48839" data-name="Settings/Pill">
                          <div className="relative shrink-0 size-[12px]" data-node-id="I3087:48839;2913:59180" data-name="Icon">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                          </div>
                          <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:48839;2913:59179" data-name="Label wrap">
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="I3087:48839;776:5797">
                              3,000
                            </p>
                          </div>
                        </div>
                        <div className="bg-[var(--surface\/3,rgba(255,255,255,0.06))] border border-[#dff7ff] border-solid content-stretch flex items-center justify-center relative rounded-[999px] shadow-[0px_0px_16px_0px_rgba(29,159,214,0.25),0px_0px_8px_0px_rgba(34,184,230,0.43),0px_0px_3px_0px_rgba(127,224,255,0.5)] shrink-0 size-[26px]" data-node-id="3087:48840" data-name="Icon slot">
                          <div className="relative shrink-0 size-[12px]" data-node-id="3087:48841" data-name="Linear / Users / Users Group Rounded">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearUsersUsersGroupRounded1} />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-[var(--surface\/2,rgba(255,255,255,0.04))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] flex-col h-[144px] items-start justify-between min-w-px p-[16px] relative rounded-[16px]" data-node-id="3087:48842" data-name="Run with changes card">
                      <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] items-start relative shrink-0 w-full" data-node-id="3087:48843" data-name="Run with changes ctn">
                        <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:48844">
                          Run with changes
                        </p>
                        <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:48845">
                          Test a new mark on the same 12 groups
                        </p>
                      </div>
                      <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="3087:48846" data-name="~ 2800 credits ctn">
                        <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48847" data-name="Settings/Pill">
                          <div className="relative shrink-0 size-[12px]" data-node-id="I3087:48847;2913:59180" data-name="Icon">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                          </div>
                          <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:48847;2913:59179" data-name="Label wrap">
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="I3087:48847;776:5797">
                              ~ 2,800
                            </p>
                          </div>
                        </div>
                        <div className="bg-[var(--surface\/3,rgba(255,255,255,0.06))] border border-[#dff7ff] border-solid content-stretch flex items-center justify-center relative rounded-[999px] shadow-[0px_0px_16px_0px_rgba(29,159,214,0.25),0px_0px_8px_0px_rgba(34,184,230,0.43),0px_0px_3px_0px_rgba(127,224,255,0.5)] shrink-0 size-[26px]" data-node-id="3087:48848" data-name="Icon slot">
                          <div className="relative shrink-0 size-[12px]" data-node-id="3087:48849" data-name="Linear / Arrows / Restart">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearArrowsRestart1} />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-[var(--surface\/2,rgba(255,255,255,0.04))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] flex-col h-[144px] items-start justify-between min-w-px p-[16px] relative rounded-[16px]" data-node-id="3087:48850" data-name="Compare with another card">
                      <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] items-start relative shrink-0 w-full" data-node-id="3087:48851" data-name="Compare with another ctn">
                        <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:48852">
                          Compare with another study
                        </p>
                        <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:48853">
                          Line this up against Malt logo
                        </p>
                      </div>
                      <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="3087:48854" data-name="No new run ctn">
                        <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="3087:48855" data-name="No new run ctn">
                          <div className="relative shrink-0 size-[16px]" data-node-id="3087:48856" data-name="Bold / Astronomy / Star Circle">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBoldAstronomyStarCircle} />
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:48857">
                            No new run
                          </p>
                        </div>
                        <div className="bg-[var(--surface\/3,rgba(255,255,255,0.06))] border border-[#dff7ff] border-solid content-stretch flex items-center justify-center relative rounded-[999px] shadow-[0px_0px_16px_0px_rgba(29,159,214,0.25),0px_0px_8px_0px_rgba(34,184,230,0.43),0px_0px_3px_0px_rgba(127,224,255,0.5)] shrink-0 size-[26px]" data-node-id="3087:48858" data-name="Icon slot">
                          <div className="relative shrink-0 size-[12px]" data-node-id="3087:48859" data-name="Linear / Arrows Action / Minimize Square Minimalistic">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearArrowsActionMinimizeSquareMinimalistic} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col items-start overflow-clip pt-[8px] relative shrink-0 w-full" data-node-id="3087:48860" data-name="Did this match ctn">
                    <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex gap-[16px] items-center overflow-clip py-[6px] relative shrink-0 w-full" data-node-id="3087:48861" data-name="Did this match chip">
                      <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:48862">
                        Did this match what really happened?
                      </p>
                      <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="3087:48863" data-name="Answer buttons">
                        <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center overflow-clip px-[10px] py-[5px] relative rounded-[8px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48864" data-name="Report/Button">
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="I3087:48864;1793:9">
                            Yes
                          </p>
                        </div>
                        <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center overflow-clip px-[10px] py-[5px] relative rounded-[8px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48865" data-name="Report/Button">
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="I3087:48865;1793:9">
                            Partly
                          </p>
                        </div>
                        <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center overflow-clip px-[10px] py-[5px] relative rounded-[8px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:48866" data-name="Report/Button">
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="I3087:48866;1793:9">
                            No
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.06)] content-stretch flex items-start overflow-clip pb-[24px] pt-[20px] px-[28px] relative shrink-0 w-full" data-node-id="3087:48867" data-name="Simulated answers from card">
                  <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-start min-w-px relative" data-node-id="3087:48868" data-name="Simulated answers from ctn">
                    <div className="content-stretch flex h-[16px] items-center justify-center relative shrink-0 w-[12px]" data-node-id="3087:48869" data-name="Icon slot">
                      <div className="relative shrink-0 size-[12px]" data-node-id="3087:48870" data-name="Linear / Essentional, UI / Info Circle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearEssentionalUiInfoCircle1} />
                      </div>
                    </div>
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:48871">
                      Simulated answers from 12 audience groups built from 7.8M real accounts, about 6 answers per group on each question. All 6 questions passed collection checks. Read group numbers as a lean, not a measurement.
                    </p>
                  </div>
                </div>
              </div>
  );
}
