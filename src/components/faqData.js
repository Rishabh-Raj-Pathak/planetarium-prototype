/* The landing FAQ (Figma 1177:885, states 1179:890). Every question and answer is the live askplanetarium.com home FAQ,
   word for word. Each answer is shown as its first sentence (white, the direct answer) and the rest (grey): the live
   answer split in two, nothing added. Grouped the way buyers ask: trust, then the first test, then money. `more`
   questions sit behind "See all 11 questions". `link` is the page an answer points to (note 1179:1471). */

export const GROUPS = [
  {
    label: 'Before you trust it',
    items: [
      { id: 'real', q: 'Are the people real?',
        short: 'The people are real. The answers are simulated.',
        detail: 'Every audience is built from at least 100 public accounts and what they posted, followed and reacted to. A model of that audience answers your questions, and every report labels the answers as estimates.' },
      { id: 'chatgpt', q: 'How is this different from asking ChatGPT?',
        short: 'A chatbot gives you one answer in one voice.',
        detail: 'Planetarium simulates an audience built from at least 100 real accounts and returns a split with a range. We tested this on 772 real survey questions across seven survey waves. In every wave, Planetarium’s splits were closer to the real results than the same AI model’s were without the audiences.' },
      { id: 'accuracy', q: 'How accurate is it?',
        short: 'On 1,500 news-headline A/B tests that were not used to build or tune Planetarium, each with a clear winner, it named a winner on 44% and was right 87% of the time.',
        detail: 'It rated the rest too close to call. Images and video have not passed a check on real ad results, so the report names no winner for them.',
        link: { label: 'See every check', href: 'https://askplanetarium.com/accuracy' } },
      { id: 'private', q: 'Do you use private data?',
        short: 'No.',
        detail: 'Audiences come only from public activity: what people chose to post, comment on and engage with in public. No private messages, private accounts, purchased contact lists or anything behind someone else’s login. Every figure you see is a mix across at least 100 people, and no member’s name or handle is ever shown.' },
      { id: 'one', q: 'Can it tell me what one person will do?', more: true,
        short: 'No, by construction.',
        detail: 'Every audience is an aggregate of at least 100 real accounts. Planetarium never models a named person.' },
    ],
  },
  {
    label: 'Before your first test',
    items: [
      { id: 'website', q: 'Can I test my own website?',
        short: 'Yes.',
        detail: 'Enter a public web address, pick who should visit, and choose desktop or phone. Each simulated visitor reports where they got stuck and why, and you can watch every visit as a replay. If the part worth testing is behind a sign-in, you can sign in yourself in the test’s own browser first. Your first website test of 20 visitors is free.' },
      { id: 'own', q: 'Can I bring my own audience?', more: true,
        short: 'From your brand’s followers, yes: connect its social accounts and Planetarium builds private audiences from the people who comment on them, visible only to your account.',
        detail: 'You cannot upload a customer list. You can describe who you want in plain words, and add requirements every answer must respect.' },
      { id: 'time', q: 'How long does a study take?', more: true,
        short: 'Half of studies return in about 34 seconds, and most within a minute.',
        detail: 'Follow-up chats and group discussions keep filling in while you read.' },
      { id: 'share', q: 'How do I share a report with a client?',
        short: 'Make a read-only link to the whole report, or to a single question, and turn it off whenever you like.',
        detail: 'You can also export the report as a PDF. Website tests share as a read-only link too.' },
    ],
  },
  {
    label: 'Before you pay',
    items: [
      { id: 'cost', q: 'What does it cost?',
        short: 'Your first website test or survey is free.',
        detail: 'After that a study is priced in credits: a 10-question survey on five audiences is 5,000 credits, which works out to about $33 for that one study on the Starter plan. The Starter plan itself is $99 a month, and plan credits roll over one month.' },
      { id: 'refund', q: 'Can I cancel or get a refund?',
        short: 'Cancel any time in Settings; it takes effect at the end of the period you paid for.',
        detail: 'An annual plan is refunded within 30 days of its first purchase if you have used less than 10% of its credits, and unused top-ups within 14 days. Monthly plans are not refunded.' },
    ],
  },
]

export const COUNT = GROUPS.reduce((n, g) => n + g.items.length, 0)
