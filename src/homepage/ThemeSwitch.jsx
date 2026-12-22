import { Moon, Sun } from './Icons.jsx'

/* Light or dark, one tap (Shift + L does the same). It shows the mode it switches to, sits in the nav and at the foot of
   every page, and the pick is remembered for the next page (theme.js). */
export default function ThemeSwitch({ theme, onTheme }) {
  const to = theme === 'dark' ? 'light' : 'dark'
  return <button type="button" className="hp-theme" onClick={() => onTheme()} aria-label={`Switch to ${to} mode`} title={`Switch to ${to} mode`}>{to === 'light' ? <Sun /> : <Moon />}</button>
}
