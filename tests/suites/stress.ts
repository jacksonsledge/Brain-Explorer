// Every tool in every mode, feature combinations, keyboard, a full quiz, resizing, theme changes, rapid switching and touch gestures.
import { openApp, devices } from '../lib.ts';
import type { Browser } from 'playwright';
export const name = 'stress';
const MODES = ['brain', 'nerves', 'spine', 'sections', 'diseases', 'senses', 'think', 'hw', 'sleep', 'mind'];
async function sane(p, where, problems) {
  const s = await p.evaluate(() => { const T = window.__t, c = T.camera.position;
    return { nan: [c.x, c.y, c.z, T.cur.zoom, T.tgt.zoom].some(v => !isFinite(v)), mode: T.mode, cut: T.cutOn, clip: T.cutMats().some(m => m.clippingPlanes && m.clippingPlanes.length),
      bp: T.bpMeshes.some(m => m.visible), glow: T.glowOn, ol: T.olOn, ptr: T.pointers, wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
  if (s.nan) problems.push(where + ': camera or zoom is not a number');
  if (!s.cut && s.clip) problems.push(where + ': slice off but parts still clipped');
  if (s.mode !== 'brain' && (s.bp || s.cut)) problems.push(where + ': pathway or slice left on outside the Brain view');
  if (!s.glow || !s.ol) problems.push(where + ': glow or outline switched itself off');
  if (s.ptr) problems.push(where + ': a pointer is stuck after the gesture');
  if (s.wide) problems.push(where + ': page scrolls sideways');
}
export default async function (browser: Browser): Promise<string[]> {
  const problems: string[] = [];
  const p = await openApp(browser);
  for (const m of MODES) {
    await p.evaluate(m => { window.__t.setMode(m); const r = window.__t.REGIONS.find(r => (r.kind === 'disease' ? 'diseases' : (r.mode || 'brain')) === m); if (r) window.__t.select(r.id); }, m); await p.waitForTimeout(300);
    for (const t of await p.$$eval('#tools .tool', bs => bs.filter(b => (b as HTMLElement).offsetParent).map(b => '#' + b.id))) { await p.click(t).catch(() => {}); await p.waitForTimeout(100); await p.click(t).catch(() => {}); await p.waitForTimeout(100); }
    for (const v of await p.$$eval('.sv button', bs => bs.filter(b => (b as HTMLElement).offsetParent).map(b => '#' + b.id))) { await p.click(v).catch(() => {}); await p.waitForTimeout(80); }
    for (let i = 0; i < 20; i++) await p.mouse.move(150 + Math.random() * 700, 180 + Math.random() * 500);
    await sane(p, 'tools in ' + m, problems);
  }
  await p.evaluate(() => window.__t.setMode('brain'));
  for (const [name, fn] of [['slice then pathway', () => { window.__t.setCut(true); window.__t.select('bp_motor'); }], ['pathway then slice', () => { window.__t.select('bp_fear'); window.__t.setCut(true); }],
    ['meninges then slice', () => { window.__t.setMeninges(true); window.__t.setCut(true); }], ['slice then leave', () => { window.__t.setCut(true); window.__t.setMode('think'); }],
    ['pathway then leave', () => { window.__t.setMode('brain'); window.__t.select('bp_memory'); window.__t.setMode('sleep'); }], ['back', () => window.__t.setMode('brain')]]) {
    await p.evaluate(fn); await p.waitForTimeout(400); await sane(p, name, problems); }
  // a full quiz
  await p.evaluate(() => { window.__t.openMe(); window.__t.startQuiz('all'); }); await p.waitForTimeout(300);
  for (let q = 0; q < 10; q++) { const o = await p.$('#meBody .me-q-opts button'); if (!o) break; await o.click(); await p.waitForTimeout(80); const nx = await p.$('#meBody .me-q-foot button.primary'); if (nx) await nx.click(); await p.waitForTimeout(80); }
  if (!/Best score/.test(await p.$eval('#meBody', e => e.textContent))) problems.push('quiz did not reach its score screen');
  await p.evaluate(() => window.__t.closeMe());
  // disease timelines by keyboard
  await p.evaluate(() => { window.__t.setMode('diseases'); window.__t.select(window.__t.REGIONS.find(r => r.kind === 'disease').id); }); await p.waitForTimeout(300);
  await p.focus('#dSlider'); const s0 = await p.$eval('#dSlider', e => +(e as HTMLInputElement).value); await p.keyboard.press('ArrowRight');
  // the slider glides to the next stage; wait for it rather than for a fixed time
  if (!(await p.waitForFunction(s0 => +document.querySelector<HTMLInputElement>('#dSlider')!.value > s0 + 0.5, s0, { timeout: 10000 }).then(() => true, () => false))) problems.push('disease stage slider: the right arrow did not move to the next stage');
  // resizing, theme, rapid switching
  for (const [w, h] of [[390, 844], [844, 390], [320, 568], [1200, 800]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(200); }
  await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(200); await p.emulateMedia({ colorScheme: 'light' });
  for (let i = 0; i < 30; i++) { const m = MODES[i % MODES.length]; await p.evaluate(m => { window.__t.setMode(m); const rs = window.__t.REGIONS.filter(r => (r.kind === 'disease' ? 'diseases' : (r.mode || 'brain')) === m); window.__t.select(rs[(m.length * 7) % rs.length].id); }, m); await p.waitForTimeout(50); }
  await p.waitForTimeout(500); await sane(p, 'rapid switching', problems);
  problems.push(...p.errs); await p.context().close();
  // touch gestures on a phone
  const t = await openApp(browser, { ...devices['iPhone 13'] }); const cdp = await t.context().newCDPSession(t);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i })) });
  for (const dir of [1, -1]) { await touch('touchStart', [[155, 420], [235, 420]]); for (let k = 1; k <= 10; k++) await touch('touchMove', [[155 - dir * k * 10, 420], [235 + dir * k * 10, 420]]); await touch('touchEnd', []); }
  await touch('touchStart', [[180, 420], [230, 420]]); await touch('touchMove', [[185, 425], [240, 425]]); await touch('touchCancel', []); await t.waitForTimeout(300);
  await sane(t, 'touch gestures', problems);
  problems.push(...t.errs); await t.context().close();
  return problems;
}
