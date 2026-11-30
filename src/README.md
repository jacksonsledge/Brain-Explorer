# Brain Explorer source

The app is written in TypeScript. Edit the files here, then run `npm run build`.

| File | What it is |
|---|---|
| `app.ts` | The whole app: anatomy data, 3D models, every view, the interface and saved progress |
| `index.html` | The page around it: layout, styles, dialogs and the bundled libraries; `/*@APP@*/` marks where `app.ts` goes |
| `sw.ts` | The offline helper (service worker), checked in TypeScript's strict mode |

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
