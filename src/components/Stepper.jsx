import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/* Horizon-arc stepper from Figma "Stepper states" board 3146:2
   (state / Who 3146:6, state / Ask 3146:30, state / Size 3146:55).
   The planet, horizon glow and step pixels of each state cross-fade;
   nodes, labels and the check animate in code. A comet runs along the
   arc from the old step to the new one. */

/* Geometry from the 339px Figma stepper. The arc art spans 380px from x=-20.
   On a wider panel the arc stretches (its SVGs use preserveAspectRatio="none"),
   so nodes, labels, pixels and the comet are placed as fractions of that span
   and stay sitting on the curve. */
const ART_LEFT = -20
const ART_W = 380
const STEPS = [
  { key: 'who', label: 'Who', cx: 54, y: 16, labelY: 50 }, // centre on the art: 34 + 20
  { key: 'ask', label: 'Ask', cx: 190, y: 0, labelY: 34 },
  { key: 'size', label: 'Size', cx: 326, y: 16, labelY: 50 },
]
// Step pixels (board 3146:2, Nov 22 sparse version: 3199:6026 / 6029 / 6032): a light accent of ~10–20
// 2px squares beside the current node, no trail. Boxes in art coordinates (stepper x + 20); drawn at their
// natural size and kept at the same offset from their node when the arc stretches, so squares never smear.
const PIXELS = [
  { left: 24, top: 22, width: 82, height: 26 },
  { left: 136, top: 18, width: 114, height: 14 },
  { left: 264, top: 22, width: 90, height: 26 },
]

// How far along the arc each state's lit horizon (glow + step pixels) reaches, as a share of the art width.
// Read from s1/s2/s3-glow.webp and the step pixel widths.
const LIT = [0.44, 0.78, 1]
const FEATHER = 40 // soft leading edge of the light as it travels, px
const MOVE_MS = 640
const MOVE_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)' // same in-out curve the comet rides
const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const NODE_GRADIENT = 'linear-gradient(185.23deg, rgb(1, 8, 24) 4.4%, rgb(1, 96, 222) 54.3%, rgb(79, 209, 255) 109.5%)'

function Node({ step, x, index, current }) {
  const state = index < current ? 'done' : index === current ? 'current' : 'upcoming'
  const lit = state !== 'upcoming'
  return (
    <div
      className={`pl-node absolute size-[28px] rounded-[14px] flex items-center justify-center ${state === 'current' ? 'pl-node-current' : ''}`}
      style={{ left: x, top: step.y }}
      key={`${step.key}-${state}`}
    >
      {/* upcoming: dashed empty ring */}
      <div
        className="pl-node-fill absolute inset-0 rounded-[14px] bg-[#17171a] border-[0.5px] border-dashed border-[rgba(255,255,255,0.32)]"
        style={{ opacity: lit ? 0 : 1 }}
      />
      {/* current + done: Who-node gradient with lit edges */}
      <div
        className="pl-node-fill absolute inset-0 rounded-[14px] shadow-[0px_2px_2px_rgba(0,0,0,0.4)]"
        style={{ opacity: lit ? 1 : 0, backgroundImage: NODE_GRADIENT }}
      >
        <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_-2px_8px_0px_rgba(34,211,197,0.8),inset_0px_1px_4px_0px_rgba(255,255,255,0.5)]" />
      </div>
      {state === 'current' && <span className="pl-halo" />}
      {state === 'done' ? (
        <img alt="" src="/figma/done-check.svg" className="pl-check-draw relative w-[9.6px] h-[7.2px] max-w-none" />
      ) : (
        <span className="relative text-[12px] leading-[16px] font-medium tabular text-white">
          {index + 1}
        </span>
      )}
    </div>
  )
}

export default function Stepper({ current = 0, onStepClick }) {
  const prev = useRef(current)
  const [comet, setComet] = useState(null)
  const box = useRef(null)
  const [w, setW] = useState(339)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setW(Math.round(el.clientWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const artW = w + 41 // 380 at the Figma width of 339
  const k = artW / ART_W
  const cx = STEPS.map((s) => Math.round(ART_LEFT + s.cx * k)) // node centres, whole pixels

  const layers = useRef([])
  const running = useRef([])
  useEffect(() => {
    const from = prev.current
    if (from === current) return
    prev.current = current
    setComet({ from: from / 2, to: current / 2, id: Date.now() })
    const t = setTimeout(() => setComet(null), MOVE_MS + 60)

    // The lit horizon travels with the comet: the state with more light is shown through a window whose
    // soft right edge slides from one step's reach to the other's. The window slides one way and the
    // art inside it the other way, so the art stays put. Transform + opacity only, played by the compositor.
    running.current.forEach((a) => a.cancel())
    running.current = []
    const out = layers.current[from], inn = layers.current[current]
    if (!out || !inn || reduce()) return () => clearTimeout(t)
    const fwd = current > from
    const top = fwd ? inn : out // the brighter state sits above (later in the DOM)
    const win = top.firstChild, art = win.firstChild
    const W = top.clientWidth
    const edge = (e) => (e - 1) * W
    const e0 = LIT[from], e1 = LIT[current]
    const timing = { duration: MOVE_MS, easing: MOVE_EASE }
    const go = (el, frames, opts = timing) => running.current.push(el.animate(frames, opts))
    go(win, [{ transform: `translate3d(${edge(e0)}px,0,0)` }, { transform: `translate3d(${edge(e1)}px,0,0)` }])
    go(art, [{ transform: `translate3d(${-edge(e0)}px,0,0)` }, { transform: `translate3d(${-edge(e1)}px,0,0)` }])
    if (fwd) {
      // the new light grows in over the old one, which lets go once it's covered
      go(win, [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1 }], { duration: MOVE_MS, easing: 'linear' })
      go(out, [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: MOVE_MS, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' })
    } else {
      // the light draws back to the earlier step, which brightens underneath, then the rest lets go
      go(inn, [{ opacity: 0 }, { opacity: 1 }], { duration: MOVE_MS * 0.7, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' })
      go(out, [{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: MOVE_MS, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' })
    }
    return () => clearTimeout(t)
  }, [current])

  return (
    <div ref={box} className="relative w-full h-[68px] shrink-0 select-none" data-name="Stepper ctn">
      {[1, 2, 3].map((n, i) => (
        <div key={n} ref={(el) => (layers.current[i] = el)} className="absolute top-0 bottom-0" style={{ opacity: current === i ? 1 : 0, left: ART_LEFT, width: artW }}>
          {/* window: solid up to the art's right end, then a soft edge; slides during a step change */}
          <div
            className="absolute overflow-hidden"
            style={{ top: -12, bottom: -12, left: -FEATHER, width: artW + FEATHER * 2, maskImage: `linear-gradient(to right, #000 0, #000 calc(100% - ${FEATHER}px), transparent 100%)` }}
          >
            <div className="absolute" style={{ top: 12, left: FEATHER, width: artW, height: 68 }}>
              <img alt="" src={`/figma/s${n}-planet.svg`} className="absolute left-0 top-[14px] w-full h-[53.993px] max-w-none" />
              <div className="absolute left-0 top-[14px] w-full h-[29.993px]">
                <div className="absolute" style={{ inset: '-16.67% -1.13% -16.51% -1.13%' }}>
                  <img alt="" src={`/figma/s${n}-glow.webp`} className="block max-w-none size-full" />
                </div>
              </div>
              <div className="absolute left-0 top-[14px] w-full h-[29.993px]">
                <div className="absolute" style={{ inset: '-1.67% 0 -1.59% 0' }}>
                  <img alt="" src={`/figma/s${n}-horizon.svg`} className="block max-w-none size-full" />
                </div>
              </div>
              <img
                alt=""
                src={`/figma/s${n}-pixels.svg`}
                className={`absolute max-w-none ${current === i ? 'pl-twinkle' : ''}`}
                style={{ left: Math.round(STEPS[i].cx * k + PIXELS[i].left - STEPS[i].cx), top: PIXELS[i].top, width: PIXELS[i].width, height: PIXELS[i].height }}
              />
            </div>
          </div>
        </div>
      ))}

      {comet && (
        <span
          key={comet.id}
          className="pl-comet"
          ref={(el) => {
            if (!el || el._played) return
            el._played = true
            // the arc sampled into transform keyframes (compositor-played, no offset-path on the main thread):
            // quadratic Bezier P0 -> P1 -> P2 through the node centres, eased in-out along t
            const P = [[cx[0], 30], [cx[1], -2], [cx[2], 30]]
            const at = (t) => [0, 1].map((d) => (1 - t) * (1 - t) * P[0][d] + 2 * (1 - t) * t * P[1][d] + t * t * P[2][d])
            const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
            const N = 32
            const frames = []
            for (let i = 0; i <= N; i++) {
              const k = i / N
              const [x, y] = at(comet.from + (comet.to - comet.from) * ease(k))
              frames.push({ transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`, opacity: k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1, offset: k })
            }
            el.animate(frames, { duration: MOVE_MS, easing: 'linear', fill: 'forwards' })
          }}
        />
      )}

      {STEPS.map((s, i) => (
        <Node key={s.key} step={s} x={cx[i] - 14} index={i} current={current} />
      ))}

      {STEPS.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'upcoming'
        const clickable = onStepClick && i < current
        return (
          <button
            type="button"
            key={s.key}
            disabled={!clickable}
            onClick={() => clickable && onStepClick(i)}
            className={`absolute -translate-x-1/2 text-[14px] leading-[18px] text-center whitespace-nowrap transition-colors duration-200 ease-[var(--ease-ui)] ${
              state === 'current' ? 'font-medium text-white' : state === 'done' ? 'text-[rgba(255,255,255,0.85)] hover:text-white cursor-pointer' : 'text-white cursor-default'
            }`}
            style={{ left: cx[i], top: s.labelY }}
          >
            {s.label}
          </button>
        )
      })}
    </div>
  )
}
