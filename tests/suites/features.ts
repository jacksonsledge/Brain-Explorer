// Slice view, pathways and damage, cranial nerves, and the bugs fixed in earlier rounds.
import { openApp, screenXY } from '../lib.ts';
import type { Browser } from 'playwright';
export const name = 'features';
const wait = (p, ms) => p.waitForTimeout(ms);
export default async function (browser: Browser): Promise<string[]> {
  const problems: string[] = [], P = s => problems.push(s);
  const p = await openApp(browser);
  // --- slice view
  await p.click('#bSlice'); await wait(p, 1500);
  if (!Object.keys(await p.evaluate(() => window.__t.cutAt)).includes('thalamus')) P('slice: the default front cut does not pass through the thalamus');
  for (const ax of ['x', 'y']) { await p.click(`.sc-dir button[data-ax="${ax}"]`); await wait(p, 800);
    if (!Object.keys(await p.evaluate(() => window.__t.cutAt)).length) P('slice: the ' + ax + ' cut passes through nothing'); }
  await p.evaluate(() => window.__t.select('amygdala')); await wait(p, 1200);
  if (!(await p.evaluate(() => !!window.__t.cutAt.amygdala))) P('slice: choosing the amygdala did not move the cut through it');
  await p.evaluate(() => window.__t.select(null)); await p.click('#bXray'); await wait(p, 400);
  if (await p.evaluate(() => window.__t.cutOn)) P('slice: still on after turning on X-ray');
  if (!(await p.$eval('#slicer', e => (e as HTMLElement).hidden))) P('slice: controls still shown after turning it off');
  if (await p.evaluate(() => window.__t.cutMats().some(m => m.clippingPlanes && m.clippingPlanes.length))) P('slice: parts still clipped after turning it off');
  // X-ray -> Slice -> X-ray keeps a chosen deep part
  await p.evaluate(() => { window.__t.setXray(true); window.__t.select('hippocampus'); window.__t.setCut(true); }); await wait(p, 600);
  if ((await p.evaluate(() => window.__t.selected)) !== 'hippocampus') P('slice: switching from X-ray dropped the chosen deep part');
  await p.evaluate(() => window.__t.setXray(true)); await wait(p, 300);
  if ((await p.evaluate(() => window.__t.selected)) !== 'hippocampus') P('slice: switching back to X-ray dropped the chosen deep part');
  await p.evaluate(() => { window.__t.select(null); window.__t.setXray(false); });
  // --- each brain half is drawn from its light shared-corner copy, with the same colours as the full version
  const light = await p.evaluate(() => { const T = window.__t; T.setMode('brain'); T.select('motor'); const out: string[] = [];
    T.cortexMeshes.forEach((m: any, mi: number) => { const L = m.userData.light, full = m.geometry;
      if (!L || full.index || L.attributes.position.count * 4 > full.attributes.position.count) { out.push(`half ${mi}: no light copy`); return; }
      const idx = L.index.array, a = full.attributes.color.array, b = L.attributes.color.array;
      let bad = 0; for (let q = 0; q < idx.length; q++) for (let d = 0; d < 3; d++) if (Math.abs(a[q * 3 + d] - b[idx[q] * 3 + d]) > 1e-6) bad++;
      if (bad) out.push(`half ${mi}: ${bad} colours differ between the drawn copy and the full shape`); });
    // what the graphics chip receives: shared corners only
    let s: any = T.brain; while (s.parent) s = s.parent; const gl = T.renderer.getContext(), da = gl.drawArrays; let flat = 0;
    gl.drawArrays = function (m: number, f: number, n: number) { flat += n; return da.call(gl, m, f, n); }; T.renderer.render(s, T.camera); gl.drawArrays = da;
    if (flat > 100000) out.push(`the brain halves were drawn without shared corners (${flat} separate points)`);
    T.select(null); return out; });
  problems.push(...light);
  // --- the fluid spaces: choosing one moves the blood vessels aside and shows the moving fluid; they stay out of other modes
  await p.evaluate(() => { const T = window.__t; T.setMode('brain'); T.select('fourth_vent'); });
  // X-ray fades in one step per drawn frame, and slow machines draw few frames, so wait for it rather than for a fixed time
  await p.waitForFunction(() => { let sc: any = window.__t.brain; while (sc.parent) sc = sc.parent; let on = false; sc.traverse((o: any) => { if (o.isPoints && o.renderOrder === 40 && o.visible) on = true; }); return on; }, null, { timeout: 10000 }).catch(() => {});
  const fl = await p.evaluate(() => { const T = window.__t; let sc: any = T.brain; while (sc.parent) sc = sc.parent; let dots: any = null, vesselsShown = 0, fluidShown = 0;
    sc.traverse((o: any) => { if (o.isPoints && o.parent === T.brain && o.renderOrder === 40) dots = o; if (o.userData && T.R[o.userData.region] && T.R[o.userData.region].kind === 'vessel' && o.visible) vesselsShown++; if (o.userData && o.userData.fluid && o.visible) fluidShown++; });
    return { xray: T.xray, dots: !!dots && dots.visible, vesselsShown, fluidShown, tree: document.querySelectorAll('#pTree ol.steps li').length }; });
  if (!fl.xray) P('fluid: choosing the fourth ventricle did not turn on X-ray');
  if (!fl.dots) P('fluid: the moving fluid is not shown');
  if (fl.vesselsShown) P('fluid: the blood vessels did not step aside');
  if (!fl.fluidShown) P('fluid: the fluid spaces are not shown');
  if (fl.tree !== 7) P('fluid: the panel does not list the 7 steps of the fluid\'s route');
  await p.evaluate(() => { window.__t.select(null); window.__t.setXray(false); window.__t.setMode('diseases'); window.__t.setXray(true); }); await wait(p, 900);
  const fd = await p.evaluate(() => { let sc: any = window.__t.brain; while (sc.parent) sc = sc.parent; let n = 0, dots = false; sc.traverse((o: any) => { if (o.userData && o.userData.fluid && o.visible) n++; if (o.isPoints && o.renderOrder === 40 && o.visible) dots = true; }); return { n, dots }; });
  if (fd.n || fd.dots) P('fluid: the Brain mode fluid spaces show in Diseases mode');
  await p.evaluate(() => { window.__t.setXray(false); window.__t.setMode('brain'); }); await wait(p, 600);
  if (await p.evaluate(() => { let sc: any = window.__t.brain; while (sc.parent) sc = sc.parent; let n = 0; sc.traverse((o: any) => { if (o.userData && window.__t.R[o.userData.region] && window.__t.R[o.userData.region].kind === 'vessel' && o.visible) n++; }); return n === 0; })) P('fluid: the blood vessels did not come back');
  // --- glow and outline (src/vendor/three-glow.ts). The app quietly turns them off if they fail, so call them directly.
  const fx = await p.evaluate(() => { const T = window.__t, r: Record<string, unknown> = {}; T.select('cerebellum');
    try { T.renderOutline(); const rt = T.olPass.renderTargetEdgeBuffer1, px = new Uint8Array(rt.width * rt.height * 4); T.renderer.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, px);
      let edge = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 30) edge++;
      r.outline = T.olPass instanceof THREE.OutlinePass && edge > 50 ? true : 'edge pixels: ' + edge; } catch (e) { r.outline = String(e); }
    try { T.renderGlow(); r.glow = T.glowBloom instanceof THREE.UnrealBloomPass && T.glowBloom.renderTargetsHorizontal.length === 5; } catch (e) { r.glow = String(e); }
    T.select(null); return r; });
  if (fx.outline !== true) P('outline: did not draw around the chosen part (' + fx.outline + ')');
  if (fx.glow !== true) P('glow: did not draw (' + fx.glow + ')');
  // --- pathways and damage
  for (const id of Object.keys(await p.evaluate(() => Object.fromEntries(Object.keys(window.__t.BP).map(k => [k, 1]))))) {
    await p.evaluate(id => window.__t.select(id), id); await wait(p, 900);
    if ((await p.evaluate(() => window.__t.bpShown)) !== id) { P(id + ': not shown when chosen'); continue; }
    const n = await p.$$eval('.bp-sites .chip', x => x.length);
    if (n < 2) P(id + ': fewer than two damage places');
    for (let i = 0; i < n; i++) {
      await p.click(`.bp-sites .chip >> nth=${i}`); await wait(p, 150);
      const st = await p.evaluate(id => { const B = window.__t.BP[id]; return { grey: B.tubes.some(t => t.material.userData.uCut.value <= 1), marker: window.__t.marker, text: (document.querySelector('#bpOut') || {}).textContent || '' }; }, id);
      if (!st.grey || !st.marker || st.text.length < 60) P(`${id}: damage place ${i} did not block the route, show the marker and explain`);
    }
    await p.click(`.bp-sites .chip >> nth=${n - 1}`); await wait(p, 100);
    if ((await p.evaluate(() => window.__t.bpCut)) !== -1) P(id + ': choosing a damage place again did not clear it');
  }
  // tapping the shown route blocks it, even where it passes through a deep part
  await p.evaluate(() => window.__t.select('bp_touch')); await wait(p, 5000);
  const pt = await p.evaluate(() => { const c = window.__t.BP.bp_touch.curves[0].getPointAt(0.6); return [c.x, c.y, c.z]; });
  const xy = await screenXY(p, pt); await p.mouse.click(xy[0], xy[1]); await wait(p, 300);
  if ((await p.evaluate(() => window.__t.selected)) !== 'bp_touch' || (await p.evaluate(() => window.__t.bpCut)) < 0) P('pathways: tapping the touch route did not block it');
  await p.evaluate(() => window.__t.setMode('sleep')); await wait(p, 300);
  if (await p.evaluate(() => window.__t.bpMeshes.some(m => m.visible))) P('pathways: still visible outside the Brain view');
  await p.evaluate(() => window.__t.setMode('brain')); await wait(p, 300);
  // --- cranial nerves
  await p.evaluate(() => window.__t.select('cn_fac')); await wait(p, 400);
  const vis = await p.evaluate(() => window.__t.cnMeshes.filter(m => m.userData.full && m.visible).map(m => m.userData.region));
  if (!vis.length || vis.some(x => x !== 'cn_fac')) P('cranial nerves: choosing the facial nerve did not show only its course');
  await p.evaluate(() => window.__t.setMode('nerves')); await wait(p, 300);
  if (!(await p.evaluate(() => window.__t.cnMeshes.every(m => !m.visible)))) P('cranial nerves: visible outside the Brain view');
  // --- search: an exact name comes first, and Enter acts on what is typed
  await p.evaluate(() => window.__t.setMode('brain')); await p.keyboard.press('/'); await wait(p, 200); await p.keyboard.type('pons'); await p.keyboard.press('Enter'); await wait(p, 400);
  if ((await p.evaluate(() => window.__t.selected)) !== 'pons') P('search: "pons" then Enter did not open the Pons');
  problems.push(...p.errs); await p.context().close();
  return problems;
}
