import { memo } from 'react'
import { LivePixelOverlay } from './LivePixels.jsx'

// the browser window sits 24px in from every edge: pixels under it are hidden, so they don't twinkle or sweep
const underWindow = (x, y, w, h) => x >= 24 && x < w - 24 && y >= 24 && y < h - 24

/* Right-side stage from Figma 3135:53168 (Who reacts, UI revamp):
   stage-atmosphere 3138:7144 + stage pixel pattern 3137:6505 + stars 3135:53169,
   browser window 3135:53258 with an empty preview body. */

function Stage({ urlLabel = <span>Logo mark</span>, children }) {
  return (
    <div className="relative flex-1 h-full overflow-hidden rounded-tr-[12px] rounded-br-[12px] bg-[#131313] [container-type:size]" data-name="Stage">
      {/* Figma 3155:54613 stage-atmosphere (glow toned down Nov 21), vector export */}
      {/* static backdrop on its own layer: nothing that changes in the window or panel re-rasters it */}
      <div aria-hidden className="pl-static absolute inset-0 pointer-events-none">
        {/* Nov 22 (Rishabh): the stage glow behind the window was too strong; dimmed to half in the prototype only */}
        <img alt="" src="/figma/stage-atmosphere.webp" decoding="async" className="absolute inset-0 size-full max-w-none opacity-50" />
        {/* Figma 3155:54622 stage pixel pattern, layer opacity 80% → 56% with the dimmed glow */}
        <img alt="" src="/figma/stage-pixels.png" decoding="async" className="absolute inset-0 size-full max-w-none object-cover object-top opacity-[0.56]" />
      </div>
      <LivePixelOverlay src="/figma/stage-pixels.png" fit="cover-top" exclude={underWindow} share={1 / 12} max={48} />
      <div className="absolute inset-[24px] flex flex-col pb-[6px] px-[6px] rounded-[16px] border border-[rgba(255,255,255,0.3)] shadow-[0px_2px_4px_rgba(0,0,0,0.24),0px_24px_32px_rgba(0,0,0,0.48)]" data-name="Window">
        {/* Figma 3135:53258: glass fill + 20px background blur. The blur is baked once (stage-glass.webp =
            the stage backdrop blurred 20px) instead of a live backdrop-filter: a live 20px blur over the whole
            window re-ran on every frame anything on screen moved, the biggest single GPU cost. */}
        <div aria-hidden className="absolute inset-0 rounded-[16px] overflow-hidden pointer-events-none">
          <img alt="" src="/figma/stage-glass.webp" decoding="async" className="absolute max-w-none left-[-25px] top-[-25px] w-[100cqw] h-[100cqh]" />
          {/* the baked glass carries the stage glow; darken it as much as the stage was dimmed */}
          <div className="absolute inset-0 bg-[rgba(19,19,19,0.45)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(255,255,255,0.14)] to-[rgba(255,255,255,0.07)]" />
        </div>
        <div className="relative flex h-[48px] items-center justify-between px-[10px] shrink-0" data-name="window-bar">
          <div className="flex h-[28px] items-center w-[180px]">
            <img alt="" src="/figma/traffic.svg" className="h-[12px] w-[52px] max-w-none" />
          </div>
          <div className="relative flex gap-[6px] h-[28px] items-center justify-center pl-[10px] pr-[8px] rounded-[8px] w-[320px] border border-[rgba(255,255,255,0.06)]">
            <div aria-hidden className="absolute inset-0 rounded-[8px] bg-[rgba(255,255,255,0.08)] pointer-events-none" />
            <img alt="" src="/figma/gallery.svg" className="relative size-[12px]" />
            <p className="relative text-[12px] leading-[16px] text-[rgba(255,255,255,0.85)] whitespace-nowrap">{urlLabel}</p>
            <img alt="" src="/figma/restart.svg" className="absolute left-[297px] top-[6px] size-[14px]" />
            <div aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_1px_2px_0px_rgba(0,0,0,0.16)] pointer-events-none" />
          </div>
          <div className="h-[28px] w-[180px]" />
        </div>
        <div className="relative flex-1 min-h-0 rounded-[10px] bg-[rgba(14,14,14,0.8)] border border-[rgba(0,0,0,0.08)] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.24)] overflow-hidden" data-name="preview-body (empty)">
          {children}
        </div>
        <div aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.16)] pointer-events-none" />
      </div>
    </div>
  )
}

export default memo(Stage)
