/* The orbit: the groups circle their logo, slowly, like the landing page's audiences (3°/s, a turn in two minutes).
   Why it moves: the screen's promise is "watch your logo get looked at"; groups travelling round it read as people
   looking from every side, and a system that never stops says the run is alive even between answers.

   Everything that circles (seats, the quote riding with its seat, the markers on the rails) is a Web Animation
   sampled round the ellipse, so it keeps turning on the compositor while React or the page is busy. They all
   share one clock (a reference animation) and one rate: hovering a seat eases the whole system to a stop
   (Fitts: the target stops running away), leaving eases it back. Hidden tabs pause it with everything else. */
import { RING, onEllipse, depthAt } from './geometry.js'
import { reduced } from './motion.js'

export const PERIOD = 120000 // ms a turn: 3°/s
export const SEAT_MAX = 64 // seats are drawn at their front size and scaled by depth
const SAMPLES = 180 // keyframes per turn (every 2°)

// a seat at angle a: centre, scale from the 64px drawing, opacity by depth (disc 36→56, opacity .64→1)
export function seatPose(a) {
  const d = depthAt(a)
  const [x, y] = onEllipse(a, RING.seat)
  const size = 44 + 20 * d
  return { x, y, size, s: size / SEAT_MAX, o: 0.64 + 0.36 * d }
}

export function createOrbit(startMs = 0) {
  const still = reduced()
  const anims = new Set()
  let ref = null
  let rate = still ? 0 : 1
  let ramp = 0

  const ensure = () => {
    if (ref) return ref
    // the system's clock: an empty animation on <html>, so it pauses and resumes with every other animation
    ref = document.documentElement.animate([], { duration: PERIOD, iterations: Infinity })
    ref.currentTime = startMs % PERIOD
    ref.playbackRate = rate
    return ref
  }
  const time = () => Number(ensure().currentTime) || 0
  // how far the system has turned, in degrees (angles fall: the front moves left to right)
  const turned = () => (time() / PERIOD) * 360

  /* Loop keyframes round the orbit for one element: frame(angle) returns its style at that angle.
     Joined to the shared clock, so it is exactly where the system is now. */
  const spin = (el, base, frame, { period = PERIOD } = {}) => {
    ensure()
    const frames = []
    for (let k = 0; k <= SAMPLES; k++) frames.push(frame(base - (360 * k) / SAMPLES))
    const a = el.animate(frames, { duration: period, iterations: Infinity, easing: 'linear' })
    a.currentTime = time() % period
    a.playbackRate = rate
    anims.add(a)
    return { stop: () => { anims.delete(a); a.cancel() } }
  }

  /* Ease the whole system's rate to target (a stop over ~320ms, back up over ~700ms) in a few steps.
     updatePlaybackRate keeps each animation in step on the compositor; setting playbackRate every frame on
     ~30 running animations cost ~120ms a frame (measured), so the ease is 4 steps, each too small to see. */
  const setRate = (target, ms) => {
    if (still) return
    clearTimeout(ramp)
    const from = rate, n = 4
    const step = (k) => {
      const t = k / n
      const e = target < from ? 1 - (1 - t) * (1 - t) : t * t * (3 - 2 * t)
      rate = from + (target - from) * e
      ensure().updatePlaybackRate(rate)
      for (const a of anims) a.updatePlaybackRate(rate)
      if (k < n) ramp = setTimeout(() => step(k + 1), ms / n)
    }
    step(1)
  }

  const dispose = () => { clearTimeout(ramp); for (const a of anims) a.cancel(); anims.clear(); ref?.cancel(); ref = null }
  return { spin, setRate, turned, time, rate: () => rate, still, dispose }
}
