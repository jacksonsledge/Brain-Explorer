// Opens every mode and view and selects every part, at several screen sizes; checks search, My learning and layout.
import { openApp, devices } from '../lib.ts';
import type { Browser, BrowserContextOptions } from 'playwright';
import type { SuiteOptions } from '../lib.ts';
export const name = 'smoke';
const MODES = [['mBrain', 'brain'], ['mNerves', 'nerves'], ['mSpine', 'spine'], ['mSections', 'sections'], ['mDiseases', 'diseases'], ['mSenses', 'senses'], ['mThink', 'think'], ['mHW', 'hw'], ['mSleep', 'sleep'], ['mMind', 'mind']];
export default async function (browser: Browser, { quick = false }: SuiteOptions = {}): Promise<string[]> {
  const problems: string[] = [];
  const SIZES: [string, BrowserContextOptions][] = [['desktop', { viewport: { width: 1280, height: 800 } }], ['iPad', devices['iPad Pro 11 landscape']], ['iPhone', devices['iPhone 13']], ['iPhone SE', devices['iPhone SE']]];
  for (const [label, dev] of (quick ? [SIZES[0], SIZES[3]] : SIZES)) {
    const p = await openApp(browser, { ...dev });
    let parts = 0;
    for (const [btn, m] of MODES) {
      await p.click('#' + btn); await p.waitForTimeout(250);
      for (const v of await p.$$eval('.sv button', bs => bs.filter(b => (b as HTMLElement).offsetParent !== null).map(b => '#' + b.id))) { await p.click(v).catch(() => {}); await p.waitForTimeout(100); }
      const ids = await p.evaluate(m => window.__t.REGIONS.filter(r => (r.kind === 'disease' ? 'diseases' : (r.mode || 'brain')) === m).map(r => r.id), m);
      for (const id of ids) {
        const ok = await p.evaluate(id => { try { window.__t.select(id); return true; } catch (e) { return (e as Error).message; } }, id);
        if (ok !== true) problems.push(`${label}: selecting ${id} threw ${ok}`);
        await p.waitForTimeout(20); parts++;
      }
      if (!(await p.evaluate(() => (document.querySelector('#pName')?.textContent || '').length > 0))) problems.push(`${label}: empty panel in ${m}`);
    }
    await p.evaluate(() => window.__t.openFind()); await p.fill('#findIn', 'hippocampus'); await p.waitForTimeout(300);
    if (!(await p.$$eval('.find-item', x => x.length))) problems.push(label + ': search found nothing');
    await p.keyboard.press('Escape'); await p.evaluate(() => window.__t.openMe()); await p.waitForTimeout(200);
    if (!(await p.$('.me-row'))) problems.push(label + ': My learning did not render');
    await p.evaluate(() => window.__t.closeMe());
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(label + ': page scrolls sideways');
    if (parts < 250) problems.push(`${label}: only ${parts} parts selected`);
    problems.push(...p.errs.map(e => label + ': ' + e)); await p.context().close();
  }
  return problems;
}
