// Data checks: unique ids, every link between parts points somewhere real, every Brain part has a wonder card.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, openApp } from '../lib.ts';
import type { Browser } from 'playwright';
export const name = 'data';
export default async function (browser: Browser): Promise<string[]> {
  const problems: string[] = [];
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const ids = [...src.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  if (dup.length) problems.push('duplicate HTML ids: ' + dup.join(', '));
  const p = await openApp(browser);
  problems.push(...await p.evaluate(() => {
    const T = window.__t, R = T.R, o: string[] = [];
    const ids = T.REGIONS.map(r => r.id), dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
    if (dup.length) o.push('duplicate part ids: ' + dup.join(','));
    T.REGIONS.forEach(r => {
      ['id', 'kind', 'name', 'short', 'color'].forEach(k => { if (!r[k]) o.push('missing ' + k + ': ' + r.id); });
      if (!/^#[0-9a-f]{6}$/i.test(r.color)) o.push('odd colour on ' + r.id);
      (r.rel || []).forEach(x => { if (!R[x]) o.push(r.id + ' links to unknown part ' + x); });
      (r.children || []).forEach(x => { if (!R[x]) o.push(r.id + ' has unknown child ' + x); });
      if (!T.labelEls[r.id] || !T.chipEls[r.id]) o.push('no label or list entry for ' + r.id);
    });
    Object.keys(T.SECTION_MEMBERS).forEach(k => { if (!R[k]) o.push('unknown section ' + k); T.SECTION_MEMBERS[k].forEach(x => { if (!R[x]) o.push('section ' + k + ' has unknown member ' + x); }); });
    Object.keys(T.WONDER).forEach(k => { if (!R[k]) o.push('wonder card for unknown part ' + k); });
    T.REGIONS.filter(r => !r.mode).forEach(r => { if (!T.WONDER[r.id]) o.push('Brain part without a wonder card: ' + r.id); });
    Object.keys(T.D).forEach(k => { const B = T.BP[k]; if (!B) { o.push('damage places for unknown pathway ' + k); return; }
      T.D[k].forEach(s => [s.at].concat(s.cuts || []).forEach(c => { if (!B.segs[c[0]] || !B.segs[c[0]][c[1]]) o.push('bad damage place ' + k + ' ' + s.name); })); });
    Object.keys(T.BP).forEach(k => { if (!T.D[k]) o.push('pathway without damage places ' + k); if (!T.anchors[k]) o.push('pathway without a label position ' + k); });
    return o;
  }));
  problems.push(...p.errs); await p.context().close();
  return problems;
}
