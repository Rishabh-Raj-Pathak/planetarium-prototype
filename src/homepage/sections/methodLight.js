// The light on Method's orbit (Figma 2338:16665-67, 16799-801; note: "runs once round the orbit every 8 s, behind the
// forecast planet, in front of the result planet"). The orbit is two canvases, its far half and its near half; one
// conic gradient around the orbit's centre lights both, so the light passes from one to the other with no seam. The
// frame's own gradients are the light's shape at the start; from there it moves along the orbit at an even pace.
import { clamp, watch, still } from '../util.js'

export const FAR = 'M137.6 1036.17C129.07 1016.97 135.24 991.44 155.81 961.04C176.38 930.63 210.93 895.94 257.48 858.95C304.03 821.96 361.68 783.39 427.12 745.45C492.57 707.51 564.54 670.94 638.92 637.82C713.3 604.71 788.64 575.7 860.63 552.45C932.62 529.2 999.85 512.16 1058.49 502.32C1117.12 492.48 1166.02 490.02 1202.38 495.07C1238.74 500.13 1261.85 512.62 1270.4 531.81'
export const NEAR = 'M1270.4 531.82C1278.94 551.02 1272.75 576.54 1252.18 606.94C1231.61 637.35 1197.06 672.04 1150.51 709.04C1103.96 746.03 1046.32 784.6 980.88 822.54C915.43 860.47 843.45 897.05 769.07 930.17C694.69 963.28 619.35 992.29 547.36 1015.54C475.37 1038.79 408.15 1055.82 349.51 1065.66C290.88 1075.51 241.97 1077.97 205.61 1072.91C169.25 1067.85 146.15 1055.36 137.6 1036.17'
const CX = 704, CY = 784, A = 619.88, B = 159.85, TILT = (-24 * Math.PI) / 180
export const BOX = { x: 100, y: 456, w: 1208, h: 656 }
const TURN = 8000, N = 96, FINE = 1440

const lerp = (stops, u) => { let i = 1; while (i < stops.length - 1 && u > stops[i][0]) i++; const [a, x] = stops[i - 1], [b, y] = stops[i]; return u <= a ? x : u >= b ? y : x + ((y - x) * (u - a)) / (b - a) }
const FAR_A = [[0, 0], [0.5, 0.12], [1, 0.5]], NEAR_A = [[0, 0], [0.21, 0.03], [0.38, 0.09], [0.55, 0.33], [0.67, 0.71], [0.8, 0.95], [0.93, 0.86], [1, 0.47]]

// once: the orbit walked in even steps. For each step its angle from the centre and the light's strength at the start
let table
function orbit() {
  if (table) return table
  const c = Math.cos(TILT), s = Math.sin(TILT), at = [], len = [0]
  for (let i = 0; i <= FINE; i++) {
    const t = (i / FINE) * 2 * Math.PI, u = A * Math.cos(t), v = B * Math.sin(t)
    at.push([CX + u * c - v * s, CY + u * s + v * c])
    if (i) len.push(len[i - 1] + Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]))
  }
  const total = len[FINE], ang = [], glow = []
  for (let k = 0, i = 0; k < N; k++) {
    const d = (k / N) * total
    while (len[i + 1] < d) i++
    const f = (d - len[i]) / (len[i + 1] - len[i]), x = at[i][0] + (at[i + 1][0] - at[i][0]) * f, y = at[i][1] + (at[i + 1][1] - at[i][1]) * f
    ang.push((Math.atan2(y - CY, x - CX) + 4 * Math.PI) % (2 * Math.PI))
    // the near half is the one under the line between the orbit's ends
    const near = (x - 137.6) * (531.8 - 1036.17) - (y - 1036.17) * (1270.4 - 137.6) < 0
    glow.push(near ? lerp(NEAR_A, (x - 137.6) / 1136.5) : x < 728 ? 0 : lerp(FAR_A, (x - 728.33) / 542.07))
  }
  // the gradient runs from its own zero, so the steps are listed from the smallest angle up
  let z = 0
  for (let k = 1; k < N; k++) if (ang[k] < ang[z]) z = k
  return (table = { ang, glow, z })
}

// width, alpha, colour: wide soft strokes under a thin bright one stand in for Figma's blurs
const INK = {
  dark: [[26, 0.028, '46,200,255'], [18, 0.045, '46,200,255'], [11, 0.07, '46,200,255'], [7, 0.12, '127,224,255'], [4, 0.26, '127,224,255'], [1.5, 0.96, '232,250,255']],
  light: [[16, 0.045, '69,205,245'], [9, 0.09, '69,205,245'], [4, 0.24, '63,190,246'], [1.5, 0.95, '33,128,255']],
}

export function startMethodLight(canvases, theme, scale) {
  const { ang, glow, z } = orbit(), paths = [new Path2D(FAR), new Path2D(NEAR)], ink = INK[theme]
  const k = Math.min(2, window.devicePixelRatio || 1) * scale
  const ctx = canvases.map((c) => { c.width = Math.round(BOX.w * k); c.height = Math.round(BOX.h * k); const x = c.getContext('2d'); x.lineCap = 'butt'; return x })
  let raf = 0, t = 0, last = 0
  const draw = () => {
    // the strengths slide along the orbit; steps go clockwise and the light runs the other way: out along the near side to the right, home behind
    const shift = (t / TURN) * N, i0 = Math.floor(shift), f = shift - i0
    const a = new Float32Array(N)
    for (let j = 0; j < N; j++) { const p = glow[(j + i0) % N], q = glow[(j + i0 + 1) % N]; a[j] = p + (q - p) * f }
    ctx.forEach((x, i) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height)
      x.setTransform(k, 0, 0, k, -BOX.x * k, -BOX.y * k)
      x.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over'
      for (const [w, o, c] of ink) {
        const g = x.createConicGradient(0, CX, CY)
        for (let j = 0; j < N; j++) { const n = (z + j) % N; g.addColorStop(ang[n] / (2 * Math.PI), `rgba(${c},${(a[n] * o).toFixed(4)})`) }
        const u = ang[z] / (ang[z] + 2 * Math.PI - ang[(z + N - 1) % N]), e = `rgba(${c},${((a[z] * (1 - u) + a[(z + N - 1) % N] * u) * o).toFixed(4)})`
        g.addColorStop(0, e); g.addColorStop(1, e)
        x.strokeStyle = g; x.lineWidth = w; x.stroke(paths[i])
      }
    })
  }
  draw()
  if (still()) return () => {}
  const frame = (n) => { raf = requestAnimationFrame(frame); t = (t + clamp(n - last, 0, 50)) % TURN; last = n; draw() }
  const un = watch(canvases[0], (on) => { cancelAnimationFrame(raf); raf = 0; if (on) { last = performance.now(); raf = requestAnimationFrame(frame) } }, '0px')
  return () => { un(); cancelAnimationFrame(raf) }
}
