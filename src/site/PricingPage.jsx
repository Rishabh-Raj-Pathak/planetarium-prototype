import SitePage from './SitePage.jsx'
import Footer from '../homepage/sections/Footer.jsx'
import Closing from '../homepage/sections/Closing.jsx'
import Plans from './pricing/Plans.jsx'
import Credit from './pricing/Credit.jsx'
import Stats from './shared/Stats.jsx'
import Faq from './shared/Faq.jsx'
import { METHOD } from './links.js'

/* The pricing page (Figma 6:21377 light, 6:21893 dark). Calmer than the twin page: the plans light up once, the credit
   sends its light once, and the rest is there to be read. The first answer is Figma's; the others are the live page's. */
const QA = [
  ['What does a credit buy?', 'Credits pay for every test.', 'A 10-question study on 5 audiences costs 5,000 credits. A website test costs 250 credits per visitor, with a 20\u2011visitor\u00a0minimum.'],
  ['Do unused credits roll over?', 'Plan credits roll over for one\u00a0month.', 'Credits granted in March last to the end of\u00a0April.'],
  ['Can I top up?', 'Yes, if you have a\u00a0plan.', 'Top-ups are $1.20 per 100 credits, in blocks of 5,000 for $60. They last as long as your subscription is active and end with it. If you top up every month, the next plan up costs\u00a0less.'],
  ['What happens when I run out?', 'Tests stop until you top up or move up a\u00a0plan.', 'There is no overage on these plans, so there is never a surprise\u00a0bill.'],
  ['Can I add seats?', 'Seats come with the plan: 1\u00a0seat on Starter, 3\u00a0seats on Pro, 5\u00a0seats on\u00a0Growth.', 'We do not sell extra seats. A team that needs more moves up a\u00a0plan.'],
  ['How do I cancel?', 'Any time, in Settings, in a few\u00a0clicks.', 'It takes effect at the end of the period you have paid for, and your past results stay\u00a0readable.'],
  ['Is my data safe?', 'Audiences come only from public activity, and no person is ever\u00a0named.', 'What you upload and ask is private to your account, and is not used to train Planetarium for anyone else. Enterprise adds SSO, SCIM, an audit log and a\u00a0DPA.'],
]

export default function PricingPage({ onSignIn }) {
  return (
    <SitePage className="is-pricing" page="Pricing" title="Pricing. Planetarium" onSignIn={onSignIn}>
      {({ theme, geo, jump, onStart, onTheme }) => (
        <>
          <main>
            <Plans theme={theme} />
            <Credit theme={theme} geo={geo} />
            <Stats onMethod={METHOD} />
            <Faq items={QA} />
            <Closing theme={theme} geo={geo} jump={jump} onStart={onStart} head={84} up={-10} titleWidth={576} subWidth={600} title="See it on your own&nbsp;audience." sub={<>See Planetarium on your own audience in a live demo, or&nbsp;run&nbsp;your&nbsp;first&nbsp;study&nbsp;free.</>} />
          </main>
          <Footer theme={theme} onTheme={onTheme} jump={jump} />
        </>
      )}
    </SitePage>
  )
}
