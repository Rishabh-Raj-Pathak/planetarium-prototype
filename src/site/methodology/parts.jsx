import { AXIS, GLOBE, surface } from '../../components/proofMotion.js'
import { cx } from '../../homepage/util.js'

/* Small pieces the methodology page's sections share. Icons are Solar Linear on a 24 grid, exported from the frames. */
const PATHS = {
  heart: ['M8.96 18.91C6.02 16.59 2 14 2 9.14C2 4.27 7.5 0.83 12 5.5C16.5 0.83 22 4.27 22 9.14C22 14 17.98 16.59 15.04 18.91C14 19.73 13 20.5 12 20.5C11 20.5 10 19.73 8.96 18.91Z'],
  save: ['M21 16.09L21 11.1C21 6.81 21 4.66 19.68 3.33C18.36 2 16.24 2 12 2C7.76 2 5.64 2 4.32 3.33C3 4.66 3 6.81 3 11.1L3 16.09C3 19.19 3 20.74 3.73 21.41C4.08 21.73 4.53 21.94 5 21.99C5.98 22.1 7.14 21.08 9.44 19.05C10.46 18.14 10.97 17.69 11.56 17.57C11.85 17.52 12.15 17.52 12.44 17.57C13.03 17.69 13.54 18.14 14.56 19.05C16.86 21.08 18.02 22.1 19 21.99C19.47 21.94 19.92 21.73 20.27 21.41C21 20.74 21 19.19 21 16.09Z', 'M15 6L9 6'],
  view: ['M3.28 15.3C2.43 14.19 2 13.64 2 12C2 10.36 2.43 9.81 3.28 8.7C4.97 6.5 7.82 4 12 4C16.18 4 19.03 6.5 20.73 8.7C21.58 9.81 22 10.36 22 12C22 13.64 21.58 14.19 20.73 15.3C19.03 17.5 16.18 20 12 20C7.82 20 4.97 17.5 3.28 15.3Z', 'M15 12C15 13.66 13.66 15 12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 9 12 9C13.66 9 15 10.34 15 12Z'],
  repost: ['M9.5 19L9 19C5.13 19 2 15.87 2 12C2 8.13 5.13 5 9 5L11 5L9 3', 'M15 21L13 19L15 19C18.87 19 22 15.87 22 12C22 8.13 18.87 5 15 5L14.5 5'],
  share: ['M9 12C9 13.38 7.88 14.5 6.5 14.5C5.12 14.5 4 13.38 4 12C4 10.62 5.12 9.5 6.5 9.5C7.88 9.5 9 10.62 9 12Z', 'M14 6.5L9 10', 'M14 17.5L9 14', 'M19 18.5C19 19.88 17.88 21 16.5 21C15.12 21 14 19.88 14 18.5C14 17.12 15.12 16 16.5 16C17.88 16 19 17.12 19 18.5Z', 'M19 5.5C19 6.88 17.88 8 16.5 8C15.12 8 14 6.88 14 5.5C14 4.12 15.12 3 16.5 3C17.88 3 19 4.12 19 5.5Z'],
  comment: ['M12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 13.6 2.38 15.11 3.04 16.45C3.22 16.81 3.28 17.22 3.18 17.6L2.58 19.83C2.32 20.79 3.21 21.68 4.17 21.42L6.4 20.82C6.78 20.72 7.19 20.78 7.55 20.96C8.89 21.62 10.4 22 12 22Z', 'M8 10.5L16 10.5', 'M8 14L13.5 14'],
  follow: ['M8 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'M13 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'M17 16.67L17 19.33', 'M15.67 18L18.33 18', 'M14 20.83C13.37 20.94 12.69 21 12 21C8.13 21 5 19.21 5 17C5 14.79 8.13 13 12 13C13.71 13 15.28 13.35 16.5 13.94'],
  closed: ['M12 14C5 14 2 7 2 7M12 14C13.34 14 14.53 13.74 15.59 13.33M12 14L12 16.5M15.59 13.33C16.95 12.79 18.09 11.99 19 11.13M15.59 13.33L17 15.5M8.41 13.33L7 15.5M22 7C22 7 21.06 9.2 19 11.13M19 11.13L20.5 12.63M5 11.13L3.5 12.63'],
  flag: ['M5 4L5 14L7.47 13.51C9.12 13.18 10.83 13.33 12.39 13.96C14.09 14.64 15.95 14.76 17.72 14.32L17.94 14.27C18.56 14.11 19 13.55 19 12.9L19 5.54C19 4.76 18.27 4.18 17.51 4.37C15.88 4.78 14.16 4.66 12.6 4.04L12.39 3.96C10.83 3.33 9.12 3.18 7.47 3.51L5 4Z', 'M5 22L5 14M5 4L5 2'],
  ruler: ['M4.05 18.51C2.68 17.15 2 16.46 2 15.62C2 14.77 2.68 14.09 4.05 12.72L12.72 4.05C14.09 2.68 14.77 2 15.62 2C16.46 2 17.14 2.68 18.51 4.05L19.95 5.49C21.32 6.86 22 7.54 22 8.38C22 9.23 21.32 9.91 19.95 11.28L11.28 19.96C9.91 21.32 9.23 22 8.38 22C7.54 22 6.86 21.32 5.49 19.96L4.05 18.51Z', 'M8.46 8.46L9.88 9.88M12.71 4.22L14.12 5.64M4.22 12.71L5.64 14.12M6.34 10.59L8.46 12.71M10.59 6.34L12.71 8.46'],
  lock: ['M2 16C2 13.17 2 11.76 2.88 10.88C3.76 10 5.17 10 8 10L16 10C18.83 10 20.24 10 21.12 10.88C22 11.76 22 13.17 22 16C22 18.83 22 20.24 21.12 21.12C20.24 22 18.83 22 16 22L8 22C5.17 22 3.76 22 2.88 21.12C2 20.24 2 18.83 2 16Z', 'M12 14L12 18', 'M6 10L6 8C6 4.69 8.69 2 12 2C15.31 2 18 4.69 18 8L18 10'],
  people: ['M5 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'M15 9C16.66 9 18 7.66 18 6C18 4.34 16.66 3 15 3', 'M2 17a7 4 0 1 0 14 0a7 4 0 1 0 -14 0', 'M18 14C19.75 14.39 21 15.36 21 16.5C21 17.53 19.99 18.42 18.5 18.87'],
  cart: ['M2 3L2.26 3.09C3.58 3.53 4.24 3.75 4.62 4.27C5 4.8 5 5.49 5 6.88L5 9.5C5 12.33 5 13.74 5.88 14.62C6.76 15.5 8.17 15.5 11 15.5L19 15.5', 'M7.5 18C8.33 18 9 18.67 9 19.5C9 20.33 8.33 21 7.5 21C6.67 21 6 20.33 6 19.5C6 18.67 6.67 18 7.5 18Z', 'M16.5 18C17.33 18 18 18.67 18 19.5C18 20.33 17.33 21 16.5 21C15.67 21 15 20.33 15 19.5C15 18.67 15.67 18 16.5 18Z', 'M5 6L16.45 6C18.51 6 19.53 6 19.98 6.67C20.42 7.35 20.02 8.29 19.21 10.18L18.78 11.18C18.4 12.06 18.21 12.5 17.84 12.75C17.46 13 16.98 13 16.02 13L5 13'],
  cursor: ['M16.57 19.2L12.64 15.26L11.43 16.46C10.2 17.7 9.59 18.31 8.93 18.17C8.26 18.02 7.96 17.2 7.36 15.57L5.35 10.12C4.15 6.86 3.55 5.23 4.39 4.39C5.23 3.55 6.86 4.15 10.12 5.35L15.57 7.36C17.2 7.96 18.02 8.26 18.17 8.93C18.31 9.59 17.7 10.2 16.46 11.43L15.26 12.64L19.2 16.57C19.61 16.98 19.81 17.19 19.91 17.41C20.03 17.72 20.03 18.06 19.91 18.36C19.81 18.59 19.61 18.79 19.2 19.2C18.79 19.61 18.59 19.81 18.36 19.91C18.06 20.03 17.72 20.03 17.41 19.91C17.19 19.81 16.98 19.61 16.57 19.2Z'],
}
// `w` is the drawn stroke in px, whatever the icon's size
export const Icon = ({ n, s = 16, w = 1.25 }) => <svg className="mi" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={(w * 24) / s} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[n].map((d) => <path key={d} d={d} />)}</svg>

// a person's face on a disc of colour, under glass; the drawings are public/site/method/people.webp, twenty in a row
const TONES = { cyan: ['#38e1ff', '#12c8f4'], blue: ['#4bb2ff', '#1f8dfb'], pale: ['#bfe9ff', '#86cffa'], green: ['#c6f3d8', '#a2e2bd'], pink: ['#fbc4ef', '#f4a3e2'], lilac: ['#c3c1ff', '#9f9cf4'], peach: ['#fbd8bd', '#efb48d'], grey: ['#d9d9e0', '#b9b9c4'] }
export const Face = ({ n, s = 40, tone = 'blue', className }) => <i className={cx('mf', className)} style={{ width: s, height: s, backgroundImage: `radial-gradient(${s * 0.44}px circle at 34% 26%, rgba(255,255,255,0.32), rgba(255,255,255,0.08) 55%, rgba(255,255,255,0)), linear-gradient(180deg, rgba(20,14,92,0) 50%, rgba(20,14,92,0.14)), url(/site/method/people.webp), linear-gradient(180deg, ${TONES[tone]})`, backgroundSize: `auto, auto, ${s * 20}px ${s}px, auto`, backgroundPosition: `0 0, 0 0, ${-s * (n - 1)}px 0, 0 0` }} />

// the homepage's glass planet at any size: its light is baked in, its surface turns under it (components/proofMotion.js)
const F = GLOBE.r, POSE = surface('r')
export function Glass() {
  return (
    <>
      <img className="gl-under" src="/home/proof/r-under-glow.webp" alt="" loading="lazy" decoding="async" />
      <img className="gl-body" src="/home/proof/r-body.webp" alt="" loading="lazy" decoding="async" />
      <svg className="gl-surface" data-globe="r" viewBox={`0 0 ${F.size} ${F.size}`} aria-hidden="true">
        <defs>
          <linearGradient id="gl-mer" gradientUnits="userSpaceOnUse" x1="0" y1={-F.A} x2="0" y2={F.A}>{[[0, 0], [0.56, 0], [0.86, F.peak[0]], [1, F.peak[1]]].map(([o, a]) => <stop key={o} offset={o} stopColor="#7fe0ff" stopOpacity={a} />)}</linearGradient>
          <clipPath id="gl-clip"><circle cx={F.size / 2} cy={F.size / 2} r={F.size / 2} /></clipPath>
        </defs>
        <g clipPath="url(#gl-clip)"><g transform={`translate(${F.size / 2} ${F.size / 2}) rotate(${AXIS})`}>
          {POSE.meridians.map((m, i) => <path key={i} className="gl-meridian" d={m.d} opacity={m.o} fill="none" stroke="url(#gl-mer)" />)}
          {POSE.specks.map((p, i) => <circle key={i} className="gl-speck" cx={p.x} cy={p.y} r="1" opacity={p.o} fill="#7fe0ff" />)}
        </g></g>
      </svg>
    </>
  )
}
