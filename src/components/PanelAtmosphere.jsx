import { memo } from 'react'
import { LivePixelOverlay, PixelCanvas } from './LivePixels.jsx'
import PANEL_PIXELS from './panelPixels.json'

/* Figma 3155:53344 panel-atmosphere (glow toned down Nov 21), drawn at 380x792 and scaled
   to the panel width from the bottom-left.
   Performance (Nov 22): the soft layers (bottom wash, corner glows, hot spots, edge light, edge
   highlight) are one baked bitmap, panel-glow.webp (they were 5 SVGs with feGaussianBlur, a
   mask-composite border and a blur filter, re-rasterised on every repaint). The pixel pattern is
   drawn on a canvas at device resolution. The whole box sits on its own layer (.pl-static). */
function PanelAtmosphere({ scaled }) {
  return (
    <div aria-hidden className={`pl-static absolute left-0 bottom-0 w-[380px] h-[792px] origin-bottom-left pointer-events-none ${scaled ? 'scale-[1.105263] min-[1600px]:scale-[1.210526]' : ''}`}>
      <div className="absolute inset-0 overflow-hidden rounded-tl-[12px] rounded-bl-[12px] rounded-br-[12px]" data-name="panel-atmosphere">
        <img alt="" src="/figma/panel-glow.webp" decoding="async" className="absolute inset-0 size-full max-w-none" data-name="glow" />
        <PixelCanvas data={PANEL_PIXELS} className="left-[2px] top-[250px] w-[378px] h-[542px]" />
      </div>
    </div>
  )
}

/* Panel background used by Setup (Who/Ask/Size, panel 420/460 wide -> scaled) and Running (380, not scaled). */
function PanelGlow({ scaled = false }) {
  return (
    <>
      <PanelAtmosphere scaled={scaled} />
      {/* twinkle map only: pixel positions are unchanged, so the old raster still locates them */}
      <LivePixelOverlay src="/figma/panel-atmosphere.webp" fit="width-bottom" share={1 / 24} max={60} />
    </>
  )
}

export default memo(PanelGlow)
