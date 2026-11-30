# Brain Explorer tests

Browser tests, written in TypeScript, that open the real app in headless Chromium and check it the way a person would use it.
They run on GitHub for every pull request and every change to `main`.

```
npm install
npx playwright install chromium   # once
npm test                          # every suite (the smoke test at four screen sizes)
npm run test:quick                # the same, with the smoke test at two sizes (what GitHub runs)
node tests/run.ts features       # one or more suites by name
```

| Suite | What it checks |
|---|---|
| `data` | Unique ids, every link between parts, pathways and damage places, a wonder card for every Brain part |
| `smoke` | Every mode, view and part at several screen sizes; search; My learning; no sideways scrolling |
| `features` | Slice view, pathways and the damage simulator, cranial nerves, search ranking, and earlier bug fixes |
| `anatomy` | Each pathway passes through the parts it names, sits on the right cortex areas and stays inside the brain |
| `stress` | Every tool in every mode, feature combinations, a full quiz, keyboard, resizing, theme, rapid switching, touch gestures |
| `storage` | Damaged backups are cleaned, two tabs do not overwrite each other, failed saves warn |
| `offline` | After one visit the app and search load with no connection |

three.js is served from `node_modules` so the browser tests need no network (except `offline`, which loads the CDN libraries once).
