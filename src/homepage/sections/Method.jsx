import { useEffect, useRef } from 'react'
import { AXIS, GLOBE, startProofMotion, surface } from '../../components/proofMotion.js'
import Btn from '../Btn.jsx'
import { Mark } from '../Icons.jsx'
import { SITE, countUp, cx, scrollerOf, usePauseOff, useSeen } from '../util.js'
import { BOX, FAR, NEAR, startMethodLight } from './methodLight.js'
import './method.css'

/* Method (Figma 2338:8713 light, 2338:16616 dark). Two planets on one orbit: how often it calls the winner, and how
   close one real forecast came. The light runs round the orbit once every 8 s; as each figure comes into view it counts
   up, and the third one's beam comes down to the ring. The dark planets turn under a fixed light and the orbit leans a
   little toward the pointer, the way the old page's did (components/proofMotion.js).
   Laws: Miller (three figures, each with its own object), peak-end. CRO: proof before the last ask. */

const CROWD = [[15, 192, 416, 28], [11, 232, 424, 34], [5, 278, 428, 38], [1, 328, 430, 40], [13, 380, 428, 38], [3, 430, 424, 34], [7, 476, 416, 28]]
// the answers printed on the light planet, by row (Figma 2338:8804): [row, column, words]
const LETTERS = [[19, 43, 'LE'], [20, 37, 'AY N'], [21, 37, 'Y NIGHT'], [22, 42, 'NOT'], [24, 40, 'LATER'], [25, 41, 'TOO'], [27, 39, 'D  U'], [28, 39, 'OT F'], [29, 40, 'MA'], [30, 39, 'OO'], [31, 30, 'N ME U   NO'], [32, 30, 'IT FOR A S'], [33, 38, 'N'], [34, 13, 'HAR           T F R A S'], [35, 28, 'AY NIGHT'], [36, 15, 'OR        TO GIFT'], [37, 22, 'EY  MA BE'], [38, 22, 'A SA']]
const AMAZON = ['M49.3197 18.7497C44.7044 22.1516 38.0148 23.9666 32.2552 23.9666C24.1792 23.9666 16.9088 20.9796 11.4085 16.0116C10.9763 15.621 11.3635 15.0886 11.8821 15.3928C17.818 18.8465 25.1576 20.9243 32.7392 20.9243C37.8523 20.9243 43.4771 19.8664 48.649 17.6711C49.4304 17.3392 50.0838 18.1827 49.3197 18.7497Z', 'M51.238 16.5544C50.6503 15.8008 47.3383 16.1984 45.8518 16.3747C45.3989 16.43 45.3297 16.0359 45.7377 15.7524C48.3755 13.8959 52.7039 14.4317 53.2086 15.054C53.7134 15.6798 53.0772 20.0185 50.5985 22.0894C50.2182 22.4074 49.8552 22.238 50.0246 21.8163C50.5812 20.4265 51.8292 17.3116 51.238 16.5544Z', 'M45.9559 2.64575V0.841111C45.9559 0.567995 46.1633 0.384766 46.4122 0.384766H54.4916C54.7509 0.384766 54.9584 0.571453 54.9584 0.841111V2.38646C54.9549 2.64575 54.7371 2.98455 54.3499 3.52041L50.1633 9.49786C51.719 9.45983 53.3611 9.69145 54.7717 10.4866C55.0897 10.6664 55.1762 10.9291 55.2004 11.1884V13.1141C55.2004 13.3768 54.91 13.6845 54.6057 13.5255C52.12 12.2221 48.8184 12.0804 46.07 13.5393C45.79 13.6914 45.4961 13.3872 45.4961 13.1244V11.2956C45.4961 11.0017 45.4995 10.5004 45.7934 10.0545L50.6438 3.09864H46.4226C46.1633 3.09864 45.9559 2.91541 45.9559 2.64575Z', 'M16.4835 13.9069H14.0255C13.7904 13.8896 13.6037 13.7133 13.5864 13.4886V0.87339C13.5864 0.621016 13.7973 0.420499 14.0601 0.420499H16.3522C16.5907 0.430864 16.7808 0.6141 16.7981 0.842273V2.49134H16.8431C17.4412 0.897587 18.5647 0.154297 20.079 0.154297C21.6174 0.154297 22.5785 0.897587 23.2699 2.49134C23.8646 0.897587 25.2163 0.154297 26.6649 0.154297C27.6951 0.154297 28.8222 0.579528 29.5101 1.53371C30.288 2.59506 30.129 4.13695 30.129 5.48871L30.1255 13.4506C30.1255 13.7029 29.9146 13.9069 29.6519 13.9069H27.1973C26.9518 13.8896 26.7548 13.6926 26.7548 13.4506V6.7644C26.7548 6.232 26.8032 4.90444 26.6856 4.3997C26.5024 3.55269 25.9527 3.31415 25.2405 3.31415C24.6459 3.31415 24.0236 3.71172 23.7712 4.34784C23.5189 4.98396 23.5431 6.04876 23.5431 6.7644V13.4506C23.5431 13.7029 23.3322 13.9069 23.0694 13.9069H20.6148C20.3659 13.8896 20.1723 13.6926 20.1723 13.4506L20.1689 6.7644C20.1689 5.35733 20.4005 3.28649 18.6546 3.28649C16.888 3.28649 16.9572 5.30547 16.9572 6.7644V13.4506C16.9572 13.7029 16.7463 13.9069 16.4835 13.9069Z', 'M61.9138 0.154297C65.5611 0.154297 67.5351 3.28649 67.5351 7.26915C67.5351 11.117 65.3537 14.1696 61.9138 14.1696C58.3322 14.1696 56.3823 11.0375 56.3823 7.13432C56.3823 3.20697 58.3564 0.154297 61.9138 0.154297ZM61.9345 2.72989C60.123 2.72989 60.0089 5.1983 60.0089 6.73674C60.0089 8.27864 59.9847 11.5699 61.9138 11.5699C63.8187 11.5699 63.9086 8.91476 63.9086 7.2968C63.9086 6.232 63.8636 4.95976 63.5421 3.95027C63.2655 3.07215 62.7159 2.72989 61.9345 2.72989Z', 'M72.2647 13.9069H69.8171C69.5716 13.8896 69.3745 13.6926 69.3745 13.4506L69.3711 0.831901C69.3918 0.600271 69.5958 0.420499 69.8447 0.420499H72.123C72.3373 0.430864 72.5137 0.576072 72.5621 0.77313V2.70223H72.607C73.295 0.977103 74.2595 0.154297 75.957 0.154297C77.0598 0.154297 78.135 0.551871 78.8264 1.64088C79.4695 2.65037 79.4695 4.34784 79.4695 5.56822V13.5093C79.4418 13.7306 79.2378 13.9069 78.9958 13.9069H76.5309C76.3062 13.8896 76.1195 13.7237 76.0953 13.5093V6.65723C76.0953 5.27782 76.2543 3.25883 74.5568 3.25883C73.9588 3.25883 73.4091 3.65986 73.1359 4.26832C72.7902 5.03927 72.7453 5.80677 72.7453 6.65723V13.4506C72.7418 13.7029 72.5275 13.9069 72.2647 13.9069Z', 'M7.29061 7.88097V7.34857C5.51363 7.34857 3.63639 7.72886 3.63639 9.8239C3.63639 10.8852 4.18608 11.6043 5.12988 11.6043C5.82132 11.6043 6.44015 11.1791 6.83081 10.4877C7.31481 9.63721 7.29061 8.8386 7.29061 7.88097ZM9.7694 13.8722C9.60692 14.0174 9.37183 14.0278 9.1886 13.931C8.37271 13.2534 8.2275 12.9388 7.77807 12.2923C6.42978 13.6683 5.4756 14.0797 3.72627 14.0797C1.65889 14.0797 0.0478516 12.804 0.0478516 10.2491C0.0478516 8.25434 1.12994 6.89568 2.66838 6.2319C4.00285 5.64418 5.86626 5.54047 7.29061 5.37798V5.05992C7.29061 4.47566 7.33556 3.78423 6.9933 3.27948C6.69252 2.82659 6.11863 2.63991 5.61389 2.63991C4.677 2.63991 3.84036 3.12045 3.63639 4.11612C3.5949 4.33738 3.43242 4.55518 3.21116 4.56555L0.825714 4.30972C0.625198 4.26478 0.403939 4.10229 0.459254 3.7946C1.00894 0.904411 3.6191 0.0332031 5.95615 0.0332031C7.15233 0.0332031 8.71496 0.351262 9.65877 1.25704C10.855 2.3737 10.7409 3.86374 10.7409 5.48515V9.31569C10.7409 10.4669 11.218 10.9717 11.6674 11.594C11.8264 11.8152 11.861 12.0814 11.6605 12.2474C11.1592 12.6657 10.2672 13.4436 9.77631 13.8792L9.7694 13.8722Z', 'M39.5152 7.88097V7.34857C37.7382 7.34857 35.861 7.72886 35.861 9.8239C35.861 10.8852 36.4107 11.6043 37.3545 11.6043C38.0459 11.6043 38.6648 11.1791 39.0554 10.4877C39.5394 9.63721 39.5152 8.8386 39.5152 7.88097ZM41.994 13.8722C41.8315 14.0174 41.5964 14.0278 41.4132 13.931C40.5973 13.2534 40.4521 12.9388 40.0027 12.2923C38.6544 13.6683 37.7002 14.0797 35.9509 14.0797C33.8835 14.0797 32.2725 12.804 32.2725 10.2491C32.2725 8.25434 33.3546 6.89568 34.893 6.2319C36.2275 5.64418 38.0909 5.54047 39.5152 5.37798V5.05992C39.5152 4.47566 39.5602 3.78423 39.2179 3.27948C38.9171 2.82659 38.3432 2.63991 37.8385 2.63991C36.9016 2.63991 36.065 3.12045 35.861 4.11612C35.8195 4.33738 35.657 4.55518 35.4358 4.56555L33.0503 4.30972C32.8498 4.26478 32.6285 4.10229 32.6839 3.7946C33.2336 0.904411 35.8437 0.0332031 38.1808 0.0332031C39.3769 0.0332031 40.9396 0.351262 41.8834 1.25704C43.0796 2.3737 42.9655 3.86374 42.9655 5.48515V9.31569C42.9655 10.4669 43.4426 10.9717 43.892 11.594C44.051 11.8152 44.0856 12.0814 43.8851 12.2474C43.3838 12.6657 42.4918 13.4436 42.0009 13.8792L41.994 13.8722Z']

// a glass planet's surface, turned by proofMotion.js under the light baked into its body
function Glass({ k }) {
  const { size, A, peak } = GLOBE[k], pose = surface(k)
  return (
    <>
      <img className={`mt-under is-${k}`} src={`/home/proof/${k}-under-glow.webp`} alt="" loading="lazy" decoding="async" />
      <img className={`mt-glass is-${k}`} src={`/home/proof/${k}-body.webp`} alt="" loading="lazy" decoding="async" />
      <svg className="mt-surface" data-globe={k} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={`mt-mer-${k}`} gradientUnits="userSpaceOnUse" x1="0" y1={-A} x2="0" y2={A}>{[[0, 0], [0.56, 0], [0.86, peak[0]], [1, peak[1]]].map(([o, a]) => <stop key={o} offset={o} stopColor="#7fe0ff" stopOpacity={a} />)}</linearGradient>
          <clipPath id={`mt-clip-${k}`}><circle cx={size / 2} cy={size / 2} r={size / 2} /></clipPath>
        </defs>
        <g clipPath={`url(#mt-clip-${k})`}><g transform={`translate(${size / 2} ${size / 2}) rotate(${AXIS})`}>
          {pose.meridians.map((m, i) => <path key={i} className="mt-meridian" d={m.d} opacity={m.o} fill="none" stroke={`url(#mt-mer-${k})`} />)}
          {pose.specks.map((p, i) => <circle key={i} className="mt-speck" cx={p.x} cy={p.y} r="1" opacity={p.o} fill="#7fe0ff" />)}
        </g></g>
      </svg>
    </>
  )
}

function Rail({ d, near, dark, cRef }) {
  const id = near ? 'mt-near' : 'mt-far'
  // dark: the near half is a touch brighter where it passes over the planet, so it still reads as in front once the light has moved on
  const stops = dark ? near ? [[0, 0], [0.3, 0.07], [0.6, 0.26], [0.84, 0.28], [1, 0.16]] : [[0, 0], [0.3, 0.05], [0.75, 0.12], [1, 0.16]] : near ? [[0, 0.06], [0.3, 0.28], [0.7, 0.28], [1, 0.06]] : [[0, 0.11], [0.3, 0.13], [0.75, 0.15], [1, 0.16]]
  return (
    <div className={cx('mt-orbit', near && 'is-near')} aria-hidden="true">
      <svg width="1440" height="1396" viewBox="0 0 1440 1396" fill="none"><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="133.88" x2="1270.4">{stops.map(([o, a]) => <stop key={o} offset={o} stopColor={dark ? '#fff' : '#1c1e4a'} stopOpacity={a} />)}</linearGradient></defs><path d={d} stroke={`url(#${id})`} strokeDasharray={!dark && !near ? '2 6' : undefined} /></svg>
      <canvas ref={cRef} style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }} />
    </div>
  )
}

export default function Method({ theme, geo }) {
  const root = useRef(null), far = useRef(null), near = useRef(null), f1 = useRef(null), f2 = useRef(null), chk = useRef(null)
  const dark = theme === 'dark', { desk, z } = geo
  const s1 = useSeen(f1, '0px 0px -25% 0px'), s2 = useSeen(f2, '0px 0px -25% 0px'), s3 = useSeen(chk, '0px 0px -25% 0px')
  usePauseOff(root)
  useEffect(() => (s1 ? countUp(f1.current, 87, { post: '%' }) : undefined), [s1])
  useEffect(() => (s2 ? countUp(f2.current, 1.5, { dec: 1, post: ' pts' }) : undefined), [s2])
  useEffect(() => (s3 ? countUp(chk.current.querySelector('i'), 27, { post: '%', delay: 200 }) : undefined), [s3])
  useEffect(() => (desk ? startMethodLight([far.current, near.current], theme, z) : undefined), [desk, theme, z])
  useEffect(() => startProofMotion(root.current, { p: 'mt', scroller: scrollerOf(root.current), top: 334 }), [desk, theme])
  return (
    <section ref={root} className="hp-sec hp-method" aria-labelledby="hp-method-h">
      <div className="hp-frame mt-frame">
        <div className="mt-head">
          <h2 id="hp-method-h" className="hp-h2">A method researchers can defend. Answers the entire company can act&nbsp;on.</h2>
          <div className="mt-side"><p className="hp-sub">Every prediction is locked before the outcome and checked against reality.</p><Btn href={`${SITE}/accuracy`}>See the methodology</Btn></div>
        </div>
        <div className="mt-stage">
          {desk && <Rail d={FAR} dark={dark} cRef={far} />}
          <div className="mt-hub" aria-hidden="true">
            {dark && <img className="mt-halo" src="/homepage/method/halo-d.webp" alt="" loading="lazy" decoding="async" />}
            <img className="mt-hub-body" src={`/homepage/method/hub-${dark ? 'd' : 'l'}.webp`} alt="" loading="lazy" decoding="async" />
            <Mark />
          </div>
          <div className="mt-planet is-f">
            {dark ? <Glass k="f" /> : <><img className="mt-body" src="/homepage/method/forecast-l.webp" alt="" loading="lazy" decoding="async" /><img className="mt-pixels" src="/homepage/method/pixels-l.webp" alt="" loading="lazy" decoding="async" /><i className="mt-dash" /></>}
            <div className="mt-crowd" aria-hidden="true">{CROWD.map(([n, x, y, s]) => <img key={n} src={`/home/people/p${n}.webp`} alt="" width={s} height={s} style={{ left: x - 192, top: y - 414 }} loading="lazy" decoding="async" />)}</div>
            <p className="mt-fig"><span ref={f1}>87%</span></p>
            <p className="mt-what">right when it calls a winner</p>
            <p className="mt-detail">575 of 660 calls across 1,500 real A/B tests it had never&nbsp;seen.</p>
          </div>
          <div ref={chk} className={cx('mt-check', s3 && 'is-in')} data-x="1107" data-node="496">
            <i className="mt-beam" aria-hidden="true" />
            <span className="mt-joint" aria-hidden="true">
              {dark ? (
                <span className="mt-joint-light"><svg width="112" height="48" viewBox="1067.5 456 112 48" fill="none"><defs>
                  <linearGradient id="mt-j" gradientUnits="userSpaceOnUse" x1="1067.5" x2="1179.5">{[[0, 0], [0.18, 0.12], [0.3, 0.7], [0.36, 1], [0.52, 0.55], [0.74, 0.16], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor="#e8faff" stopOpacity={a} />)}</linearGradient>
                  <radialGradient id="mt-jf" gradientUnits="userSpaceOnUse" cx="1107.5" cy="496" r="11"><stop stopColor="#e8faff" stopOpacity="0.95" /><stop offset="0.4" stopColor="#80e0ff" stopOpacity="0.55" /><stop offset="1" stopColor="#80e0ff" stopOpacity="0" /></radialGradient>
                  <radialGradient id="mt-jb" gradientUnits="userSpaceOnUse" cx="1107.5" cy="496" r="20" gradientTransform="translate(0 347.2) scale(1 0.3)"><stop stopColor="#2ec7ff" stopOpacity="0.45" /><stop offset="0.4" stopColor="#2ec7ff" stopOpacity="0.16" /><stop offset="1" stopColor="#2ec7ff" stopOpacity="0" /></radialGradient>
                </defs>
                  <ellipse cx="1107.5" cy="496" rx="20" ry="6" fill="url(#mt-jb)" />
                  {[[7, 0.1], [4, 0.22], [1.5, 0.86]].map(([w, o]) => <path key={w} d="M1067.5 499.72C1110.81 492.89 1148.54 490.25 1179.5 491.82" stroke="url(#mt-j)" strokeWidth={w} strokeOpacity={o} />)}
                  <path d="M1107 485.62C1107 492.29 1103.66 495.99 1097 496.75L1107.5 495.57L1118 494.56C1111.33 495.2 1108 492.18 1108 485.52L1107 485.62Z" fill="url(#mt-jf)" />
                </svg></span>
              ) : <span className="mt-joint-light mt-moon" />}
            </span>
            <div className="mt-note"><p><i>27%</i> closer to real audience reactions</p><p>than frontier AI asked directly.</p></div>
          </div>
          <div className="mt-planet is-r">
            {dark ? <Glass k="r" /> : <><img className="mt-body" src="/homepage/method/result-l.webp" alt="" loading="lazy" decoding="async" /><span className="mt-letters" aria-hidden="true">{LETTERS.map(([r, c, t]) => <i key={r} style={{ '--r': r, '--c': c }}>{t}</i>)}</span></>}
            <svg className="mt-amazon" width="80" height="24" viewBox="0 0 80 24" fill="currentColor" role="img" aria-label="Amazon">{AMAZON.map((d) => <path key={d.slice(0, 12)} d={d} />)}</svg>
            <p className="mt-fig"><span ref={f2}>1.5 pts</span></p>
            <p className="mt-what">off Numerator’s actuals on our Prime&nbsp;Day&nbsp;forecast.</p>
          </div>
          {desk && <Rail near d={NEAR} dark={dark} cRef={near} />}
        </div>
      </div>
    </section>
  )
}
