import { Mark, Moon, Sun } from '../Icons.jsx'
import { SITE } from '../util.js'

/* Footer (Figma 2338:9094 light, 2338:17218 dark). Teams and use cases open their stop on the dial above; the rest go to
   the live site. A label with no page of its own yet points to the closest live one. The theme switch at the end of
   the copyright line isn't in the frame. HERE are the pages this project has. */
const HERE = [] // none yet: Pricing opens the live page
const COLS = [
  ['Behavioral Twins', [['What is a behavioral twin?', '#twins'], ['Methodology', '/accuracy']]],
  ['Platform', [['Overview', '/platform'], ['Integrations, API & MCP', '/docs/api'], ['MCP', '/docs'], ['Docs, API & MCP', '/docs'], ['Pricing', '/pricing']]],
  ['By team', [['Marketing', 1], ['Consumer and market insights', 0], ['UX and player research', 0], ['Product teams', 2], ['Agencies', 3]]],
  ['By use case', ['Concept & Prototype Testing', 'Audience Discovery & Segmentation', 'Pricing & Packaging Tests', 'Creative Pre-Flight', 'Message Testing', 'Backlash Check'].map((l) => [l, 6])],
  ['By industry', ['Gaming & Entertainment', 'Financial Services', 'Consumer Brands & DTC', 'Sports & Betting', 'Food, Beverage & Alcohol', 'Beauty & Apparel'].map((l) => [l, '/platform'])],
  ['Resources', [['Resources hub', '/resources'], ['Compare', '/compare'], ['Blog', '/resources#notes'], ['Guides & Templates', '/resources'], ['Book a demo', '/demo']]],
]

export default function Footer({ theme, onTheme, jump }) {
  const go = (to) => (e) => {
    e.preventDefault()
    const teams = document.getElementById('teams')
    if (typeof to !== 'number') jump(to)
    else if (teams) teams.dispatchEvent(new CustomEvent('hp-pick', { detail: to }))
    else jump(`#teams-${to}`) // from another page: the homepage opens on that stop
  }
  return (
    <footer id="footer" className="hp-sec hp-footer">
      <div className="hp-frame">
        <div className="ft-brand"><span><Mark /> Planetarium</span><p>Simulated audiences built from real people’s public activity, not invented personas. Made by Social Intelligence&nbsp;Labs.</p></div>
        <nav className="ft-cols" aria-label="Footer">
          {COLS.map(([title, links]) => (
            <div key={title}><h2>{title}</h2><ul>{links.map(([label, to]) => <li key={label}>{typeof to === 'number' || to[0] === '#' ? <a href={typeof to === 'number' ? '#teams' : to} onClick={go(to)}>{label}</a> : <a href={HERE.includes(to) ? to : SITE + to}>{label}</a>}</li>)}</ul></div>
          ))}
        </nav>
        <div className="ft-end"><p>© 2026 Planetarium. All rights reserved.</p><button type="button" onClick={() => onTheme()} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun /> : <Moon />}</button></div>
      </div>
    </footer>
  )
}
