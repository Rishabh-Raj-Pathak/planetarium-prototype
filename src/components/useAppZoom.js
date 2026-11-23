import { useLayoutEffect } from 'react'

/* Large screens. The layout is fluid from 1100 to ~2300 CSS px (the study card, setup stage and
   start screen all stretch). Past that, a 1440-wide design reads as tiny islands on a huge canvas,
   so the whole app is zoomed in steps (CSS zoom: text and vectors re-rasterise crisp, layout stays
   real, no transform blur). Steps, not a continuous scale, so 2px sky pixels land on whole device
   pixels and nothing re-lays out while a window is dragged a few px.
     < 2300 → 1   ·   2300–2879 → 1.25   ·   ≥ 2880 → 1.5
   --app-vh is the viewport height in zoomed CSS px (100vh inside a zoomed root would overflow). */
export function zoomFor(w) { return w >= 2880 ? 1.5 : w >= 2300 ? 1.25 : 1 }

export function useAppZoom() {
  useLayoutEffect(() => {
    const root = document.documentElement
    let raf = 0
    const apply = () => {
      raf = 0
      const z = window.__plNoZoom ? 1 : zoomFor(window.innerWidth) // Home scales itself
      if (root.style.zoom !== String(z)) root.style.zoom = z === 1 ? '' : String(z)
      window.__plZoom = z
      root.style.setProperty('--app-vh', `${window.innerHeight / z}px`)
    }
    apply()
    const on = () => { if (!raf) raf = requestAnimationFrame(apply) }
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
}
