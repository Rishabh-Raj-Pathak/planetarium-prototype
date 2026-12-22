// Light along a line, drawn as one closed shape: widest where the light lands, thinning to nothing at both ends. A stroke
// can't do that; it keeps its width and stops on a flat cut. `at(d)` gives a point and its normal, `d` px from the join.
export function taper(at, back, on, w, bend = []) {
  const A = [], B = [], ds = bend.filter((d) => d < on)
  for (let i = -40; i <= 40; i++) ds.push(Math.sign(i) * (i / 40) ** 2 * (i < 0 ? back : on)) // closer together near the join, where the width changes fastest
  for (const d of ds.sort((a, b) => a - b)) {
    const h = w * (1 - Math.abs(d / (d < 0 ? back : on)) ** 0.75) ** 1.5, [x, y, nx, ny] = at(d)
    A.push(`${(x + nx * h).toFixed(2)} ${(y + ny * h).toFixed(2)}`); B.push(`${(x - nx * h).toFixed(2)} ${(y - ny * h).toFixed(2)}`)
  }
  return `M${A.join('L')}L${B.reverse().join('L')}Z`
}
// half width, how much of the length it reaches, opacity: from a wide faint haze to the bright line itself
export const HALO = [[13, 0.56, 0.05], [10, 0.62, 0.06], [7.5, 0.7, 0.08], [5.5, 0.78, 0.1], [3.8, 0.86, 0.14], [2.5, 0.92, 0.22], [1.6, 0.96, 0.34]]
