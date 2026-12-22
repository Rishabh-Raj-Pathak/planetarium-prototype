/* A scroll story's position. The page goes where the wheel goes; this turns that into `s`, a number that rests on
   0, 1, 2… and travels between them.

   `go` holds one [from, to] pair per move, in hundredths of the screen's height. Inside a pair the story follows the
   scroll. If the scroll stops there, the story carries on to a finished picture by itself (onward, or back when the
   reader was going up), and the next scroll picks it up from that picture, so nothing ever jumps back to the wheel.
   `s` chases that target on a critically damped spring: it keeps its speed when the target changes, in both directions. */
const IDLE = 140

export function createStory(go, { omega = 8.5 } = {}) {
  let s = 0, v = 0, first = true, last = null, moved = 0, dir = 1, zone = -1, an = [0, 0]
  const find = (P) => {
    for (let i = 0; i < go.length; i++) { if (P <= go[i][0]) return [-1, i]; if (P < go[i][1]) return [i, (P - go[i][0]) / (go[i][1] - go[i][0])] }
    return [-1, go.length]
  }
  const target = (P, now) => {
    if (last === null || Math.abs(P - last) > 0.02) { if (last !== null) dir = P > last ? 1 : -1; last = P; moved = now }
    const [z, u] = find(P)
    if (z !== zone) { zone = z; an = [0, 0] }
    if (z < 0) return u
    const [a, b] = an
    const val = u < a ? (b * u) / a : b + ((1 - b) * (u - a)) / Math.max(1e-4, 1 - a)
    if (now - moved > IDLE && val > 0.001 && val < 0.999) { an = [u, dir > 0 ? (val > 0.14 ? 1 : 0) : (val < 0.86 ? 0 : 1)]; return z + an[1] }
    return z + val
  }
  return {
    get s() { return s },
    get v() { return v },
    // the resting picture for a scroll position, for reduced motion and first paint
    rest(P) { const [z, u] = find(P); return z < 0 ? u : u < 0.5 ? z : z + 1 },
    snap(P) { s = this.rest(P); v = 0; first = false; return s },
    tick(P, now, dt) {
      const to = target(P, now)
      if (first) { first = false; const [z, u] = find(P); s = z < 0 ? u : z + (u < 0.5 ? 0 : 1); v = 0; return s }
      const x = s - to, e = Math.exp(-omega * dt), c = v + omega * x
      s = to + (x + c * dt) * e
      v = (v - omega * c * dt) * e
      if (Math.abs(s - to) < 0.0004 && Math.abs(v) < 0.002) { s = to; v = 0 }
      return s
    },
  }
}

// where the scroll has to be for step k to be resting, in the middle of its hold
export const restAt = (go, end, k) => (k === 0 ? go[0][0] * 0.4 : k === go.length ? (go[k - 1][1] + end) / 2 : (go[k - 1][1] + go[k][0]) / 2)

// a closed-form spring from 0 to 1 (animation.md 5): t in seconds, response in seconds, damping 1 = no overshoot
export function springAt(t, response, damping) {
  if (t <= 0) return 0
  const w = (2 * Math.PI) / response
  if (damping >= 1) return 1 - Math.exp(-w * t) * (1 + w * t)
  const wd = w * Math.sqrt(1 - damping * damping), e = Math.exp(-damping * w * t)
  return 1 - e * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t))
}
