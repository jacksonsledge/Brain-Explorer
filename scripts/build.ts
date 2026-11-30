// Builds the site from the TypeScript sources:
//   src/index.html + src/vendor/* + src/app.ts  ->  index.html   (all inlined, so the page stays one fast file)
//   src/sw.ts                     ->  sw.js        (the offline helper)
// The built files are committed, because GitHub Pages serves the repository as it is.
// `node scripts/build.ts --check` fails if they are out of date with the sources (used on GitHub).
import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const check = process.argv.includes('--check');
const read = (f: string): string => fs.readFileSync(path.join(root, f), 'utf8');

// TypeScript to plain JavaScript: Node's built-in type stripper replaces each type with spaces and leaves every
// other character where it was, so the page is the same code, laid out exactly as written.
// (Types are checked separately by `npm run typecheck`.)
const warn = process.emitWarning; process.emitWarning = (w, ...a) => { if (!/stripTypeScriptTypes/.test(String(w))) warn.call(process, w, ...a); };
function toJs(file: string): string {
  return stripTypeScriptTypes(read(file), { mode: 'strip' }).trimEnd() + '\n';
}

const NOTE = 'Built from src/ by `npm run build`. Edit the files in src/, not this one.';
const template = read('src/index.html');
// each marker in src/index.html and the code that goes there
const PARTS: [string, () => string][] = [
  ['/*@GLOW@*/', () => toJs('src/vendor/three-glow.ts')],           // glow and outline effects from the three.js examples
  ['/*@BVH@*/', () => read('src/vendor/three-mesh-bvh.min.js')],    // three-mesh-bvh, as published (already plain, minified JavaScript)
  ['/*@APP@*/', () => toJs('src/app.ts')],                          // the app
];
let page = template.replace(/^<!doctype html>/i, m => m + '\n<!-- ' + NOTE + ' -->');
for (const [marker, code] of PARTS) {
  if (!page.includes(marker)) throw new Error('src/index.html has no ' + marker + ' marker');
  page = page.replace(marker, () => code().trimEnd());
}
const worker = '/* ' + NOTE + ' */\n' + toJs('src/sw.ts');

const outputs = { 'index.html': page, 'sw.js': worker };
let stale: string[] = [];
for (const [f, text] of Object.entries(outputs)) {
  if (check) { if (!fs.existsSync(path.join(root, f)) || read(f) !== text) stale.push(f); }
  else fs.writeFileSync(path.join(root, f), text);
}
if (check && stale.length) { console.error('Out of date with src/: ' + stale.join(', ') + '. Run `npm run build` and commit the result.'); process.exit(1); }
console.log(check ? 'Built files are up to date.' : 'Built index.html (' + (page.length / 1024).toFixed(0) + ' KB) and sw.js.');
