/* Chart reveal: charts and data blocks play their entrance once, the first time they scroll into view.
   Mark an element with a `pl-rv-*` class (see index.css "Chart reveal"); this module adds `data-in`
   when it is ~12% visible. One IntersectionObserver for the whole app, and a MutationObserver picks up
   tab bodies that mount later (Data / Report / Follow-ups build in idle time).

   Stagger: style={{ '--i': n }} on the element (delay = n × 40ms, set by the class).
   Count-up: data-count="64" (+ optional data-count-dec="1", data-count-suffix="%") on a text element:
   its number runs from 0 when revealed. The text in the markup is the end state, so no-JS / reduced
   motion / hidden tabs always show the real value. */

const SEL = '[class*="pl-rv"], [data-count]'
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function countUp(el) {
  const end = parseFloat(el.dataset.count)
  if (!isFinite(end)) return
  const dec = +(el.dataset.countDec || 0)
  const suffix = el.dataset.countSuffix || ''
  const fmt = (v) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + suffix
  const final = el.textContent
  const ms = +(el.dataset.countMs || 900)
  const delay = 40 * +(getComputedStyle(el).getPropertyValue('--i') || 0)
  const t0 = performance.now() + delay
  el.textContent = fmt(0)
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, (now - t0) / ms))
    const e = 1 - Math.pow(1 - t, 3) // ease-out cubic: fast start, settles on the value
    if (t >= 1) { el.textContent = final; return }
    el.textContent = fmt(end * e)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

let io
function observe(el) {
  if (el.dataset.rv) return
  el.dataset.rv = '1'
  io.observe(el)
}

export function startReveal() {
  if (typeof window === 'undefined' || io) return
  if (!('IntersectionObserver' in window) || reduced()) {
    document.documentElement.classList.add('pl-rv-off') // everything shows its end state
    return
  }
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      const el = e.target
      // a hidden tab reports 0×0; keep watching until it is really laid out
      if (!e.boundingClientRect.width && !e.boundingClientRect.height) continue
      io.unobserve(el)
      // the study mounts early under visibility:hidden (App preloads it during the run): IO still calls that
      // "intersecting", so look again shortly instead of playing an entrance nobody sees
      if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true, opacityProperty: false })) { setTimeout(() => io.observe(el), 400); continue }
      el.setAttribute('data-in', '')
      if (el.dataset.count != null) countUp(el)
    }
  }, { threshold: 0.12 })
  const scan = (root) => {
    if (root.nodeType !== 1) return
    if (root.matches(SEL)) observe(root)
    root.querySelectorAll(SEL).forEach(observe)
  }
  scan(document.body)
  new MutationObserver((muts) => {
    // elements inside a hidden (display:none) tab simply stay observed: IO fires once the tab is shown
    for (const m of muts) m.addedNodes.forEach(scan)
  }).observe(document.body, { childList: true, subtree: true })
}
