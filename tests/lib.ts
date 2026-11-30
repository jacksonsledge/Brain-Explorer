// Shared helpers for the browser tests. Each test opens the app in headless Chromium (software 3D rendering),
// with three.js served from node_modules so no network is needed, and reaches into the app through window.__t.
import { chromium, devices } from 'playwright';
import type { Browser, BrowserContextOptions, LaunchOptions, Page } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export { devices };

/** Options the runner passes to every suite */
export interface SuiteOptions { quick?: boolean }
/** A suite opens the app, checks things and returns the problems it found (none means it passed) */
export type Suite = (browser: Browser, opts?: SuiteOptions) => Promise<string[]>;

// The app's own internals the tests read or call. Getters keep values live.
const EXPOSE = `window.__t={
  select:select,setMode:setMode,setCut:setCut,setXray:setXray,setMeninges:setMeninges,setStage:setStage,
  pick:pick,pickAt:pickAt,openMe:openMe,closeMe:closeMe,openFind:openFind,closeFind:closeFind,startQuiz:startQuiz,
  REGIONS:REGIONS,R:R,anchors:anchors,WONDER:WONDER,BP:BP_ROUTES,D:BP_DAMAGE,SECTION_MEMBERS:SECTION_MEMBERS,
  labelEls:labelEls,chipEls:chipEls,camera:camera,brain:brain,cortexMeshes:cortexMeshes,CORTEX_IDS:CORTEX_IDS,
  cnMeshes:cnMeshes,bpMeshes:bpMeshes,Store:Store,cutMats:function(){return cutMats;},
  renderGlow:renderGlow,renderOutline:renderOutline,get olPass(){return olPass;},renderer:renderer,get glowBloom(){return glowBloom;},
  get mode(){return mode;},get selected(){return selected;},get cutOn(){return cutOn;},get xray(){return xray;},
  get cutAt(){return cutAt;},get cutFlip(){return cutFlip;},get glowOn(){return glowOn;},get olOn(){return olOn;},
  get bpShown(){return bpShown;},get bpCut(){return bpCut;},get marker(){return bpMarker.visible;},
  get tgt(){return tgt;},get cur(){return cur;},get pointers(){return pointers.size;},get W(){return W;},get H(){return H;}
};`;

let cached: string | null = null;
export function appHtml(): string {
  if (cached) return cached;
  const three = fs.readFileSync(path.join(ROOT, 'node_modules/three/build/three.min.js'), 'utf8');
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const n0 = html.length;
  html = html.replace(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"[^>]*><\/script>/, () => '<script>' + three + '</script>');
  if (html.length === n0) throw new Error('could not find the three.js script tag');
  const n1 = html.length;
  html = html.replace(/\}\)\(\);\s*<\/script>\s*<\/body>/, () => EXPOSE + '\n})();\n</script>\n</body>');
  if (html.length === n1) throw new Error('could not find the end of the app script');
  return (cached = html);
}

export async function launch(): Promise<Browser> {
  const opts: LaunchOptions = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
  if (process.env.PW_CHROMIUM) opts.executablePath = process.env.PW_CHROMIUM;
  return chromium.launch(opts);
}

// Opens the app in a new context and presses "Start exploring". Collects page errors and console errors in page.errs.
export async function openApp(browser: Browser, ctxOpts: BrowserContextOptions = { viewport: { width: 1200, height: 800 } }) {
  const ctx = await browser.newContext(ctxOpts);
  const html = appHtml();
  // every tab in this context gets the app; nothing else is fetched
  await ctx.route('**/*', r => r.request().url().startsWith('http://app.local') ? r.fulfill({ body: html, contentType: 'text/html' }) : r.abort());
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push('page error: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) p.errs.push('console: ' + m.text().slice(0, 200)); });
  // GitHub's machines draw 3D in software and are slow, so loading gets a generous limit
  await p.goto('http://app.local/', { timeout: 120000 });
  await p.waitForFunction(() => !!window.__t, null, { timeout: 60000 });
  await p.click('#goBtn');
  await p.waitForTimeout(300);
  return p;
}

// Where a 3D point appears on screen
export function screenXY(p: Page, pt: number[]): Promise<[number, number]> {
  return p.evaluate(pt => { const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(window.__t.camera), c = document.querySelector('#c')!.getBoundingClientRect();
    return [c.left + (v.x * 0.5 + 0.5) * c.width, c.top + (-v.y * 0.5 + 0.5) * c.height]; }, pt);
}
