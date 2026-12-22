import { clamp } from '../../homepage/util.js'

/* The curtain in "How it's built" (Figma 47:4474 light, 47:7761 dark): a real sheet of cloth.

   The pleats are Figma's own, 58 soft strips baked once into a texture, so at rest the picture is the frame. What moves
   them is a small cloth simulation (a damped wave on a 150 by 20 grid, hung from the top): anything that touches the
   curtain bends the pleats around it and the bend runs outward and dies. Colour that people send in is carried up the
   folds on the same grid. The graphics card only looks the pleats up through that grid, so a frame costs three texture reads. */

export const W = 1200, H = 600
const NX = 150, NY = 20
const BLUE = 0x2e8df7, CYAN = 0x3fd3f0, LAV = 0xc3b5ff, VIO = 0x7b61ff
// [x, width, colour, alpha %, fades out at % of the height, blur], x from the card's left edge
const PLEATS = [
  [-6, 28, BLUE, 35.4, 50.7, 10], [20, 14, CYAN, 30.7, 71.3, 10], [34, 12, LAV, 31.8, 71.9, 4], [46, 22, BLUE, 33.9, 54.4, 10],
  [68, 18, LAV, 30.9, 58.5, 8], [86, 20, BLUE, 29.8, 50.8, 8], [108, 32, VIO, 27.8, 60.3, 12], [158, 14, CYAN, 27.9, 54.1, 8],
  [172, 16, VIO, 25.1, 70.6, 10], [188, 26, CYAN, 25.7, 53.5, 8], [214, 36, BLUE, 25.9, 64.2, 12], [258, 8, VIO, 28, 60.7, 4],
  [266, 8, VIO, 24.2, 53.6, 8], [272, 28, CYAN, 24.2, 57.9, 6], [300, 20, BLUE, 24.9, 45.7, 12], [320, 40, LAV, 20.6, 58.3, 10],
  [360, 28, BLUE, 22.5, 61.1, 4], [388, 24, BLUE, 16.3, 71.6, 12], [412, 8, BLUE, 16, 45, 10], [422, 34, VIO, 21.3, 53.8, 12],
  [456, 26, VIO, 15.5, 52.6, 8], [480, 18, BLUE, 18.8, 52.8, 8], [500, 18, VIO, 17.5, 63.9, 4], [516, 40, CYAN, 17.1, 71.4, 8],
  [558, 14, BLUE, 10.8, 66, 12], [572, 36, VIO, 15.4, 54.2, 12], [606, 20, BLUE, 10.6, 67.5, 6], [632, 22, VIO, 9.9, 47, 4],
  [654, 28, LAV, 12.5, 54.3, 4], [684, 38, LAV, 19.2, 65.3, 8], [722, 46, VIO, 20.7, 67, 8], [782, 28, LAV, 21.7, 47.5, 12],
  [810, 8, CYAN, 17, 65.7, 10], [818, 20, VIO, 19.5, 45.4, 6], [838, 36, CYAN, 18, 54.6, 8], [874, 34, VIO, 24.6, 56, 10],
  [908, 36, VIO, 23.5, 66.8, 4], [956, 14, BLUE, 27.1, 53.7, 8], [970, 28, LAV, 23.8, 68.3, 6], [1008, 14, BLUE, 27.4, 69.4, 12],
  [1022, 42, LAV, 24.3, 64.7, 10], [1064, 28, BLUE, 28.2, 47.9, 10], [1092, 10, BLUE, 26.9, 66.7, 10], [1112, 28, CYAN, 29.4, 60.7, 4],
  [1140, 18, LAV, 36, 71.2, 4], [1170, 46, BLUE, 34.9, 47, 4],
]
const SLITS = [432, 186, 382, 370, 204]
const NIGHT = { [BLUE]: 0xc4dffd, [CYAN]: 0xc9f3fb, [LAV]: 0xeeeaff, [VIO]: 0xdad3ff }
const rgb = (c) => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]

// the pleats, laid over each other the way Figma does, into one premultiplied strip map
const MW = 1200, MH = 128
function bake(dark) {
  const px = new Float32Array(MW * MH * 4)
  const over = (i, c, a) => { const k = 1 - a; px[i] = c[0] * a + px[i] * k; px[i + 1] = c[1] * a + px[i + 1] * k; px[i + 2] = c[2] * a + px[i + 2] * k; px[i + 3] = a + px[i + 3] * k }
  const erf = (x) => { const t = 1 / (1 + 0.47047 * Math.abs(x)), y = 1 - (0.3480242 * t - 0.0958798 * t * t + 0.7478556 * t ** 3) * Math.exp(-x * x); return x < 0 ? -y : y }
  const strip = (x, w, c, a, end, blur, soft) => {
    const sig = Math.max(0.6, blur / 2), r = sig * 2.6, A = clamp(Math.floor(x - r), 0, MW), B = clamp(Math.ceil(x + w + r), 0, MW)
    for (let i = A; i < B; i++) {
      const m = i + 0.5, e = soft ? 0.5 * (erf((m - x) / (sig * 1.4142)) - erf((m - x - w) / (sig * 1.4142))) : m > x && m < x + w ? 1 : 0
      if (e < 0.002) continue
      for (let j = 0; j < MH; j++) { const f = 1 - (j + 0.5) / MH / end; if (f <= 0) break; over((j * MW + i) * 4, c, a * e * f) }
    }
  }
  for (const [x, w, c, a, end, blur] of PLEATS) strip(x, w, rgb(dark ? NIGHT[c] : c), (a / 100) * (dark ? 0.214 : 1), (end / 100) * (dark ? 0.86 : 1), blur, true)
  for (const x of SLITS) strip(x, 2, [1, 1, 1], dark ? 0.3 : 0.9, dark ? 0.3 : 0.34, 0, false)
  return px
}

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D pleats, cloth;
uniform vec2 res; uniform vec3 cam; uniform float dark; uniform vec4 slit;
uniform vec4 bandA[3]; uniform vec4 bandB[3]; uniform vec4 bandC[3];
out vec4 o;
float hash(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 f = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec2 w = cam.xy + f / cam.z;                                  // where this pixel is on the card
  vec2 uv = w / vec2(${W}., ${H}.);
  vec2 g = vec2(uv.x * ${NX - 1}. / ${NX}. + .5 / ${NX}., uv.y * ${NY - 1}. / ${NY}. + .5 / ${NY}.);
  vec4 c = texture(cloth, g);
  float q = w.x - slit.x, part = slit.y * smoothstep(slit.z + 26., slit.z - 26., w.y) * exp(-abs(q) / 54.);
  float d = c.r + part * 11. * clamp(q / 3., -1., 1.);
  float e = 6. / ${W}.;
  float squeeze = (texture(cloth, g - vec2(e, 0.)).r - texture(cloth, g + vec2(e, 0.)).r) / 12. + part * .16;
  vec4 s = texture(pleats, vec2((w.x - d) / ${W}., uv.y));
  float gain = clamp(1. + squeeze * 2.4, .35, 1.9);              // cloth pushed together is deeper, stretched cloth is thinner
  s *= gain; s.a = min(s.a, 1.);
  vec3 bg = dark > .5
    ? mix(mix(vec3(.0863, .0863, .1059), vec3(.0706, .0706, .0784), clamp(uv.y / .56, 0., 1.)), vec3(.0627, .0627, .0667), clamp((uv.y - .56) / .44, 0., 1.))
    : mix(mix(vec3(.9412, .9333, 1.), vec3(.9804, .9804, .9961), clamp(uv.y / .6, 0., 1.)), vec3(.9882, .9882, 1.), clamp((uv.y - .6) / .4, 0., 1.));
  vec3 col = bg * (1. - s.a) + s.rgb;
  // each audience's colour, soaking into the folds above it
  float fold = clamp(.72 + s.a * (dark > .5 ? 3.4 : .9), 0., 1.25);
  for (int i = 0; i < 3; i++) {
    vec4 A = bandA[i], B = bandB[i];                             // centre, half width at the top, at the bottom, blur | y from, y to, strength at the top, in the middle (the last one, at the bottom, rides with the colour)
    float t = (w.y - B.x) / (B.y - B.x);
    float hw = mix(A.y, A.z, clamp(t, 0., 1.));
    float a = t < .55 ? mix(B.z, B.w, clamp(t, 0., 1.) / .55) : mix(B.w, bandC[i].a, clamp((t - .55) / .45, 0., 1.));
    a *= smoothstep(hw + A.w, hw - A.w, abs(w.x - d * .8 - A.x)) * smoothstep(B.y + 14., B.y - 10., w.y);
    col = mix(col, bandC[i].rgb, clamp(a * mix(1., fold, .6), 0., 1.));
  }
  // colour on its way up the cloth, and light catching the leading side of a moving fold
  vec3 dye = max(c.gba, 0.); float da = clamp(max(dye.r, max(dye.g, dye.b)), 0., 1.);
  float cloth01 = smoothstep(.78, .1, uv.y);
  if (dark > .5) { col += dye * (.12 + s.a * 11.) * cloth01; col += max(squeeze, 0.) * .16 * cloth01; }
  else { col = mix(col, dye / max(da, .001), da * cloth01 * (.35 + s.a * 1.7)); col = mix(col, vec3(1.), clamp(-squeeze * 1.5, 0., .5) * cloth01); }
  // the calm behind the steps
  float h = uv.x < .36 ? mix(.94, .9, uv.x / .36) : mix(.9, 0., clamp((uv.x - .36) / .2, 0., 1.));
  h *= cam.z > 0. ? slit.w : 1.;
  col = mix(col, dark > .5 ? vec3(.0706, .0706, .0784) : vec3(.9804, .9804, .9961), h);
  o = vec4(col + (hash(gl_FragCoord.xy) - .5) / 255., 1.);
}`

// `bands`: three { x, top, bot, blur, y0, y1, a0, a1, a2, c }. `cam`: { x, y, k } = the card point at the canvas's top left, and its scale
export function createCurtain(canvas, { dark }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram()
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('curtain:', gl.getProgramInfoLog(pr)); return null }
  gl.useProgram(pr)
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = (n) => gl.getUniformLocation(pr, n)
  const u = { res: U('res'), cam: U('cam'), dark: U('dark'), slit: U('slit'), A: U('bandA'), B: U('bandB'), C: U('bandC') }
  gl.uniform1i(U('pleats'), 0); gl.uniform1i(U('cloth'), 1)
  const tex = (unit, w, h, data) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, data)
    return t
  }
  const out = new Float32Array(NX * NY * 4)
  const textures = [tex(0, MW, MH, bake(dark)), tex(1, NX, NY, out)]
  gl.uniform1f(u.dark, dark ? 1 : 0)

  // ---- the cloth ----
  const N = NX * NY, d = new Float32Array(N), v = new Float32Array(N)
  let dye = new Float32Array(N * 3), dye2 = new Float32Array(N * 3)
  const hx = W / (NX - 1), hy = H / (NY - 1), CX = (250 / hx) ** 2, CY = (190 / hy) ** 2
  const hold = Float32Array.from({ length: NY }, (_, j) => 5 + 90 * (1 - j / (NY - 1)) ** 4)  // stiff where it hangs, loose at the hem
  const sub = 1 / 120
  let acc = 0, T = Math.random() * 40
  const A = new Float32Array(12), B = new Float32Array(12), C = new Float32Array(12)

  const step = (breeze) => {
    T += sub
    for (let j = 1; j < NY; j++) {
      const y = j / (NY - 1), last = j === NY - 1, amp = breeze * y * y
      for (let i = 0; i < NX; i++) {
        const n = j * NX + i, c = d[n]
        const l = i ? d[n - 1] : c, r = i < NX - 1 ? d[n + 1] : c, up = d[n - NX], dn = last ? c : d[n + NX]
        // a slow draught: three long waves that never line up
        const x = i * hx, wind = amp * (Math.sin(x * 0.0062 - T * 0.62 + y * 1.4) * 18 + Math.sin(x * 0.0171 + T * 0.93 + y * 0.8) * 11 + Math.sin(x * 0.031 - T * 1.31) * 5)
        v[n] += (CX * (l + r - 2 * c) + CY * (up + dn - 2 * c) - hold[j] * c - 2.1 * v[n] + wind) * sub
      }
    }
    for (let n = NX; n < N; n++) d[n] += v[n] * sub
  }
  const drift = (dt) => {
    const rise = (130 / hy) * dt, keep = Math.exp(-dt * 1.15), sx = 2.4 * dt
    for (let j = 0; j < NY; j++) {
      const from = j + rise, a = Math.min(NY - 1, Math.floor(from)), b = Math.min(NY - 1, a + 1), f = from - Math.floor(from)
      for (let i = 0; i < NX; i++) {
        const il = i ? i - 1 : 0, ir = i < NX - 1 ? i + 1 : i
        for (let k = 0; k < 3; k++) {
          const at = (q) => dye[(a * NX + q) * 3 + k] * (1 - f) + (from >= NY - 1 ? 0 : dye[(b * NX + q) * 3 + k] * f)
          const m = at(i)
          dye2[(j * NX + i) * 3 + k] = (m + (at(il) + at(ir) - 2 * m) * sx) * keep
        }
      }
    }
    const t = dye; dye = dye2; dye2 = t
  }

  return {
    // something meets the cloth at (x, y): the pleats open around it and the bend runs outward
    touch(x, y, power = 1, wide = 46) {
      for (let j = 1; j < NY; j++) {
        const q = (j * hy - y) / 90, ey = Math.exp(-q * q)
        if (ey < 0.02) continue
        for (let i = 0; i < NX; i++) { const p = (i * hx - x) / wide; if (Math.abs(p) < 3) v[j * NX + i] += power * 150 * p * Math.exp(-p * p) * ey }
      }
    },
    // something moves past it at speed vx (px a second) and drags it along
    brush(x, y, vx, wide = 60, tall = 110) {
      for (let j = 1; j < NY; j++) {
        const q = (j * hy - y) / tall, ey = Math.exp(-q * q)
        if (ey < 0.02) continue
        for (let i = 0; i < NX; i++) { const p = (i * hx - x) / wide; if (Math.abs(p) < 3) v[j * NX + i] += vx * Math.exp(-p * p) * ey }
      }
    },
    // colour going in
    ink(x, y, c, amount, wide = 22, tall = 34) {
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const p = (i * hx - x) / wide, q = (j * hy - y) / tall, e = p * p + q * q
        if (e < 7) { const g = amount * Math.exp(-e), n = (j * NX + i) * 3; dye[n] += c[0] * g; dye[n + 1] += c[1] * g; dye[n + 2] += c[2] * g }
      }
    },
    draw({ dt, breeze = 1, cam, bands, slit, haze = 1 }) {
      if (dt > 0) { acc = Math.min(acc + dt, 0.05); while (acc >= sub) { step(breeze); acc -= sub } drift(Math.min(dt, 0.05)) }
      for (let n = 0; n < N; n++) { out[n * 4] = d[n]; out[n * 4 + 1] = dye[n * 3]; out[n * 4 + 2] = dye[n * 3 + 1]; out[n * 4 + 3] = dye[n * 3 + 2] }
      gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RGBA, gl.FLOAT, out)
      bands.forEach((b, i) => { A.set([b.x, b.top, b.bot, b.blur], i * 4); B.set([b.y0, b.y1, b.a0, b.a1], i * 4); C.set([...b.c, b.a2], i * 4) })
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform3f(u.cam, cam.x, cam.y, cam.k)
      gl.uniform4f(u.slit, slit.x, slit.open, slit.y, haze); gl.uniform4fv(u.A, A); gl.uniform4fv(u.B, B); gl.uniform4fv(u.C, C)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    stop() { textures.forEach((t) => gl.deleteTexture(t)); gl.deleteBuffer(buf); gl.deleteProgram(pr) },
  }
}
