// The service worker: after one visit the app (and search) load offline, even after opening the icon in the tab.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { ROOT } from '../lib.ts';
export const name = 'offline';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
export default async function (): Promise<string[]> {
  const problems: string[] = [];
  const server = http.createServer((req, res) => { let f = decodeURIComponent((req.url || '/').split('?')[0]); if (f.endsWith('/')) f += 'index.html';
    const fp = path.join(ROOT, f); if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(fp) as keyof typeof TYPES] || 'application/octet-stream' }); fs.createReadStream(fp).pipe(res); });
  await new Promise<void>(r => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  // the CDN libraries come from a proxy when one is set (as in some sandboxes), otherwise straight from the internet
  const prox = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {};
  const b = await (await import('playwright')).chromium.launch({ ...prox, args: ['--ignore-certificate-errors', '--proxy-bypass-list=<-loopback>;127.0.0.1', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}) });
  try {
    const ctx = await b.newContext({ ignoreHTTPSErrors: true }); const p = await ctx.newPage();
    await p.goto(base); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 }).catch(() => {});
    await p.waitForTimeout(2000);
    if (!(await p.evaluate(() => typeof THREE === 'object'))) problems.push('the app did not load online');
    await p.goto(base + 'icon.svg'); await p.waitForTimeout(500);
    await ctx.setOffline(true); await p.goto(base); await p.waitForTimeout(3000);
    if (!(await p.evaluate(() => typeof THREE === 'object' && !!document.querySelector('#c')))) problems.push('the app did not load offline');
    if (!(await p.evaluate(() => typeof window.Fuse === 'function'))) problems.push('search did not load offline');
  } finally { await b.close(); server.close(); }
  return problems;
}
