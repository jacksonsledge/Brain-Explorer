# Brain Explorer source

All of Brain Explorer's own code is TypeScript: the app and offline helper here, the build scripts in `scripts/`
and the browser tests in `tests/` (Node 22.18 or newer runs those `.ts` files directly). Edit the files here, then run `npm run build`.

| File | What it is |
|---|---|
| `app.ts` | The whole app: anatomy data, 3D models, every view, the interface and saved progress |
| `index.html` | The page around it: layout, styles and dialogs; `/*@GLOW@*/`, `/*@BVH@*/` and `/*@APP@*/` mark where the code goes |
| `vendor/three-glow.ts` | The glow and outline effects from the three.js examples (MIT), with TypeScript types added |
| `vendor/three-mesh-bvh.min.js` | three-mesh-bvh 0.5.24 (MIT) for fast tapping, kept exactly as published: it is someone else's minified library, so it is bundled, not rewritten |
| `sw.ts` | The offline helper (service worker), checked in TypeScript's strict mode |

Type settings: `tsconfig.json` (the app), `tsconfig.sw.json` (offline helper, strict) and `tsconfig.tools.json`
(build scripts and tests, strict). `types/` holds the shared declarations.

`npm run build` turns these into `index.html` and `sw.js` at the top of the repository, which GitHub Pages serves.
The build only removes the types (Node's built-in type stripper), so the page runs the same code laid out exactly as written.
Both built files are committed, and GitHub checks on every change that they match these sources.

```
npm install
npm run typecheck   # TypeScript, must report no problems
npm run build       # writes index.html and sw.js
npm run test:quick  # browser tests
npm run check       # all three, as GitHub runs them
```
