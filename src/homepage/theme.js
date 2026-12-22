// Dark or light for the homepage. Order: ?theme=light|dark in the address, then the visitor's last pick, then their
// system setting. The pick is remembered on this device only.
const KEY = 'pl-home-theme'
const valid = (t) => (t === 'light' || t === 'dark' ? t : null)

export function firstTheme() {
  const asked = valid(new URLSearchParams(window.location.search).get('theme'))
  if (asked) { keepTheme(asked); return asked } // so the next page opens in it too
  try { const kept = valid(localStorage.getItem(KEY)); if (kept) return kept } catch { /* storage blocked: fall through */ }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function keepTheme(t) {
  try { localStorage.setItem(KEY, t) } catch { /* storage blocked: the pick lasts for this visit */ }
}

// every colour changes in one frame: transitions are held off for the swap, or the page would smear between themes
export function holdTransitions(root) {
  root.classList.add('is-swapping')
  void root.offsetHeight
  return () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-swapping')))
}
