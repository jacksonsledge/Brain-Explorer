// Saved progress: damaged backups are cleaned, two tabs do not overwrite each other, and a failed save warns once.
import { openApp } from '../lib.ts';
import type { Browser } from 'playwright';
export const name = 'storage';
export default async function (browser: Browser): Promise<string[]> {
  const problems: string[] = [];
  const A = await openApp(browser); let dialog: string | null = null; A.on('dialog', d => { dialog = d.message(); d.accept(); });
  const bad = await A.evaluate(() => { const T = window.__t, d = T.Store.clean({ v: 1, notes: { hippocampus: null, pons: { t: 'ok', ts: 5 }, constructor: { t: 'x', ts: 1 } }, quiz: { all: 5 }, viewed: { cerebellum: 'yes', motor: 12 } });
    T.Store.replace(d); let opened = false; try { T.openMe(); opened = !document.querySelector('#me')!.classList.contains('hidden'); } catch (e) {} T.closeMe();
    return { opened, notes: Object.keys(d.notes).join(','), quiz: Object.keys(d.quiz).join(','), viewed: Object.keys(d.viewed).join(',') }; });
  if (!bad.opened) problems.push('a damaged backup stopped My learning from opening');
  if (bad.notes !== 'pons' || bad.quiz !== '' || bad.viewed !== 'motor') problems.push('a damaged backup was not cleaned properly: ' + JSON.stringify(bad));
  await A.evaluate(() => window.__t.Store.clear());
  const B = await A.context().newPage(); await B.goto('http://app.local/', { timeout: 120000 }); await B.waitForFunction(() => !!window.__t, null, { timeout: 60000 });
  await B.evaluate(() => { const T = window.__t, d = T.Store.get(); d.notes.pons = { t: 'from tab B', ts: Date.now() }; T.Store.flush(); });
  await A.waitForTimeout(300); await A.evaluate(() => { window.__t.select('cerebellum'); }); await A.waitForTimeout(800); await A.evaluate(() => window.__t.Store.flush());
  const kept = await B.evaluate(() => { const d = JSON.parse(localStorage.getItem('brainExplorer.v1') || '{}'); return d.notes && d.notes.pons && d.notes.pons.t; });
  if (kept !== 'from tab B') problems.push('a note saved in one tab was overwritten by another tab');
  await A.evaluate(() => { Storage.prototype.setItem = function () { throw new Error('QuotaExceededError'); }; window.__t.Store.flush(); }); await A.waitForTimeout(300);
  if (!dialog || !/would not save/.test(dialog)) problems.push('no warning when the device would not save');
  problems.push(...A.errs); await A.context().close();
  return problems;
}
