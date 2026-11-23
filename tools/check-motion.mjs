// Motion guard: fails when something that made this prototype lag (Nov 22 2026) comes back.
// Runs before `npm run build` and (warn-only) before `npm run dev`.  node tools/check-motion.mjs [--warn]
//
// What it catches, and why:
//  1. An SVG with feGaussianBlur used in the UI. Chrome re-runs the blur every time the area under it
//     repaints (hover, tick, step change). Bake it: `node tools/bake-svg.mjs` (or any 2x WebP export).
//  2. backdrop-filter / backdrop-blur. A live blur re-runs every frame anything on screen moves.
//     Bake the blurred backdrop into a bitmap instead (see stage-glass.webp in Stage.jsx).
//  3. var() inside @keyframes. Chrome can't hand those animations to the compositor, so they
//     run on the main thread and recalc style every frame.
//  4. filter / box-shadow / layout properties animated in @keyframes or transitions. They repaint
//     every frame; animate transform and opacity only (animation.md §10).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const warnOnly = process.argv.includes('--warn')
const problems = []
const walk = (d, out = []) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p, out) : out.push(p) } return out }
const src = walk(path.join(root, 'src')).filter((f) => /\.(jsx?|css)$/.test(f))
const rel = (f) => path.relative(root, f).replace(/\\/g, '/')
const lineOf = (text, i) => text.slice(0, i).split('\n').length
const stripComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/.*$/gm, (m, a) => a + ' '.repeat(m.length - a.length))

for (const f of src) {
  const raw = fs.readFileSync(f, 'utf8')
  const t = stripComments(raw)
  // 1. blurred SVGs referenced from code
  for (const m of t.matchAll(/['"`(](\/figma\/[\w/.${}-]+\.svg)/g)) {
    const files = m[1].includes('${') ? [1, 2, 3].map((n) => m[1].replace(/\$\{\w+\}/, n)) : [m[1]]
    for (const s of files) {
      const p = path.join(root, 'public', s)
      if (fs.existsSync(p) && fs.readFileSync(p, 'utf8').includes('feGaussianBlur')) problems.push(`${rel(f)}:${lineOf(t, m.index)} uses ${s}, an SVG with feGaussianBlur. Use a baked .webp.`)
    }
  }
  // 2. live backdrop blur
  for (const m of t.matchAll(/backdrop-blur|backdrop-filter|backdropFilter/g)) problems.push(`${rel(f)}:${lineOf(t, m.index)} live backdrop blur. Bake the blurred backdrop into a bitmap.`)
  if (f.endsWith('.css')) {
    // 3 + 4. keyframes
    for (const m of t.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?\})\s*\}/g)) {
      if (/var\(/.test(m[2])) problems.push(`${rel(f)}:${lineOf(t, m.index)} @keyframes ${m[1]} uses var(): runs on the main thread.`)
      const bad = m[2].match(/\b(filter|box-shadow|width|height|top|left|right|bottom|margin[\w-]*|padding[\w-]*)\s*:/)
      if (bad) problems.push(`${rel(f)}:${lineOf(t, m.index)} @keyframes ${m[1]} animates ${bad[1]}: repaints every frame. Use transform/opacity.`)
    }
    for (const m of t.matchAll(/transition\s*:([^;]+);/g)) {
      const bad = m[1].match(/\b(filter|box-shadow|all)\b/)
      if (bad) problems.push(`${rel(f)}:${lineOf(t, m.index)} transition on ${bad[1]}: repaints every frame.`)
    }
  }
}

if (problems.length) {
  console.log(`\nMotion check: ${problems.length} problem(s) that cause lag\n` + problems.map((p) => '  - ' + p).join('\n') + '\n')
  if (!warnOnly) process.exit(1)
} else console.log('Motion check: ok')
