import { useId } from 'react'

/* Checkboxes drawn from Figma, both states always in the DOM so a toggle animates both ways:
   the fill fades/scales in, the tick draws itself (stroke-dashoffset), the empty ring fades out.

   OrbitCheck = Who reacts 3155:53338 `check / on` 3155:53706 + `check / off` 3155:53808
     on: 18px circle, linear #07276F -> #0160DE (47%) -> #4FD1FF, inner shadows white 50% y1 r2
         and #22D3C5 70% y-2 r4, white tick 1.6px
     off: #17171A, 1px inside ring white 32%, dash 2 / 2.45 (exact, not the browser's border-dashed)
   SquareCheck = Settings/Checkbox 2278:412 (on: #5EABFF r4 + tick) / Checked=False (1px inside white 12%, no fill) */

export function OrbitCheck({ on }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden className={`pl-ck shrink-0 ${on ? 'is-on' : ''}`}>
      <defs>
        <linearGradient id={`g${id}`} x1="8.56" y1="0" x2="6.69" y2="20.48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#07276F" />
          <stop offset="0.47" stopColor="#0160DE" />
          <stop offset="1" stopColor="#4FD1FF" />
        </linearGradient>
        <filter id={`f${id}`} x="0" y="-2" width="18" height="21" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="bg" />
          <feBlend in="SourceGraphic" in2="bg" result="shape" />
          <feColorMatrix in="SourceAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="a1" />
          <feOffset dy="1" />
          <feGaussianBlur stdDeviation="1" />
          <feComposite in2="a1" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0" />
          <feBlend in2="shape" result="s1" />
          <feColorMatrix in="SourceAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="a2" />
          <feOffset dy="-2" />
          <feGaussianBlur stdDeviation="2" />
          <feComposite in2="a2" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix values="0 0 0 0 0.133 0 0 0 0 0.827 0 0 0 0 0.773 0 0 0 0.7 0" />
          <feBlend in2="s1" />
        </filter>
      </defs>
      <circle className="pl-ck-off" cx="9" cy="9" r="8.5" fill="#17171A" stroke="rgba(255,255,255,0.32)" strokeWidth="1" strokeDasharray="2 2.45" />
      <g className="pl-ck-on">
        <circle cx="9" cy="9" r="9" fill={`url(#g${id})`} filter={`url(#f${id})`} />
      </g>
      <path className="pl-ck-tick" d="M5 8.8L7.8 11.6L13 6" pathLength="1" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SquareCheck({ on }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={`pl-ck shrink-0 ${on ? 'is-on' : ''}`}>
      <rect className="pl-ck-off" x="0.5" y="0.5" width="15" height="15" rx="3.5" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <g className="pl-ck-on">
        <rect width="16" height="16" rx="4" fill="#5EABFF" />
      </g>
      <path className="pl-ck-tick" d="M4 8.2L6.8 11L12 5.4" pathLength="1" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
