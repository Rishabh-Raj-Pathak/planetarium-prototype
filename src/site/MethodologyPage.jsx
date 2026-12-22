import SitePage from './SitePage.jsx'
import Footer from '../homepage/sections/Footer.jsx'
import Closing from '../homepage/sections/Closing.jsx'
import Faq from './shared/Faq.jsx'
import Hero from './methodology/Hero.jsx'
import Rules from './methodology/Rules.jsx'
import Real from './methodology/Real.jsx'
import Steps from './methodology/Steps.jsx'
import Tests from './methodology/Tests.jsx'

/* The methodology page (Figma 2137:212 light, 2132:2093 dark; notes beside them). Copy is the client's, word for word. */
const QA = [
  ['Are these real people?', 'The audiences are.', 'Every audience is built from at least 100 real accounts and what they do in public. The answers are simulated: Planetarium models how the audience as a whole would respond, and labels every result as an estimate with a\u00a0range.'],
  ['Is this more accurate than a survey?', 'It measures a different\u00a0thing.', 'A survey records what people say. Planetarium is built to show what they do. The two work together: run Planetarium first, then field a survey on the questions that are too close to\u00a0call.'],
  ['Why not just ask a better AI model?', 'In sealed tests, Planetarium made less error than all six leading models asked\u00a0directly.', 'The difference is the audience behind the answer, not the\u00a0model.'],
  ['What happens when a result is too close to\u00a0call?', 'Planetarium says\u00a0so.', 'It names a winner only when the signal is clear, which is why the 87% is quoted for the winners it\u00a0names.'],
  ['Can we check a result ourselves?', 'Every study is tied to a sealed data release, and forecasts of public events are locked before the\u00a0outcome.'], // CONFIRM with the client before launch
]

export default function MethodologyPage({ onSignIn }) {
  return (
    <SitePage className="is-method" page="Behavioral Twins" title="How Planetarium works and how it is tested" onSignIn={onSignIn}>
      {({ theme, geo, jump, onStart, onTheme }) => {
        const p = { theme, geo, jump, onStart }
        return (
          <>
            <main>
              <Hero {...p} />
              <Rules {...p} />
              <Real {...p} />
              <Steps {...p} />
              <Tests {...p} />
              {/* “Audiences, never individuals” goes here once its design is final (Figma 2137:415 light, 2313:1819 dark) */}
              <Faq items={QA} />
              <Closing {...p} head={28} up={56} height={1056} titleWidth={576} subWidth={440} title="Check our work. Then&nbsp;check&nbsp;yours." sub={<>Bring a campaign you already have results for, and see how the twins would have called&nbsp;it.</>} />
            </main>
            <Footer theme={theme} onTheme={onTheme} jump={jump} />
          </>
        )
      }}
    </SitePage>
  )
}
