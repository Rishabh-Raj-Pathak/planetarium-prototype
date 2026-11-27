/* "They say one thing. They do another." Website file 4niVRUV3fHhFLSLKdkE3Nt, section 413:2 (dark nightform page).
   Nov 27 rework (Rishabh: "overwhelmed", the window "doesn't look like a real Mac window"): the page sits alone in a
   Safari-style window; the bubbles, chips, dotted trails and the asked chip are gone. Four spots on the page catch the
   lens; on one, that person's cursor plays inside the glass and one card beside the lens says what they said in a
   survey (struck through) and what they did in the test.
   Examples, not study data: the "did" lines only use actions the product records in a test (stopped at the price,
   went back, opened another page...). Never show tracking of real individuals here. */

const P = '/home/lens/'
export const ASSET = (f) => P + f

// the page is laid out in its own 704x444 px (413:51) and shown at ZP; the lens magnifies it 1.36x on top of that
export const ZP = 1.25
export const PAGE = { w: 704, h: 444, bar: 36 }
export const STAGE = { w: 1120, h: Math.round(444 * ZP) } // the window, centred in the 1120 column
export const WINX = (STAGE.w - PAGE.w * ZP) / 2 // 120
export const LENS = { r: 116, mag: 1.36 } // 232 glass
export const ZM = ZP * LENS.mag // the copy inside the lens

// spot = the centre of what they stopped at, in page px (where the lens settles). mk = the spot's marker on the page,
// beside the thing rather than on its text. side = where their card opens beside the lens (away from the window's
// edge). cur = their cursor inside the glass: from, to (the stop), then where it went after (kept inside the glass).
export const PEOPLE = [
  { id: 'price', side: 'r', spot: [350, 198], mk: [388, 198], face: 'chip-price.webp',
    said: 'Price doesn’t matter to me.', did: 'Stopped at $96, went back to compare.',
    cur: [[318, 246], [358, 206], [306, 168]] },
  { id: 'cart', side: 'r', spot: [424, 314], mk: [538, 314], face: 'chip-cart.webp',
    said: 'I’d definitely buy that.', did: 'Hovered Add to bag, then left.',
    cur: [[470, 356], [440, 318], [486, 352]] },
  { id: 'card', side: 'l', spot: [614, 172], mk: [668, 124], face: 'chip-card.webp',
    said: 'I’d buy it as a gift.', did: 'Opened the $28 travel size instead.',
    cur: [[578, 222], [612, 178], null] },
  { id: 'label', side: 'l', spot: [424, 380], mk: [370, 362], face: 'chip-label.webp',
    said: 'I always check the notes.', did: 'Scrolled straight past the notes.',
    cur: [[430, 340], [436, 368], [436, 420]] },
]
// a spot's centre on the stage
export const spotXY = (p) => [WINX + p.spot[0] * ZP, p.spot[1] * ZP]

export const STARS = [[40, 316, 0.2], [150, 840, 0.32], [1222, 690, 0.32], [796, 872, 0.2], [1042, 862, 0.2], [566, 880, 0.12], [520, 878, 0.2], [726, 866, 0.5], [354, 876, 0.5], [1190, 854, 0.32], [60, 516, 0.12]]

export const COPY = {
  heading: 'They say one thing. They do another.',
  subhead: 'Digital twins copy what people say. Behavioral twins are built from what real people post, watch and buy.',
  hint: 'Move the lens over the page to see what each person did.',
  proof: 'Checked against real outcomes, within 1.5 points of real results.',
  link: 'How we check them',
}
