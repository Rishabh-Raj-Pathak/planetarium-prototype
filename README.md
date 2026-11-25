# Planetarium prototype

Vite + React + Tailwind CSS. Front-end build of the "Running a study" flow from Figma
(file j9h7YayoqfWXmBG8ajtVg3, page "Study test (explorations)").

Deployed on Vercel (Vite preset): `npm run build`, output `dist`.

```
npm install
npm run dev
```

Flow: Home (landing page, website Figma 4niVRUV3fHhFLSLKdkE3Nt 77:643: send → Setup, Sign in → Start) → Start (chat box) → Who → Ask → Size → Running → the study (Overview / Data / Follow-ups / Report).
Every screen on the Figma "Study test" page (3087:34640) is in: the happy path, Picking who reacts (8 states),
Building your own group (4), When setup goes wrong (7), the study tabs and Follow-ups (6).
**Screen index:** Shift+? lists them all like the Figma cover; click one to open it in that state.
Front-end only: no backend. All state lives in the client (`src/App.jsx`).
- Start: type what to test, attach or drop an image, pick the test type, press Enter or Send.
- Setup: tick groups / questions, switch depth and options, Continue; click a done step on the stepper to go back.
- Running counts answers in (about 4 s), then opens Results, which is pre-rendered in the background.
- Review shortcuts: Shift+H opens Home, Shift+1…4 jumps to Start / Setup / Running / Results, Shift+R starts over.

`src/figma/*` is converted from Figma (`tools/figma2jsx.py`), `src/components/*` is hand-built from Figma values.

## Logo study run (`/logo-flow`)

Its own page, not part of the landing flow (alias `/logo-setup`; `vercel.json` rewrites both to the SPA).
"While the study runs" from Figma section 3710:13321 on the Study test page, with the dev handoff 3827:13952:
the logo as a planet, one seat per group, the step ring on the floor, a live card and one quote at a time.
It plays the run compressed to ~27s (seats fill, first feelings, brand moons, trust levels, write-up), then opens
Results with the headline. Overview in the sidebar leaves the page while it keeps running (run badge, ready toast).

- `src/logo-flow/study.js`: the template's data in one object (logo, groups with faces, questions, counts per beat).
  Swap the logo or the groups and the stage follows. Review links: `?t=16000` (start 16s in), `?state=long`
  (If it runs long), `?view=overview`, `?groups=8` or `?groups=16` (11 seats + a +N seat), `?logo=<url>&disc=light`.
- `geometry.js` (rings, seats by depth, step ring, levels, moon orbits), `timeline.js` (the run as timed events;
  the state at any moment is the events so far, so leaving and coming back just works), `RunStage.jsx`.
- Motion is transform and opacity only: ring fills are two rotating half rings, levels rise as layers clipped at
  their own footprint, the dotted step ring brightens in fading stretches. Results is built hidden under the stage
  after the headline types, so it opens at once. Faces are Person/Face variants baked to 128px WebP.
- The stage is alive (Nov 25, Rishabh: "make it look like a simulation is going on"), each motion with a reason:
  the groups orbit their logo at 3°/s like the landing page's audiences (`orbit.js`: Web Animations sampled round
  the ellipse, one shared clock, so it keeps turning while React works); a ripple runs across the floor when a new
  question goes out; a seat nods as its answer lands; a spark runs the step ring to where progress is while answers
  arrive (none when nothing lands); moons sway on their orbits; markers ride the outer rail; the sky is the landing
  page's star engine (`homeStars.js`). Hover a seat: the system eases to a stop and says who they are and how far.
  Rate changes use `updatePlaybackRate` in 4 steps: setting `playbackRate` every frame on ~30 running animations
  cost ~120ms a frame.

## Landing page: "What you get back"

Two layouts behind the reviewers' switch (top right of the section, remembered per browser as `pl-layout-wyb`).
Figma: section "What you get back" (309:2) on the website file, one row per layout.

- **Layout 1, "Hand it over"** (`WybHandOver.jsx`, `wybHandover.js`, `wyb-handover.css`; default). The four live
  studies, all run for Washed (getwashedaway.com). Desktop pins the section and the scroll plays three beats: the real
  creative in front of a soft product Overview; live quotes pin onto the parts they bite, with a highlighter swipe; the
  creative tucks into the dashboard's subject chip, the pins fly into its face pile, the blur lifts and the call, the
  alt-look donut and "Do this first" land. Tabs (creative thumbnails) replay the story for another study, the new
  creative growing out of its tab. Phones, short screens and reduced motion play it once on a clock (reduced: end state).
- The blur is three copies cross-faded with `plus-lighter`: the live dashboard and two baked blurs
  (`public/home/wyb/dash-<id>-soft|mid.webp`). Live CSS blur on two DOM copies cost ~20% of frames. **After changing the
  dashboard's copy or look, re-bake:** run the dev server, then `node tools/bake-wyb.mjs http://localhost:5173/`.
- Every move starts from where the thing is (computed style read once per beat, all reads before all writes; one read
  after each write cost a 100 ms frame) and ends written to style. AMD iGPU, 1440×900: 60 fps p95 through every beat
  once warm; the very first beat in a fresh browser still pays the GPU warm-up.
- **Layout 2, "One window"** (`WhatYouGetBack.jsx`, Figma 298:2): the earlier four-studies window with the people matrix.

## Large screens

- The study card, setup stage and start screen are fluid from 1100 to ~2300 CSS px. Overview, Data and Report were exported
  from Figma at 1042 wide; their fixed widths were made fluid by measuring at 1280 (`tools/apply_fluid.py`: a width equal to
  its column parent becomes `w-full`, fixed children filling a row become proportional `flex-[w_1_0]`). Charts whose marks sit
  at absolute px keep a fixed track (Data "All questions": label column stretches, the 480 track stays).
- The Report reading column caps at 1320 and centres; its contents rail is sticky.
- Past 2300 px `useAppZoom` applies CSS zoom in steps (1.25, then 1.5 at 2880) so the layout doesn't become islands on a huge
  canvas. `--app-vh` replaces `100vh` inside the app; canvases multiply their DPR by the zoom so pixels stay crisp.
- Converted pages: `tools/figma2jsx.py` then `tools/extract_body.py` keeps only the body under the tabs.
- Tab bodies are memoized and pre-mounted in idle time after the study opens: a tab switch only flips `hidden` (~1 frame).

## Keeping motion smooth

The prototype lagged badly until Nov 22 2026 (3 fps entering Setup, 60–130 ms stalls on every click).
None of it was React: it was the browser re-rendering expensive pixels. `npm run build` now runs
`tools/check-motion.mjs` and fails if any of these come back (`npm run dev` warns):

| Cause | What it cost | What we do instead |
| --- | --- | --- |
| Figma SVG exports with `feGaussianBlur` (every glow) | the blur re-ran whenever anything above it repainted: hover, tick, step change, fade | bake them to WebP: `npm run bake:svg`, then use the `.webp` |
| `backdrop-filter: blur(20px)` on the stage window | a full-window blur every frame anything on screen moved | `stage-glass.webp`: the stage backdrop blurred once, shown inside the window |
| `var()` inside `@keyframes` (twinkles, stars) | animations fell back to the main thread, style recalc every frame | fixed-value keyframes |
| one animated layer per twinkling pixel (~170 layers) | GPU memory and compositing on every frame | 6 group layers per sky that fade as a group and refill while invisible (`mountTwinkle`) |
| the panel pixel pattern as a 4,000-path SVG | ~250 ms of GPU raster on entering Setup | drawn once on a canvas at device resolution (`PixelCanvas`, data from `tools/panel_pixels.py`) |
| light sweeps done with `mask-image` over a moving gradient | the mask re-composited every frame | 3 clipped windows sliding as transforms, bright copy counter-sliding (`PixelSweep`, WAAPI) |
| `filter: brightness()` hovers, `offset-path` comet | repaint per frame / main-thread animation | an opacity sheen (`.pl-btn::after`), the comet pre-sampled into transform keyframes |
| counters re-rendering React 60×/s | main-thread work during motion | `useCountUp` writes the number straight to the DOM |

Rules (from `animation.md`): animate only `transform` and `opacity`; curves come from the tokens in
`index.css` (`--ease-ui` for chrome, `--ease-out` for entrances, `--ease-accel` for exits); exits are
their own shorter move (screens 160 ms, steps 140 ms) and the next entrance starts 60 ms later; static
decoration sits on its own layer (`.pl-static`) so content changes never re-raster it; ambient loops pause
in hidden tabs; reduced motion shows the end state.

Measuring: a fresh Chrome always stalls once on the first Setup frame (GPU warm-up, shader compile).
Judge after one reload. Numbers on the AMD integrated GPU, 1440×900 @1.25: Setup idle 60 fps with 47
layers (was 135); row clicks and step changes 54–57 fps (was 27–50); worst warm frame entering Setup ~70 ms (was 600+).
