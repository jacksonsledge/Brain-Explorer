# Brain Explorer: project context

A free, single-page 3D anatomy app for exploring the brain and nervous system, for curious learners of any age.
It is live at https://jacksonsledge.github.io/Brain-Explorer/ and served by GitHub Pages straight from `main`.

## Standing preferences (always follow)

- **No evolution, and a Christian outlook.** Never explain anatomy through evolution or "millions of years".
  Describe the body as wonderfully made, while keeping every fact scientifically accurate.
- **Scripture is King James Version only, quoted exactly.** Check every new verse word for word, for example with
  `https://bible-api.com/<book>+<chapter>:<verse>?translation=kjv`. Never use a verse that already appears anywhere
  in the app: search `src/app.ts` and `src/index.html` for the reference first.
- **Plain, friendly language.** Write short sentences and explain medical words when they are used.
- **Accuracy first.** Check anatomy positions against the neighbouring parts in the model, and phrase research
  findings carefully ("studies suggest") where the science is still open.

## How the code is laid out

All of our own code is TypeScript. Node 22.18 or newer runs the `.ts` scripts and tests directly.

| Path | What it is |
|---|---|
| `src/app.ts` | The whole app, about 8,800 lines in one script (not a module). It holds the anatomy data (`REGIONS`), the 3D models, every mode, the panel, search, quizzes and saved progress. |
| `src/index.html` | The page layout, styles and dialogs. `/*@GLOW@*/`, `/*@BVH@*/` and `/*@APP@*/` mark where the build puts the code. |
| `src/sw.ts` | The offline helper (service worker), checked in strict mode. |
| `src/vendor/three-glow.ts` | The glow and outline effects from the three.js r128 examples, with types added. |
| `src/vendor/three-mesh-bvh.min.js` | three-mesh-bvh 0.5.24, kept exactly as published. Don't rewrite it. |
| `index.html`, `sw.js` | **Built files.** They are made by `npm run build` and committed, because Pages serves the repo as it is. Never edit them by hand. |
| `scripts/` | `build.ts` strips the types and inlines everything. `typecheck.ts` runs the three tsconfigs. |
| `tests/` | Playwright browser tests: `lib.ts` (helpers, plus the `window.__t` test hook), `run.ts` and `suites/*.ts`. |
| `types/` | `globals.d.ts` (the THREE global and its type names) and `tools.d.ts` (types for the tests). |
| `tsconfig.json` / `tsconfig.sw.json` / `tsconfig.tools.json` | The app (loose), the service worker (strict), and the scripts and tests (strict, with implicit any allowed). |

three.js r128 and Fuse.js 7.1.0 are loaded from cdnjs as globals. Tests serve three.js from `node_modules`.

## Commands

```
npm install
npm run typecheck     # must report "no problems"
npm run build         # rebuild index.html and sw.js after any change in src/
npm run test:quick    # all browser suites, smoke test at 2 screen sizes (what GitHub runs)
npm test              # all suites, smoke test at 4 sizes
node tests/run.ts features anatomy   # chosen suites
npm run check         # typecheck + build --check + test:quick
```

In this cloud environment, run the tests with `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`. The software renderer is
slow, so the whole run takes about 10 minutes and timings are not meaningful.

GitHub runs two checks on every pull request: `typecheck` (type check and build check) and `tests`.

## The app

There are ten modes:
- Brain
- Nervous system
- Spinal cord
- Sections
- Diseases (Alzheimer's, Parkinson's, migraine)
- Senses of the mind
- Thinking organs of the mind
- The hardware of the mind (neurons)
- Sleep and the brain
- Consciousness and the brain

Brain mode also has:
- X-ray and Slice views
- the meninges layers
- the blood vessels and their flow
- eight brain pathways, each with a "What if it is damaged?" simulator
- the twelve cranial nerves
- the fluid-filled spaces (the ventricles and the choroid plexus), with the fluid's route shown as moving dots

Every Brain part has a wonder card, a fact plus a KJV verse, in `WONDER`.

Content for each mode is built lazily the first time that mode is opened.

## Adding a Brain part (checklist)

1. Add an entry in `REGIONS`, in list order. Give it `kind` (`deep`, `cortex`, `cover`, `vessel`…), an optional `group`
   heading for "Choose a part", and `where`, `summary`, `funcs`, `damage`, `fact`, `view` and `zoom`.
2. Build its model with `addPart`, `addDeep` or `addDeepTube`, before the line that defines `deepMeshes`. Use
   `fluidTube` for closed tubes with oval cross-sections. Deep shapes must be closed, so Slice view can fill their cut faces.
3. Give it a label position in `anchors.<id>`, and add it to the `PRIORITY` label list.
4. Add a `WONDER` card with a new, verified KJV verse. The `data` test fails without one.
5. Check how Diseases, Sleep, Mind and Thinking treat it. They loop over `BRAIN_IDS`, and unknown parts fall back to neutral.
6. Add tests, such as a position check in `tests/suites/anatomy.ts` or behaviour checks in `features.ts`. Look at it in
   screenshots from several angles.

## Things to know before changing code

- **Brain halves are drawn from a light copy.** `drawShared` makes `mesh.geometry` the light shared-corner copy only
  while the scene is drawn. App code always works on the full, three-points-per-triangle version, where the lobe is
  looked up by triangle in `faceReg`. Colour writes are copied over when `needsUpdate` is set.
- **Shader error checks are off.** `renderer.debug.checkShaderErrors` is false on purpose, for faster mode switching.
- **Frames are drawn on demand.** The loop renders only when something moves or animates (the `busy` and `anim`
  flags in `frame`). Any new animation must keep `anim` true while it runs.
- **Some parts make the vessels step aside.** The blood vessels hide while a pathway, a cranial nerve or a fluid space
  is chosen (`bpShown`, `cnShown`, `fluidShown`).
- **Tests reach into the app through `window.__t`.** The test copy of the page adds it in `tests/lib.ts` (the `EXPOSE`
  object). Add to it when a test needs a new internal.

## Workflow

1. Branch from `main`.
2. Change the files in `src/`.
3. Run `npm run typecheck` and `npm run build`, then run the relevant test suites.
4. Commit both the sources and the built files.
5. Open a pull request.
6. Once both GitHub checks pass, merge, then confirm the live site updated.

Explain the changes to Jackson in plain language.
