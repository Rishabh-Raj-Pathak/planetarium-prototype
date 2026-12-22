/* The audience room, live (Figma note, website EXTERNAL 6:1774). It holds what everybody is doing and moves the painted
   sprites of bake.js about on one canvas.

   Walk in: from behind us, down the nearest aisle and along the row to their own seat, faster and faster; seated in 4.2 s.
   Point: heads near the pointer turn to it, and the one under it sits up. Lit: a group's colours come up and its hands
   go up from the stage to the back, 34 ms a row. Ask: a stadium wave, 90 ms a row, with a sweep of light on everyone it
   passes. Everything with mass is a spring, so any of it can be cut short by the next thing. The loop runs at full
   speed only while something moves, at half speed for the odd turn of a head, and stops 20 s after the last touch or
   when the room is off screen. */
import { arrivals, hOf, plan, proj } from './scene.js'
import { clamp, lerp } from './theatre.js'

export const Y0 = 440, TALL = 560 // the part of the 1000-tall frame the canvas covers
const PACE = 1.3, REST = 20000, ROWS = 7, FADE = [[0, 0], [0.5, 0.44], [0.8, 0.82], [1, 1]]
const WAVE = 1900
const out3 = (t) => 1 - (1 - t) ** 3

// where each group's card sits: over the middle of its seats, 74 above the tallest head
export function groupSpots(ids) {
  const { P } = plan()
  return ids.map((id) => {
    const ps = P.filter((p) => p.who === id && p.x > 20 && p.x < 1420)
    return { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, top: Math.round((Math.min(...ps.map((p) => p.y - (250 * p.s) / 100)) - 74) / 2) * 2 }
  })
}

// one step of a damped spring: p[a] is where it is, p[b] how fast it goes
function spring(p, a, b, to, w, z, dt) { p[b] += (w * w * (to - p[a]) - 2 * z * w * p[b]) * dt; p[a] += p[b] * dt }

export function createRoom(canvas, { reduced, onReady, onSeated }) {
  const ctx = canvas.getContext('2d')
  let art = null, workers = [], turn = 0 // turn: which load the art belongs to
  let raf = 0, last = 0, busy = true, on = false, wake = 0
  let t0 = 0, asked = false // when they started to come in; 0 = not yet
  let lit = null, hits = 0, litAt = 0, near = null, saved = false, wave = 0, waveAll = false
  let mx = 0, my = 0, over = false, under = null, seated = false

  // ---- the art. It comes in pieces: the empty room, then the people, then the same people lit.
  const chores = []
  let chore = 0
  const later = (f) => { chores.push(f); if (!chore) chore = setTimeout(next, 0) }
  const next = () => { chore = 0; chores.shift()?.(); if (chores.length && !chore) chore = setTimeout(next, 16) }
  // a picture's first draw is the slow one, so each gets it ahead of time, one a frame, on a pixel that is wiped again
  const warm = (b) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(b, 0, 0, 1, 1); ctx.clearRect(0, 0, 1, 1) }
  const free = (a) => { for (const b of a.maps) b.close?.() }
  const bind = (maps, s) => { s[0] = maps[s[0]]; return s } // a sprite holds its own sheet

  const swap = (a) => {
    const was = art
    art = a
    canvas.width = Math.round((a.v1 - a.v0) * a.k); canvas.height = Math.round(TALL * a.k)
    canvas.style.left = `${a.v0}px`; canvas.style.width = `${a.v1 - a.v0}px`
    seated = false
    if (was) free(was)
    onReady?.()
  }
  const take = (o, m) => {
    if (m.step === 'stage') {
      const { G, P } = plan({ x0: o.x0, x1: o.x1 }), end = arrivals(G, P), fade = ctx.createLinearGradient(0, (860 - Y0) * o.k, 0, TALL * o.k)
      for (const [at, a] of FADE) fade.addColorStop(at, `rgba(0,0,0,${a})`)
      P.forEach((p) => Object.assign(p, { k: p.s / 100, sit: null, lit: null, arms: null, feet: null, hot: 0, arm: 0, armV: 0, both: 0, bothV: 0, up: 0, upV: 0, look: 0, ph: p.luck * 6.28, side: p.luck < 0.3 ? -1 : 1, at: 0, down: 0, R: 0, th2: 0, h: 0, step: 0, rise: 0, front: 0 }))
      o.art = { ...o, G, P, end, fade, rows: Array.from({ length: ROWS }, (_, i) => P.filter((p) => p.row === i && !p.empty)), seats: m.rows, floor: m.floor, maps: [m.floor.map, ...m.rows.map((r) => r.map)], feet: [], parts: 0, full: false }
      if (!art && !reduced) swap(o.art) // the empty room is worth seeing while the people are on their way
    } else o.wait.push(m)
    if (!o.art) return
    const a = o.art, mine = (f) => () => { if (o.turn === turn) f() }
    for (const g of o.wait.splice(0)) {
      const all = [...g.maps, ...(g.upMaps || [])]
      a.maps.push(...all)
      for (const b of all) later(mine(() => warm(b)))
      later(mine(() => {
        if (g.step === 'people') {
          for (const i in g.sit) a.P[i].sit = g.sit[i].map((s) => bind(g.maps, s))
          for (const i in g.up) a.P[i].feet = bind(g.upMaps, g.up[i])
          a.feet.push(...g.upMaps)
          if (++a.parts === o.of) { a.full = true; if (art !== a) swap(a); if (asked && !t0) t0 = performance.now() + 60 }
        } else for (const i in g.hot) { a.P[i].lit = g.hot[i].map((s) => bind(g.maps, s)); a.P[i].arms = g.arms[i].map((s) => bind(g.maps, s)) }
        kick()
      }))
    }
    kick()
  }
  const quit = () => { for (const w of workers) w.terminate(); workers = [] }
  const load = (o) => {
    quit()
    const cores = navigator.hardwareConcurrency || 4, many = typeof Worker === 'function' && typeof OffscreenCanvas === 'function' ? (cores >= 8 ? 3 : cores >= 4 ? 2 : 1) : 0
    const me = ++turn, job = { ...o, turn: me, of: many || 1, wait: [], art: null }
    const plain = { mode: o.mode, k: o.k, x0: o.x0, x1: o.x1, of: job.of, stand: !reduced && (!t0 || performance.now() - t0 < 5000) }
    if (!many) { slowly(job, plain); return }
    // no module workers here, or one that failed: start again without them
    const without = () => { if (me === turn) { quit(); slowly({ ...job, turn: ++turn, of: 1, wait: [], art: null }, { ...plain, of: 1 }) } }
    try {
      for (let part = 0; part < many; part++) {
        const w = new Worker(new URL('./bake.worker.js', import.meta.url), { type: 'module' })
        workers.push(w)
        w.onmessage = ({ data }) => { if (me === turn) take(job, data) }
        w.onerror = without
        w.postMessage({ ...plain, part })
      }
    } catch { without() }
  }
  const slowly = async (job, plain) => {
    const { bake } = await import('./bake.js'), it = bake(plain)
    const go = () => {
      const end = performance.now() + 8
      while (performance.now() < end) {
        if (job.turn !== turn) return
        const { value, done } = it.next()
        if (value) take(job, value)
        if (done) return
      }
      setTimeout(go, 0)
    }
    go()
  }

  // ---- drawing
  let k = 1, ox = 0, oy = 0
  const flat = () => ctx.setTransform(1, 0, 0, 1, 0, 0)
  const put = (s, dy) => ctx.drawImage(s[0], s[1], s[2], s[3], s[4], s[5] - ox, s[6] - oy + dy, s[3], s[4])
  // a sprite turned by `a` round a point (px, py in canvas pixels) and moved by dx, dy
  const spun = (s, a, px, py, dx, dy) => {
    const c = Math.cos(a), n = Math.sin(a)
    ctx.setTransform(c, n, -n, c, px - ox + dx, py - oy + dy)
    ctx.drawImage(s[0], s[1], s[2], s[3], s[4], s[5] - px, s[6] - py, s[3], s[4])
    flat()
  }
  const head = (s, p, dy) => {
    if (Math.abs(p.look) > 0.004) spun(s, p.look * 0.2, p.x * k, (p.y - 26 * p.k) * k, p.look * 26 * p.k * k, dy)
    else put(s, dy)
  }
  const sitter = (p, now) => {
    if (!p.sit) return
    const dy = -p.up * p.k * k, hot = p.lit && p.hot > 0.01 ? Math.min(1, p.hot) : 0, cold = hot < 0.985
    // body plain then lit, and only then the head: half lit, a collar must not show through the hair in front of it
    if (cold) put(p.sit[0], dy)
    if (hot) { ctx.globalAlpha = hot; put(p.lit[0], dy); ctx.globalAlpha = 1 }
    if (cold) head(p.sit[1], p, dy)
    if (hot) { ctx.globalAlpha = hot; head(p.lit[1], p, dy); ctx.globalAlpha = 1 }
    if (!p.arms) return
    for (const f of [1, -1]) {
      const a = f === p.side ? p.arm : p.both
      if (a < 0.02) continue
      const lean = f * ((1 - Math.min(1, a)) * 0.5 + (reduced ? 0 : Math.sin(now * 0.0032 + p.ph) * 0.028 * a))
      spun(p.arms[f > 0 ? 0 : 1], lean, (p.x + f * 105 * p.k) * k, (p.y + 90 * p.k) * k, 0, dy + (1 - a) * 330 * p.k * k)
    }
  }
  const q = { x: 0, y: 0, s: 0 }
  const stander = (p) => {
    const G = art.G, s = p.feet
    if (!s) return
    let at, sway = 0, off
    if (p.at === 3) { at = proj(G, p.R, p.th, p.h); off = (290 * at.s * out3(p.down)) / 100 } else {
      at = proj(G, p.R, p.th2, p.h)
      const w = Math.sin(p.step * 6.4)
      sway = w * 0.02; off = (-Math.abs(w) * 7 * at.s) / 100 + p.rise * (G.H - at.y + (260 * at.s) / 100)
    }
    q.x = at.x * k - ox; q.y = (at.y + off) * k - oy; q.s = ((at.s / 100) * k) / s[7]
    const c = Math.cos(sway) * q.s, n = Math.sin(sway) * q.s
    ctx.setTransform(c, n, -n, c, q.x, q.y)
    ctx.drawImage(s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[3], s[4])
    flat()
  }

  // where someone is on their way in: 0 not here yet, 1 in the aisle, 2 along the row, 3 sitting down, 4 seated
  const walk = (p, t) => {
    const e = t - p.go, R = art.G.rows[p.row].R
    if (e <= 0) { p.at = 0; return }
    if (e < p.dur) {
      const d = (1 - (1 - e / p.dur) ** 1.25) * (p.d1 + p.d2), aisle = d < p.d1
      p.at = aisle ? 1 : 2
      p.R = aisle ? p.from - d : R; p.th2 = aisle ? p.via : lerp(p.via, p.th, (d - p.d1) / (p.d2 || 1))
      p.h = hOf(p.R) - 2.9; p.step = e; p.rise = 1 - out3(clamp(e / 0.6))
      if (aisle) { let i = 0; if (p.R < art.G.rows[0].R) { while (i < 6 && art.G.rows[i + 1].R > p.R) i++; i = Math.min(6, i + 1) } p.front = i }
      return
    }
    const s = (e - p.dur) / 0.46
    if (s < 1) { p.at = 3; p.down = clamp(s); p.R = R; p.h = hOf(R) - 2.9; return }
    if (p.at === 3) p.upV = -190 // the weight arrives: the seat gives a little and comes back
    p.at = 4
  }

  // who is there: a head first, then the shoulders under it, front row first
  const who = (x, y) => {
    under = null
    if (!art || (!reduced && !t0)) return null
    let body = null
    for (const row of art.rows) {
      for (const p of row) {
        if (p.at !== 4) continue
        const dx = (x - p.x) / (70 * p.k), dy = (y - (p.y - 108 * p.k)) / (84 * p.k)
        if (dx * dx + dy * dy < 1) return (under = p).who
        const v = (y - p.y) / p.k
        if (!body && Math.abs(x - p.x) < 128 * p.k && v > -30 && v < 330) body = p
      }
    }
    return (under = body)?.who ?? null
  }

  const draw = (now) => {
    const { P, rows, seats, floor } = art, dt = Math.min(0.033, (now - last) / 1000 || 0.016)
    k = art.k; ox = Math.round(art.v0 * k); oy = Math.round(Y0 * k)
    const t = reduced ? 1e6 : t0 ? ((now - t0) / 1000) * PACE : 0, wt = wave ? (now - wave) / 1000 : -1
    const waving = wt >= 0 && wt < 2.4, coming = t < art.end + 1
    let move = coming && t > 0 || waving
    if (wave && !waving) wave = 0
    flat(); ctx.globalAlpha = 1; ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(floor.map, floor.x - ox, floor.y - oy)
    if (coming) for (const p of P) { if (!p.empty) walk(p, t) } else if (!seated && art.full) {
      seated = true
      for (const p of P) { p.at = 4; p.feet = null }
      for (const b of art.feet.splice(0)) { b.close?.(); art.maps.splice(art.maps.indexOf(b), 1) } // nobody is on their feet again
      if (over) onSeated?.(who(mx, my))
    }
    const ups = Math.min(1, 0.42 + 0.26 * hits)
    for (let i = ROWS - 1; i >= 0; i--) {
      for (const p of rows[i]) {
        if (p.at !== 4) { if (p.at > 1) stander(p); continue }
        const e = waving ? wt - (6 - i) * 0.09 - Math.abs(p.th) * 0.25 : -1, crest = e > 0 && e < 0.62 // the top of the wave is here
        const mine = lit === p.who, peek = !mine && near === p.who
        const jump = crest && (mine || waveAll)
        const hot = mine || jump ? 1 : peek ? 0.9 : crest ? 0.3 : 0
        const arm = jump || (mine && !saved && p.luck < ups && now - litAt >= (6 - i) * 34 + p.luck * 160) ? 1 : 0
        if (reduced) { p.hot = hot; p.arm = mine && !saved && p.luck < ups ? 1 : 0; p.up = p.both = p.look = 0; sitter(p, now); continue }
        p.hot += (hot - p.hot) * Math.min(1, dt * 12)
        spring(p, 'arm', 'armV', arm, arm ? 13.6 : 17.4, arm ? 0.8 : 1, dt)
        spring(p, 'both', 'bothV', jump ? 1 : 0, 15, 0.85, dt)
        spring(p, 'up', 'upV', jump ? 108 : p === under ? 16 : 0, 15, 0.82, dt)
        let look = p.luck > 0.6 ? Math.sin(now * 0.0004 + p.ph) * 0.05 : 0
        if (over) { const dx = mx - p.x, d = Math.hypot(dx, my - (p.y - 110 * p.k)); if (d < 260) look += clamp(dx / 90, -1, 1) * (1 - d / 260) ** 1.2 * 0.85 }
        p.look += (look - p.look) * Math.min(1, dt * 7)
        if ((mine && !saved) || Math.abs(p.armV) + Math.abs(p.upV) * 0.01 + Math.abs(p.bothV) > 0.01 || Math.abs(hot - p.hot) > 0.01 || Math.abs(look - p.look) > 0.01) move = true
        sitter(p, now)
      }
      ctx.drawImage(seats[i].map, seats[i].x - ox, seats[i].y - oy)
      // whoever is still in the aisle beside this row is nearer to us than it is, and behind the next one
      if (coming) for (const p of P) if (p.at === 1 && !p.empty && p.front === i) stander(p)
    }
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = art.fade
    ctx.fillRect(0, (860 - Y0) * k, canvas.width, (TALL - 860 + Y0) * k)
    ctx.globalCompositeOperation = 'source-over'
    return move
  }
  const frame = (now) => {
    raf = 0
    if (!art) return
    if (busy || now - last > 30) { busy = draw(now); last = now }
    if (on && !reduced && (busy || now - wake < REST)) raf = requestAnimationFrame(frame)
  }
  const kick = () => {
    wake = performance.now(); busy = true
    if (!art || raf) return
    if (on) raf = requestAnimationFrame(frame)
    else draw(wake)
  }

  return {
    load: (o) => load(o),
    show: (v) => { on = v; if (v) kick(); else { cancelAnimationFrame(raf); raf = 0 } },
    // the room fills up, the first time it is seen
    enter: () => { if (asked) return; asked = true; if (art?.full) t0 = performance.now(); kick() },
    set: (n) => {
      const id = n.lit?.id ?? null
      if (id !== lit) { litAt = performance.now(); lit = id }
      hits = n.hits; near = n.near; saved = n.saved; kick()
    },
    wave: () => { if (reduced) return 0; wave = performance.now(); waveAll = !lit; kick(); return WAVE },
    point: (x, y, v) => { mx = x; my = y; over = v; if (!v) under = null; kick() },
    who,
    stop: () => { turn++; quit(); clearTimeout(chore); chores.length = 0; cancelAnimationFrame(raf); on = false; if (art) free(art); art = null },
  }
}
