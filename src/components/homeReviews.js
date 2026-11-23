/* What a hovered person says (Home landing, homeFlow.js hold).
   One person per audience group (same order as GROUPS in homeFlow.js), one review per test, written like a real
   answer from the product's People cards (Website test People 2608:12741): name + Fit, the quote, a status pill
   with the reason. A person keeps their name across tests; their take changes with the test.
   Status: y = positive (green), u = on the fence (neutral), h = held back (orange). */

export const PEOPLE = ['Maya', 'Jordan', 'Priya', 'Tom', 'Leo', 'Carmen', 'Rosa', 'Dan', 'Kai', 'Nina', 'Linda', 'Sam', 'Omar', 'Ethan']

// the positive pill says what they'd do for that test
export const YES = { Website: 'Would sign up', Ads: 'Would click', Logo: 'Trusts it', Study: 'Would upgrade', Any: 'Into it' }
export const UNSURE = 'On the fence'
export const HELD = 'Held back'

// [fit, status, quote, reason]
export const REVIEWS = {
  Website: [
    [74, 'y', 'The second one shows the price up front. Sold.', 'Price is visible'],
    [31, 'h', 'The first one looks like my bank’s app. Hard pass.', 'Feels too corporate'],
    [58, 'u', 'Nice, but who’s behind it? No team page anywhere.', 'Can’t see who runs it'],
    [66, 'y', 'The second headline told me what it does in one line.', 'Clear headline'],
    [82, 'y', 'Free first test? Signing up on my lunch break.', 'Free to start'],
    [47, 'u', 'Lovely design. I still had to scroll to get what it is.', 'Took a scroll to get it'],
    [39, 'h', 'Too many buttons. I didn’t know where to click first.', 'Too many choices'],
    [71, 'y', 'The second. Real screenshots beat stock photos.', 'Shows the product'],
    [63, 'y', 'The second felt fast. The first made me read an essay.', 'Less to read'],
    [55, 'u', 'I like the first one’s colours and the second one’s words.', 'Split between both'],
    [28, 'h', 'The text is tiny and grey. I gave up halfway.', 'Hard to read'],
    [68, 'y', 'It said it takes minutes, and minutes I have.', 'Quick to try'],
    [44, 'u', 'Show me pricing before the demo button and we’ll talk.', 'Pricing behind a call'],
    [77, 'y', 'The second, easily. The first looks like a template.', 'Looks original'],
  ],
  Ads: [
    [69, 'y', 'The before and after got me. I’d click.', 'Before and after'],
    [34, 'h', 'Looks like every other ad in my feed. Scrolled.', 'Blends into the feed'],
    [52, 'u', 'Who are these freelancers? Show me a rating.', 'No ratings shown'],
    [41, 'h', 'Hire in minutes? It never means minutes.', 'Doesn’t believe the claim'],
    [85, 'y', 'I need a logo by Friday. Clicking right now.', 'Right timing'],
    [57, 'u', 'Maybe, if I can see a price before signing up.', 'Price unclear'],
    [36, 'h', 'Not for me. I’d ask my nephew first.', 'No need for it'],
    [72, 'y', 'Clear offer, real faces. Yeah, I’d tap it.', 'Real people in it'],
    [60, 'y', 'Short and punchy. I read all of it, which is rare.', 'Short copy'],
    [46, 'u', 'Pretty ad. Not sure what I’d actually get.', 'Offer unclear'],
    [30, 'h', 'Too much going on. I couldn’t find the button.', 'Busy layout'],
    [64, 'y', 'If it saves me a weekend, I’m in.', 'Saves time'],
    [49, 'u', 'What’s the fee? Platforms always hide the fee.', 'Fees not shown'],
    [74, 'y', 'Clean. I’d click to see who’s available.', 'Clean design'],
  ],
  Logo: [
    [62, 'y', 'Looks calm, not like a casino. I’d trust it.', 'Feels calm'],
    [78, 'y', 'Kinda sick, honestly. Looks like a real app.', 'Looks modern'],
    [33, 'h', 'Every rug pull had a nice logo. I need more than this.', 'A logo isn’t proof'],
    [45, 'u', 'Fine, but it reminds me of a news channel.', 'Looks familiar'],
    [66, 'y', 'Simple mark. Easy to spot on my home screen.', 'Easy to recognise'],
    [38, 'h', 'Too playful for something holding my savings.', 'Too playful'],
    [50, 'u', 'I’d need my son to tell me it’s safe.', 'Wants a second opinion'],
    [57, 'u', 'The logo’s fine. The name sounds made up.', 'Name feels off'],
    [70, 'y', 'Strong shape. Feels like a brand that’ll last.', 'Feels solid'],
    [54, 'u', 'Pretty colours. Is this crypto or skincare?', 'Unclear category'],
    [24, 'h', 'I don’t trust crypto, logo or no logo.', 'Distrusts crypto'],
    [42, 'h', 'Looks like a game my kids would download.', 'Looks like a game'],
    [61, 'y', 'Reminds me of a real bank. Good sign.', 'Looks established'],
    [73, 'y', 'Clean and sharp. I’d at least try it.', 'Clean mark'],
  ],
  Study: [
    [58, 'u', 'At $19, instantly. At $29, I’d think about it.', 'Price a bit high'],
    [26, 'h', '$29 a month is a lot of takeout.', 'Too expensive'],
    [65, 'y', 'If it pays for itself in a week, $29 is nothing.', 'Pays for itself'],
    [37, 'h', 'The free plan already covers what I need.', 'Free plan is enough'],
    [71, 'y', 'It’d save me hours a week. Upgrading today.', 'Saves hours'],
    [52, 'u', 'I’d try one month and see if I use it.', 'Wants a trial month'],
    [31, 'h', 'I’d forget I’m paying for it. No.', 'Wouldn’t use it enough'],
    [63, 'y', 'Fair, if my team can share one account.', 'Team sharing'],
    [48, 'u', 'Show me what Pro adds first. The list is vague.', 'Unclear what Pro adds'],
    [44, 'u', 'Maybe, with a yearly discount.', 'Wants yearly pricing'],
    [29, 'h', 'I don’t do monthly subscriptions anymore.', 'Avoids subscriptions'],
    [40, 'h', 'Between school fees and groceries? Not this month.', 'Tight budget'],
    [69, 'y', '$29 against one bad decision? Easy yes.', 'Clear value'],
    [76, 'y', 'Already hit the free limit twice. Take my money.', 'Hit the free limit'],
  ],
  // Copy, Concept, Backlash risk, Spread (wide screens)
  Any: [
    [64, 'y', 'Clear in a few seconds. That’s all I ask.', 'Got it fast'],
    [35, 'h', 'Felt like it was trying too hard.', 'Trying too hard'],
    [53, 'u', 'Interesting. I’d want a source before I share it.', 'Wants proof'],
    [60, 'y', 'I’d actually read this to the end.', 'Holds attention'],
    [79, 'y', 'This would make me stop scrolling.', 'Stops the scroll'],
    [49, 'u', 'Nice, but I’m not sure who it’s for.', 'Audience unclear'],
    [41, 'h', 'Too much jargon for me.', 'Too much jargon'],
    [67, 'y', 'Says one thing and says it well.', 'One clear idea'],
    [58, 'u', 'Good energy. The ending fell flat.', 'Weak ending'],
    [55, 'u', 'Pretty, but what am I meant to do next?', 'No next step'],
    [27, 'h', 'I’d skip it. Too much for my eyes.', 'Too busy'],
    [62, 'y', 'I’d send this to my group chat.', 'Worth sharing'],
    [46, 'u', 'Bold claim. Show me the numbers.', 'Claim needs numbers'],
    [72, 'y', 'Feels honest. That’s rare.', 'Feels honest'],
  ],
}

export function reviewFor(gi, type) {
  const set = REVIEWS[type] ? type : 'Any'
  const [fit, status, quote, reason] = REVIEWS[set][gi % 14]
  const pill = status === 'y' ? YES[set] : status === 'h' ? HELD : UNSURE
  return { name: PEOPLE[gi % 14], fit, status, quote, reason, pill }
}
