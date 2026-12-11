// "What you can test" (CanTest.jsx): the five glimpses of the real product, one per tab, and the piece lifted out of
// each. Built as HTML from the Figma states (1031:696, 1033:2159), crops and fades included: the windows fade at the
// foot (and at the top corners for the dark ones), the site window dissolves to the right, and one piece of each sits
// above the window, the way memory's "landing creatives are real product screens" asks.
//
// Coordinates are the "show" box's: frame px less (540, 520), so the same markup sits in the 1440 frame on a wide
// screen and scales as one piece on a phone.
const T = (f) => `/home/test/${f}`
const Img = ({ src, className, style, alt = '' }) => <img className={className} src={T(src)} alt={alt} style={style} draggable="false" decoding="async" />

// ---------------------------------------------------------------- Website testing (1044:744 + lifted card)
function WebWindow() {
  const marks = [[176, 83], [194, 147], [252, 208], [408, 208]]
  return (
    <div className="ct-win ct-win-web" style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <div className="ct-bar">
          <Img className="ct-traffic" src="traffic.svg" />
          <div className="ct-url">
            <Img src="lock.svg" className="ct-i12" />
            <span>studiomaydit.com</span>
            <Img src="reload.svg" className="ct-reload" />
          </div>
        </div>
        <div className="ct-screen">
          <div className="ct-vp">
            <div className="ct-snav">
              <span className="ct-slinks"><span>Portfolio</span><span>Services</span></span>
              <Img src="web-logo.png" className="ct-slogo" />
              <span className="ct-sbtn">Book intro call</span>
            </div>
            <div className="ct-shero">
              <p className="ct-srate">5.0 rated on Clutch by tech companies</p>
              <p className="ct-shead">Design that makes tech companies easy to understand</p>
              <p className="ct-sbody">We make your website and product clear, so you win more customers and investor interest.</p>
              <div className="ct-sbtns"><span className="ct-sbtn is-big">Book intro call</span><span className="ct-slink">View work</span></div>
            </div>
            <div className="ct-sdark"><p>Taste is the moat.</p></div>
            <Img src="web-trace.svg" className="ct-strace" />
            {marks.map(([x, y], i) => <span key={i} className="ct-mark" style={{ left: x, top: y }}>{i + 1}</span>)}
            <span className="ct-cursor">
              <Img src="pointer.webp" className="ct-pointer" />
              <Img src="face-dev.png" className="ct-cface" />
            </span>
          </div>
        </div>
        <span className="ct-foot" style={{ top: 279, height: 192 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function WebLift() {
  return (
    <div className="ct-lift" style={{ left: 492, top: 360 }}>
      <div className="ct-card ct-card-web">
        <div className="ct-crow">
          <Img src="avatar-dev.png" className="ct-av20" />
          <span className="ct-ctext">Looked for a price on Work</span>
          <span className="ct-dim">0:41</span>
        </div>
        <p className="ct-quote">“Looked for a price and found only Book intro call.”</p>
        <p className="ct-dim">Hovered Book intro call twice</p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Ad testing (1044:797): three feeds
// One phone at Figma's small size (208 x 426.72); Priya's is the same phone at 1.232x.
function Phone({ photo, photoStyle, head, headStyle, brand, profile, veil, sign = '#095461', shade, children }) {
  return (
    <div className="ct-ph">
      <span className="ct-ph-btn" style={{ top: 90.6, height: 16.56 }} />
      <span className="ct-ph-btn" style={{ top: 125.68, height: 30.2 }} />
      <span className="ct-ph-btn" style={{ top: 162.7, height: 30.2 }} />
      <span className="ct-ph-btn is-r" style={{ top: 141.26, height: 50.66 }} />
      <span className="ct-ph-frame" />
      <span className="ct-ph-band" />
      <span className="ct-ph-glass" />
      <div className="ct-ph-screen">
        <span className="ct-ph-time">9:41</span>
        <Img src="ig-signal.svg" className="ct-ph-abs" style={{ left: 142.73, top: 10.23 }} />
        <Img src="ig-wifi.svg" className="ct-ph-abs" style={{ left: 153.93, top: 10.23 }} />
        <Img src="ig-battery.svg" className="ct-ph-abs" style={{ left: 165.13, top: 9.74 }} />
        <span className="ct-ph-ig">Instagram</span>
        <Img src="ig-heart.svg" className="ct-ph-abs" style={{ left: 153.93, top: 30.69 }} />
        <Img src="ig-messages.svg" className="ct-ph-abs" style={{ left: 172.44, top: 30.69 }} />
        <Img src={brand} className="ct-ph-abs ct-ph-brand" style={{ left: 5.85, top: 54.44 }} />
        <span className="ct-ph-name">lido.</span>
        <span className="ct-ph-spon">Sponsored</span>
        <Img src="ig-more.svg" className="ct-ph-abs" style={{ left: 175.85, top: 57.36 }} />
        <div className="ct-ph-ad">
          <Img src={photo} className="ct-ph-photo" style={photoStyle} />
          {shade && <span className="ct-ph-shade" />}
          <p className="ct-ph-head" style={headStyle}>{head}</p>
        </div>
        <div className="ct-ph-sign" style={{ background: sign }}>
          <span>Sign up</span>
          <Img src="ig-chevron.svg" className="ct-ph-abs" style={{ left: 177.8, top: 6.82 }} />
        </div>
        {['ig-heart.svg', 'ig-comment.svg', 'ig-share.svg'].map((f, i) => <Img key={f} src={f} className="ct-ph-abs" style={{ left: [6.82, 26.3, 45.79][i], top: 341.47 }} />)}
        <Img src="ig-save.svg" className="ct-ph-abs" style={{ left: 172.93, top: 341.47 }} />
        <span className="ct-ph-likes">2,481 likes</span>
        <span className="ct-ph-cap"><b>lido.</b> Your first swim is on us… <i>more</i></span>
        <div className="ct-ph-tabs">
          {['ig-home.svg', 'ig-search.svg', 'ig-new.svg', 'ig-reels.svg'].map((f, i) => <Img key={f} src={f} className="ct-ph-abs" style={{ left: [12.15, 49.17, 88.14, 126.63][i], top: 4.85 }} />)}
          <Img src={profile} className="ct-ph-abs ct-ph-prof" style={{ left: 164.62, top: 4.85 }} />
        </div>
        {veil && <span className="ct-ph-veil" style={{ background: veil }} />}
      </div>
      <span className="ct-ph-home" />
      <span className="ct-ph-island" />
      <span className="ct-ph-cam" />
      <span className="ct-ph-sheen" />
      {children}
    </div>
  )
}
function AdWindow({ lightRef }) {
  return (
    <div className="ct-win ct-win-ad" style={{ left: 44, top: 0 }}>
      <div className="ct-ad">
        <div className="ct-pose" style={{ left: 412, top: -113, width: 400, height: 618, transform: 'rotate(11deg) translateZ(-140px) rotateX(4deg) rotateY(-18deg)' }}>
          <div className="ct-ph-at is-dim">
            <Phone photo="ad-omar.jpg" photoStyle={{ left: '-11.24%', width: '187.41%', height: '100%', objectFit: 'fill' }} head={'Cold water. Clear head.'}
              headStyle={{ left: 32, color: '#082638' }} brand="ad-brand.png" profile="ad-profile.png" veil="rgba(5,8,13,0.32)" />
          </div>
        </div>
        <div className="ct-jordan" style={{ left: 48, top: 46.64 }}>
          <Phone photo="ad-jordan.jpg" head="The sea, minus the waves." headStyle={{ left: 12, color: '#082638' }} brand="ad-brand.png" profile="ad-profile.png" veil="rgba(5,8,13,0.22)">
            {/* the trace light lands on this phone's edge (Figma "light: edge", inside the phone) */}
            <span ref={lightRef} className="ct-adlight">
              <span className="ct-adlight-in">
                <Img src="ad-edge-atmosphere.webp" className="ct-glowimg" style={{ left: -10.54, top: -12, width: 170, height: 135.75 }} />
                <Img src="ad-edge-glow.webp" className="ct-glowimg" style={{ left: -3.04, top: -4.5, width: 157.5, height: 123.25 }} />
                <Img src="ad-edge-core.svg" className="ct-glowimg" style={{ left: 0.71, top: -0.75, width: 150.75, height: 116.5 }} />
                <span className="ct-down is-glow" style={{ left: 0, top: 115.75, width: 3, height: 128 }} />
                <span className="ct-down is-core" style={{ left: 0.46, top: 115.75, width: 2, height: 128 }} />
              </span>
            </span>
          </Phone>
        </div>
        <div className="ct-pose" style={{ left: 173.88, top: -90.42, width: 448.256, height: 716.832, transform: 'rotate(4deg) translateZ(30px) rotateX(6deg) rotateY(-10deg)' }}>
          <div className="ct-ph-at is-big">
            <Phone photo="ad-priya.jpg" head={'Swim before the city wakes.'} headStyle={{ left: 12, color: '#fff' }} brand="ad-brand-b.png" profile="ad-profile-b.png" sign="#0b334a" shade />
          </div>
        </div>
        <span className="ct-adfoot" />
      </div>
    </div>
  )
}
function AdLift() {
  return (
    <>
      <div className="ct-lift" style={{ left: 11.1, top: 303.94 }}>
        <div className="ct-pill-card" style={{ transform: 'rotate(-4deg)' }}>
          <Img src="avatar-jordan.png" className="ct-av20" />
          <span className="ct-pname">Jordan</span>
          <span className="ct-tag">Flicked past</span>
        </div>
      </div>
      <div className="ct-lift" style={{ left: 476.58, top: 392.43 }}>
        <div className="ct-card ct-card-priya" style={{ transform: 'rotate(3deg)' }}>
          <Img src="avatar-priya.png" className="ct-av28" />
          <span className="ct-who"><b>Priya</b><span className="ct-dim">Version B at post 6</span></span>
          <span className="ct-tag is-green">Tapped Sign up</span>
        </div>
      </div>
    </>
  )
}

// ---------------------------------------------------------------- Concept testing (1044:849)
const SKY_BRIGHT = [[456, 148], [100, 160], [264, 4], [328, 116], [404, 152]]
const SKY_MID = [[296, 164], [596, 20], [316, 120], [444, 168], [548, 12], [144, 112], [368, 4], [36, 108], [284, 144]]
const SKY_DIM = [[612, 140], [628, 20], [596, 12], [524, 52], [300, 52], [16, 40], [588, 112], [512, 4], [20, 152], [336, 16], [388, 4], [660, 176], [364, 204], [144, 12], [612, 148], [4, 264], [124, 8], [648, 240], [196, 8], [252, 16], [608, 12], [644, 4], [568, 128], [468, 48], [568, 12], [252, 112], [400, 52], [412, 204]]
function ConceptWindow() {
  return (
    <div className="ct-win ct-win-dark ct-win-concept" style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <div className="ct-sky2">
          <Img src="aurora.webp" className="ct-aurora" />
          <Img src="pixels.svg" className="ct-pixels" />
          <div className="ct-sky2-stars">
            {SKY_DIM.map(([x, y], i) => <span key={`d${i}`} className="ct-s2 is-dim" style={{ left: x, top: y }} />)}
            {SKY_MID.map(([x, y], i) => <span key={`m${i}`} className="ct-s2 is-mid" style={{ left: x, top: y }} />)}
            {SKY_BRIGHT.map(([x, y], i) => <span key={`b${i}`} className="ct-s2 is-bright" style={{ left: x, top: y }} />)}
          </div>
          <span className="ct-sky2-fade" />
        </div>
        <Img src="floor.webp" className="ct-floor" />
        <span className="ct-corner is-l" /><span className="ct-corner is-r" />
        <div className="ct-status">
          <p className="ct-big">Only 1 in 4 would try it for sure</p>
          <div className="ct-meta">
            <span className="ct-meta-n"><b>216 of 288</b><span className="ct-dim">answers in</span></span>
            <span className="ct-tag is-blue">About 2 min left</span>
          </div>
        </div>
        <div className="ct-idea">
          <p className="ct-idea-t">Dumpling Club</p>
          <div className="ct-claims">
            <p className="ct-claim">Soup dumplings from local chefs.</p>
            <p className="ct-claim is-on">A box of 24 arrives every two weeks.</p>
            <p className="ct-claim">Steams from frozen in 8 minutes.</p>
          </div>
        </div>
        <span className="ct-foot" style={{ top: 279, height: 192 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function ConceptLift() {
  const notes = [
    { face: 'face-mukbang.png', who: 'Mukbang fans', tag: 'Definitely', tone: 'is-teal', text: '24 dumplings is one sitting for me, so every two weeks is honestly not enough.' },
    { face: 'face-restaurant.png', who: 'Restaurant fans', tag: 'Not for them', tone: 'is-orange', text: '$28 for 24 dumplings is like two takeout orders anyway, but I don’t need another subscription eating my money every two weeks.' },
  ]
  return (
    <div className="ct-lift" style={{ left: 480, top: 228 }}>
      <div className="ct-card ct-card-concept">
        <p className="ct-chead"><b>On “every two weeks”</b><span className="ct-dim">2 groups answered</span></p>
        <div className="ct-notes">
          {notes.map((n) => (
            <div key={n.who} className="ct-note">
              <Img src={n.face} className="ct-av32" />
              <div className="ct-note-b">
                <p className="ct-note-h"><span>{n.who}</span><span className={`ct-tag ${n.tone}`}>{n.tag}</span></p>
                <p className="ct-note-t">{n.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Messaging (1044:901)
function Sender({ name = 'Planetarium', when, you }) {
  return (
    <p className={`ct-sender${you ? ' is-you' : ''}`}>
      {!you && <Img src="mark.svg" className="ct-mk" />}
      <b>{name}</b><span className="ct-faint">{when}</span>
    </p>
  )
}
function MessagingWindow() {
  return (
    <div className="ct-win ct-win-dark ct-win-msg" style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <span className="ct-corner is-l" /><span className="ct-corner is-r" />
        <div className="ct-chat">
          <div className="ct-msg">
            <Sender when="Oct 22" />
            <p className="ct-state"><Img src="check.svg" className="ct-i14" /><b>2 groups answered</b><span className="ct-dim">V3 needs to show how, V2 needs a word other than “salary”</span></p>
            <div className="ct-answers">
              <div className="ct-ans">
                <Img src="face-men-2534.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Men 25 to 34</b><span className="ct-dim">V3 wins here</span></p><p className="ct-ans-q">“$200 sounds real. I’d try it if it showed me how.”</p></div>
              </div>
              <div className="ct-ans">
                <Img src="face-women-1824.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Women 18 to 24</b><span className="ct-dim">V2 wins here</span></p><p className="ct-ans-q">“I do wonder where it went. But I don’t get a salary, I get shifts.”</p></div>
              </div>
            </div>
            <span className="ct-read">Read them in full<Img src="arrow-out.svg" className="ct-i12" /></span>
          </div>
          <div className="ct-msg is-you">
            <Sender name="You" when="Now" you />
            <p className="ct-bubble">What would make “Save $200” believable?</p>
          </div>
          <div className="ct-msg">
            <Sender when="Now" />
            <p className="ct-state"><Img src="in-progress.svg" className="ct-i14" /><b className="ct-dim">Asking 2 groups</b><span className="ct-faint">0 of 2 answered</span></p>
            <div className="ct-answers">
              <div className="ct-ans">
                <Img src="face-men-2534.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Men 25 to 34</b><span className="ct-dim">writing an answer</span></p><span className="ct-skel" style={{ width: 472 }} /><span className="ct-skel" style={{ width: 296 }} /></div>
              </div>
              <div className="ct-ans">
                <Img src="face-women-2534.png" className="ct-av24" />
                <div><p className="ct-ans-h"><b>Women 25 to 34</b><span className="ct-dim">waiting</span></p><span className="ct-skel is-faint" style={{ width: 472 }} /><span className="ct-skel is-faint" style={{ width: 296 }} /></div>
              </div>
            </div>
          </div>
        </div>
        <span className="ct-foot" style={{ top: 335, height: 136 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function MessagingLift() {
  const col = (title, rows) => (
    <div className="ct-pick-col">
      <p className="ct-dim">{title}</p>
      <div className="ct-pick-rows">
        {rows.map(([face, label, on]) => (
          <p key={label} className={`ct-pick${on ? ' is-on' : ''}`}>
            {on ? <Img src="checkbox-on.svg" className="ct-box" /> : <span className="ct-box is-off" />}
            <Img src={face} className="ct-av20" />
            <span>{label}</span>
          </p>
        ))}
      </div>
    </div>
  )
  return (
    <div className="ct-lift" style={{ left: 550, top: 406 }}>
      <div className="ct-card ct-card-pick" role="group" aria-label="Groups asked">
        {col('Men', [['pick-men-1824.png', '18 to 24', false], ['pick-men-2534.png', '25 to 34', true]])}
        {col('Women', [['pick-women-1824.png', '18 to 24', false], ['pick-women-2534.png', '25 to 34', true]])}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Pricing (1044:953)
function PricingWindow() {
  return (
    <div className="ct-win ct-win-dark ct-win-price" style={{ left: 100, top: 0 }}>
      <div className="ct-glass">
        <span className="ct-corner is-l" /><span className="ct-corner is-r" />
        <div className="ct-sum">
          <p className="ct-asked"><Img src="chat-round.svg" className="ct-i14" /><b>Asked</b><span>Would you pay $150 a month for a coworking membership?</span><span className="ct-dim">and 7 more</span></p>
          <p className="ct-big ct-big-price">Price decides it, and $150 is too much for 4 in&nbsp;5.</p>
          <div className="ct-legend">
            <div><p className="ct-leg-h"><span className="ct-sw is-no" /><b>No</b></p><p className="ct-leg-v"><span>79%</span><span className="ct-dim">77 to 83</span></p></div>
            <div><p className="ct-leg-h"><span className="ct-sw is-yes" /><b>Yes</b></p><p className="ct-leg-v"><span>21%</span><span className="ct-dim">18 to 23</span></p></div>
          </div>
          <div className="ct-willing">
            <div><p className="ct-will-h"><span className="ct-tag is-green">Most willing</span><span>31%</span><span className="ct-dim">would pay</span></p><p className="ct-will-t">Women into entrepreneur motivation and self-employment</p></div>
            <div><p className="ct-will-h"><span className="ct-tag is-orange">Least willing</span><span>7%</span><span className="ct-dim">would pay</span></p><p className="ct-will-t">Women into work-from-home job leads</p></div>
          </div>
        </div>
        <div className="ct-donut" role="img" aria-label="21% would pay $150, 79% would not">
          <Img src="donut-track.webp" className="ct-glowimg" style={{ left: -12, top: -8, width: 264, height: 264 }} />
          <Img src="arc-no.webp" className="ct-glowimg" style={{ left: -18, top: -17.93, width: 276, height: 275.937 }} />
          <Img src="arc-yes.webp" className="ct-glowimg" style={{ left: 104.95, top: -17.95, width: 148.371, height: 129.413 }} />
          <p className="ct-donut-c"><b>21%</b><span className="ct-dim">would pay $150</span></p>
        </div>
        <span className="ct-foot" style={{ top: 343, height: 128 }} />
      </div>
      <span className="ct-rfade" />
    </div>
  )
}
function PricingLift() {
  return (
    <div className="ct-lift" style={{ left: 436, top: 362 }}>
      <div className="ct-first">
        <span className="ct-first-art" aria-hidden="true">
          <Img src="blue-wash.svg" className="ct-glowimg" style={{ left: 84, top: -110, width: 448, height: 256 }} />
          <Img src="hotspot.svg" className="ct-glowimg" style={{ left: 218, top: -46, width: 192, height: 128 }} />
          <span className="ct-first-sheen" />
          <Img src="mark-glass.webp" className="ct-glowimg ct-first-mark" />
        </span>
        <span className="ct-tag is-first"><Img src="lightbulb.svg" className="ct-i12" />Do this first</span>
        <div className="ct-first-t">
          <p>Add “use your remote work stipend” to&nbsp;the&nbsp;pitch.</p>
          <p className="ct-dim">58% say it’s only worth it if an employer pays, and 79% won’t pay $150 themselves. A stipend line answers&nbsp;both.</p>
        </div>
      </div>
    </div>
  )
}

export const SHOWS = [
  { win: WebWindow, lift: WebLift },
  { win: AdWindow, lift: AdLift },
  { win: ConceptWindow, lift: ConceptLift },
  { win: MessagingWindow, lift: MessagingLift },
  { win: PricingWindow, lift: PricingLift },
]
