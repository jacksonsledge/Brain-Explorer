// Runs the browser tests. Usage: node tests/run.mjs [suite ...] [--quick]
// Suites: data, smoke, features, anatomy, stress, storage, offline (all of them when none is named).
import { launch } from './lib.mjs';
const ALL = ['data', 'smoke', 'features', 'anatomy', 'stress', 'storage', 'offline'];
const args = process.argv.slice(2), quick = args.includes('--quick'), pick = args.filter(a => !a.startsWith('--'));
const names = pick.length ? pick : ALL;
const browser = await launch(); let failed = 0;
for (const n of names) {
  const mod = await import(`./suites/${n}.mjs`), t0 = Date.now(); let problems;
  try { problems = await mod.default(browser, { quick }); } catch (e) { problems = ['crashed: ' + (e && e.stack || e)]; }
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  if (problems.length) { failed++; console.log(`✗ ${n} (${secs}s)\n  - ` + problems.slice(0, 30).join('\n  - ')); }
  else console.log(`✓ ${n} (${secs}s)`);
}
await browser.close();
console.log(failed ? `\n${failed} of ${names.length} suites failed` : `\nall ${names.length} suites passed`);
process.exit(failed ? 1 : 0);
