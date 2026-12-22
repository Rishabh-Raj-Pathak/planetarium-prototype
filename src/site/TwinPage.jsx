import SitePage from './SitePage.jsx'
import Footer from '../homepage/sections/Footer.jsx'
import Hero from './twin/Hero.jsx'
import Built from './twin/Built.jsx'
import FourWays from './twin/FourWays.jsx'
import ShowIt from './twin/ShowIt.jsx'
import Say from './twin/Say.jsx'
import Not from './twin/Not.jsx'
import Stats from './shared/Stats.jsx'
import Faq from './shared/Faq.jsx'
import Closing from '../homepage/sections/Closing.jsx'
import { METHOD } from './links.js'

/* The behavioral twin page (Figma 47:3953 light, 47:7088 dark; notes 47:3870). */
const QA = [
  ['Are these real people?', 'The audiences are.', 'Every audience is built from at least 100 real accounts and what they do in public. The answers are simulated: Planetarium models how the audience as a whole would respond, and labels every result as an estimate with a\u00a0range.'],
  ['How is a behavioral twin different from a digital twin?', 'A digital twin is usually built from interviews or survey answers, so it copies what people\u00a0said.', 'A behavioral twin is built from what people did in public, with no researcher in the\u00a0room.'],
  ['How is this different from asking ChatGPT?', 'A chatbot asked to play your customer has no audience behind it, so it gives you the\u00a0stereotype.', 'A behavioral twin is built from the audience’s own public behavior. In sealed tests, Planetarium made 15 to 27% less error than six leading AI models asked the same question\u00a0directly.'],
  ['What are twins built from?', 'Public activity: what people follow, comment on and react\u00a0to.', 'Names, handles and links are\u00a0removed.'],
  ['Can I build a twin of my own audience?', 'Yes.', 'Planetarium can build a private audience from the people who follow or comment on your brand’s social accounts. Twins built from your customer data are on the\u00a0roadmap.'],
  ['How accurate are behavioral twins?', 'When Planetarium names a winner, it has been right 87 times in 100, on 1,500 real A/B tests it had never\u00a0seen.', 'When a result is too close to call, it says so. Every test is on the Methodology\u00a0page.'],
]

export default function TwinPage({ onSignIn }) {
  return (
    <SitePage className="is-twin" page="Behavioral Twins" title="What is a behavioral twin? Planetarium" onSignIn={onSignIn}>
      {({ theme, geo, jump, onStart, onTheme }) => {
        const p = { theme, geo, jump, onStart }
        return (
          <>
            <main>
              <Hero geo={geo} theme={theme} onMethod={METHOD} />
              <Say geo={geo} theme={theme} onStart={onStart} />
              <Built {...p} onMethod={METHOD} />
              <ShowIt geo={geo} theme={theme} />
              <FourWays />
              <Not />
              <Stats label="Checked against real outcomes" onMethod={METHOD} />
              <Faq items={QA} />
              <Closing {...p} head={84} titleWidth={576} subWidth={440} title="Meet your audience’s&nbsp;twin." sub={<>Bring a live campaign to a demo and watch your own audience react&nbsp;to&nbsp;it.</>} />
            </main>
            <Footer theme={theme} onTheme={onTheme} jump={jump} />
          </>
        )
      }}
    </SitePage>
  )
}
