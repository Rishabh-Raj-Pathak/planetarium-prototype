/* The audience room, live (Figma note, website EXTERNAL 6:1774). It holds what everybody is doing and moves the painted
   sprites of bake.js about on one canvas.

   Everyone is in their seat from the first frame: the room is only shown once all of them are painted (Rishabh, Dec 22:
   nobody walks in). Point: heads near the pointer turn to it, and the one under it sits up. Lit: a group's colours come
   up and its hands go up from the stage to the back, 34 ms a row. Ask: a stadium wave, 90 ms a row, with a sweep of
   light on everyone it passes. Everything with mass is a spring, so any of it can be cut short by the next thing. The
   loop runs at full speed only while something moves, at half speed for the odd turn of a head, and stops 20 s after
   the last touch or when the room is off screen. */
import { plan } from './scene.js'
import { clamp } from './theatre.js'

export const Y0 = 440, TALL = 560 // the part of the 1000-tall frame the canvas covers
const REST = 20000, ROWS = 7, FADE = [[0, 0], [0.5, 0.44], [0.8, 0.82], [1, 1]]
const WAVE = 1900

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

export function createRoom(canvas, { reduced, onReady, onFound }) {
  const ctx = canvas.getContext('2d')
  let art = null, workers = [], turn = 0 // turn: which load the art belongs to
  let raf = 0, last = 0, busy = true, on = false, wake = 0
  let lit = null, hits = 0, litAt = 0, near = null, saved = false, wave = 0, waveAll = false
  let mx = 0, my = 0, over = false, under = null

  // ---- the art. It comes in pieces: the empty room, then the people, who are shown together, then the same people lit.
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
    if (was) free(was)
    onReady?.()
    if (over) onFound?.(who(mx, my)) // the pointer was resting there before the room was
  }
  const take = (o, m) => {
    if (m.step === 'stage') {
      const { P } = plan({ x0: o.x0, x1: o.x1 }), fade = ctx.createLinearGradient(0, (860 - Y0) * o.k, 0, TALL * o.k)
      for (const [at, a] of FADE) fade.addColorStop(at, `rgba(0,0,0,${a})`)
      P.forEach((p) => Object.assign(p, { k: p.s / 100, sit: null, lit: null, arms: null, hot: 0, arm: 0, armV: 0, both: 0, bothV: 0, up: 0, upV: 0, look: 0, ph: p.luck * 6.28, side: p.luck < 0.3 ? -1 : 1 }))
      o.art = { ...o, P, fade, rows: Array.from({ length: ROWS }, (_, i) => P.filter((p) => p.row === i && !p.empty)), seats: m.rows, floor: m.floor, maps: [m.floor.map, ...m.rows.map((r) => r.map)], parts: 0 }
    } else o.wait.push(m)
    if (!o.art) return
    const a = o.art, mine = (f) => () => { if (o.turn === turn) f() }
    for (const g of o.wait.splice(0)) {
      a.maps.push(...g.maps)
      for (const b of g.maps) later(mine(() => warm(b)))
      later(mine(() => {
        if (g.step === 'people') {
          for (const i in g.sit) a.P[i].sit = g.sit[i].map((s) => bind(g.maps, s))
          if (++a.parts === o.of) swap(a)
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
    const plain = { mode: o.mode, k: o.k, x0: o.x0, x1: o.x1, of: job.of }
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

  // who is there: a head first, then the shoulders under it, front row first
  const who = (x, y) => {
    under = null
    if (!art) return null
    let body = null
    for (const row of art.rows) {
      for (const p of row) {
        const dx = (x - p.x) / (70 * p.k), dy = (y - (p.y - 108 * p.k)) / (84 * p.k)
        if (dx * dx + dy * dy < 1) return (under = p).who
        const v = (y - p.y) / p.k
        if (!body && Math.abs(x - p.x) < 128 * p.k && v > -30 && v < 330) body = p
      }
    }
    return (under = body)?.who ?? null
  }

  const draw = (now) => {
    const { rows, seats, floor } = art, dt = Math.min(0.033, (now - last) / 1000 || 0.016)
    k = art.k; ox = Math.round(art.v0 * k); oy = Math.round(Y0 * k)
    const wt = wave ? Math.max(0, now - wave) / 1000 : -1 // a frame's time can be a little before the click that started it
    const waving = wt >= 0 && wt < 2.4
    let move = waving
    if (wave && !waving) wave = 0
    flat(); ctx.globalAlpha = 1; ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(floor.map, floor.x - ox, floor.y - oy)
    const ups = Math.min(1, 0.42 + 0.26 * hits)
    for (let i = ROWS - 1; i >= 0; i--) {
      for (const p of rows[i]) {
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
