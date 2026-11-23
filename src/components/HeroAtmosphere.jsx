import { PixelSkyField } from './LivePixels.jsx'

const imgCornerGlowLeft = '/figma/start/a57e8.webp'
const imgPixelPattern = '/figma/start/4ea05.svg'

// [kind, top, left, background, glow] from Figma 3149:24
const STARS = [
  ['bright', 360, '1.152%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
  ['dim', 40, '29.559%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 48, '80.998%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 12, '69.482%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 128, '67.946%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 292, '91.363%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 144, '13.052%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 228, '91.363%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 352, '90.211%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['bright', 76, '37.62%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
  ['dim', 76, '82.917%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 64, '16.123%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 64, '42.994%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 164, '92.898%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 60, '6.91%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 144, '56.046%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 36, '42.226%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 12, '89.827%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['bright', 32, '51.44%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
  ['dim', 60, '40.691%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 108, '36.852%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 48, '61.036%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 124, '89.827%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 200, '85.605%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 148, '62.956%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 100, '92.898%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 52, '70.25%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['bright', 84, '58.349%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
  ['dim', 96, '33.397%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 300, '11.9%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 104, '8.829%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 16, '16.123%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 44, '98.656%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 360, '14.587%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 340, '87.524%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 60, '75.624%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['bright', 52, '2.303%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
  ['dim', 8, '8.445%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 136, '73.704%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 48, '87.14%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 44, '27.255%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 272, '6.142%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 8, '49.904%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 356, '11.9%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 228, '13.82%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['bright', 380, '98.273%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
  ['dim', 108, '76.008%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 100, '87.524%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 104, '24.184%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 164, '87.908%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 76, '72.937%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 108, '72.169%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 68, '20.729%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['bright', 40, '90.979%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
  ['dim', 24, '64.107%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 36, '48.369%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 32, '44.914%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 8, '74.472%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 112, '65.643%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['mid', 272, '8.445%', 'bg-[rgba(214,233,255,0.8)]', 'shadow-[0px_0px_4px_0px_rgba(94,171,255,0.6)]'],
  ['dim', 8, '94.818%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['dim', 24, '4.607%', 'bg-[rgba(94,171,255,0.5)]', ''],
  ['bright', 24, '19.962%', 'bg-[#d6e9ff]', 'shadow-[0px_0px_8px_1px_rgba(94,171,255,0.9)]'],
]
const STAR_GROUPS = [['bright', 0], ['bright', 1], ['mid', 0], ['mid', 1], ['dim', 0], ['dim', 1]]
const STAR_DUR = { bright: 4.2, mid: 5, dim: 5.8 }
// white pixel strength per level (the group breathes on top of this)
const STAR_OP = { bright: 0.95, mid: 0.6, dim: 0.32 }

/* Start sky, Figma 3149:2 hero-atmosphere, toned to the Who-reacts reference (3155:53338) on Nov 22:
   top wash 56%, corner glow 50%, pixel pattern 80%; the planet rim photo is hidden in Figma.
   Used by all three Start screens so they share one sky. */
export default function HeroAtmosphere() {
  return (
    <div className="absolute h-[440px] left-0 right-0 overflow-clip top-0 pointer-events-none" data-node-id="3149:2" data-name="hero-atmosphere">
  <div className="absolute opacity-[0.56] bg-gradient-to-b from-[rgba(1,96,222,0.24)] h-[440px] left-0 right-0 to-[rgba(1,96,222,0)] top-0 via-[45%] via-[rgba(1,96,222,0.06)]" data-node-id="3149:3" data-name="top wash" />
  <div className="absolute left-[-140px] size-[360px] top-[-180px] opacity-50" data-node-id="3149:4" data-name="corner glow left">
    <div className="absolute inset-[-13.33%]">
      <img alt="" className="block max-w-none size-full" src={imgCornerGlowLeft} />
    </div>
  </div>
  {/* pixel pattern 3149:6: redrawn at full width with a slow twinkle (LivePixels.jsx) */}
  <div className="absolute inset-0 opacity-80"><PixelSkyField src={imgPixelPattern} /></div>
  {/* star pixels 3149:24 as plain white 2px pixels (Nov 22: no blue glows). Grouped into 6 layers
      (3 brightness levels x 2 phases) that breathe as a group; bright stars also get a rare pixel sparkle. */}
  <div className="absolute h-[440px] left-0 right-0 top-0" data-node-id="3149:24" data-name="star pixels">
    {STAR_GROUPS.map(([kind, phase]) => (
      <div key={kind + phase} className={`pl-star-g pl-star-g-${kind} absolute inset-0`} style={{ animationDuration: `${STAR_DUR[kind] + phase * 1.1}s`, animationDelay: `${-phase * 2.3 - STAR_DUR[kind] / 3}s` }}>
        {STARS.filter((st, i) => st[0] === kind && i % 2 === phase).map(([, top, left]) => (
          <i key={top + left} className="pl-px" style={{ top, left, opacity: STAR_OP[kind] }} />
        ))}
      </div>
    ))}
    {[0, 1, 2].map((g) => (
      <div key={g} className="pl-sparkle-g absolute inset-0" style={{ animationDuration: `${7 + g * 1.7}s`, animationDelay: `${-g * 2.9}s` }}>
        {STARS.filter((st) => st[0] === 'bright').filter((_, i) => i % 3 === g).map(([, top, left]) => (
          <i key={top + left} className="pl-px-arms" style={{ top, left }} />
        ))}
      </div>
    ))}
  </div>
  <div className="absolute bg-gradient-to-b from-[rgba(14,14,14,0)] h-[200px] left-0 to-[#0e0e0e] top-[240px] w-[1042px]" data-node-id="3149:89" data-name="bottom fade" />
</div>
  )
}
