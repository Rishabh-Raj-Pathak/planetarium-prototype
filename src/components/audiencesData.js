// The six live audiences and their example asks, shared by both layouts of the audiences section.

export const AUDIENCES = [
  {
    id: 'home', about: 'post recipes and react to dishes', name: 'Home cooking and recipes', count: '40,857', tint: 'cyan',
    describe: 'People who cook dinner at home',
    keys: ['cook', 'cooking', 'dinner', 'recipe', 'recipes', 'food', 'home', 'meal', 'meals', 'kitchen', 'eat'],
    question: 'Would you pay $4 a month for a recipe app?', split: [58, 24, 18], takeaway: 'Most would pay for it',
    yes: [['Men 18–24', 'I’d pay $4 if there are no ads.'], ['Women 35–44', 'Yes, if it does the shopping list.'], ['Parents', 'Anything that ends the 6pm panic.']],
    unsure: [['Women 25–34', 'Only if it plans my whole week.'], ['Students', 'Maybe after a free month.']],
    no: [['Men 45–54', 'I just search for recipes, free.'], ['Retired', 'My cookbooks still work fine.']],
  },
  {
    id: 'family', about: 'talk school runs and family plans', name: 'Family life and mom content', count: '40,996', tint: 'blue',
    describe: 'Parents juggling school runs',
    keys: ['parent', 'parents', 'mom', 'moms', 'mum', 'dad', 'family', 'kids', 'children', 'school', 'baby'],
    question: 'Would a shared family calendar help your week?', split: [64, 22, 14], takeaway: 'Most want it',
    yes: [['Moms 30–39', 'Yes, my fridge calendar is chaos.'], ['Dads 35–44', 'If both of us get the reminders.'], ['New parents', 'Please, I forget everything now.']],
    unsure: [['Moms 25–34', 'Only if it syncs with school.'], ['Grandparents', 'Depends who adds the events.']],
    no: [['Dads 45–54', 'We already use the group chat.'], ['Single parents', 'One more app to check, no.']],
  },
  {
    id: 'gym', about: 'argue about splits and supplements', name: 'Gym culture and fitness debates', count: '24,548', tint: 'indigo',
    describe: 'People who train four times a week',
    keys: ['gym', 'fitness', 'train', 'training', 'workout', 'lift', 'run', 'running', 'sport', 'health', 'week'],
    question: 'Would you swap your trainer for an AI coach?', split: [31, 27, 42], takeaway: 'Most would keep their trainer',
    yes: [['Men 18–24', 'If it fixes my form, sure.'], ['Women 25–34', 'Cheaper than $80 a session.']],
    unsure: [['Runners', 'For plans yes, not for form.'], ['Men 35–44', 'Maybe as a second opinion.']],
    no: [['Women 35–44', 'My trainer keeps me honest.'], ['Lifters', 'A screen can’t spot my squat.'], ['Coaches', 'People quit apps, not people.']],
  },
  {
    id: 'side', about: 'build an income on the side', name: 'Side hustles and remote income', count: '11,041', tint: 'violet',
    describe: 'Freelancers with a side business',
    keys: ['side', 'hustle', 'freelance', 'freelancers', 'remote', 'income', 'business', 'money', 'work', 'creator', 'founders'],
    question: 'Would you pay 2% to get invoices paid on time?', split: [47, 33, 20], takeaway: 'Half would pay for it',
    yes: [['Designers', 'Chasing clients costs me more.'], ['Men 25–34', '2% beats a month of waiting.']],
    unsure: [['Writers', 'Only on the big invoices.'], ['Women 25–34', 'What happens if they never pay?']],
    no: [['Developers', 'My contracts already fix this.'], ['Women 35–44', '2% is my whole margin.']],
  },
  {
    id: 'global', about: 'follow markets and world news', name: 'Global news, finance and investing', count: '9,907', tint: 'blue',
    describe: 'People who read the markets daily',
    keys: ['news', 'finance', 'investing', 'invest', 'investors', 'stocks', 'markets', 'market', 'money', 'crypto', 'daily'],
    question: 'Would you trust an AI summary of earnings calls?', split: [39, 35, 26], takeaway: 'Split, leaning yes',
    yes: [['Men 35–44', 'If it links every quote.'], ['Students', 'I can’t sit through 60 minutes.']],
    unsure: [['Women 45–54', 'Depends who wrote the model.'], ['Traders', 'Fine for a first read only.']],
    no: [['Men 55–64', 'The tone matters, not the text.'], ['Analysts', 'I need the numbers, not a vibe.']],
  },
  {
    id: 'skin', about: 'ask about routines and breakouts', name: 'Skincare and dermatology questions', count: '24,107', tint: 'violet',
    describe: 'People who ask about acne online',
    keys: ['skin', 'skincare', 'acne', 'derm', 'dermatology', 'beauty', 'face', 'routine', 'serum', 'glow'],
    question: 'Would you send a photo to get a routine picked?', split: [54, 18, 28], takeaway: 'Most would try it',
    yes: [['Women 18–24', 'Yes, I’m tired of guessing.'], ['Men 25–34', 'If it tells me what to skip.']],
    unsure: [['Women 35–44', 'Who sees the photo after?']],
    no: [['Women 25–34', 'My face is not training data.'], ['Teens', 'Only my derm gets that photo.']],
  },
]
// the live product's faces (public/home/people), three in each row's pile
export const PILE = { home: [2, 9, 14], family: [1, 6, 11], gym: [16, 4, 8], side: [5, 13, 3], global: [12, 7, 17], skin: [19, 2, 10] }
export const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
