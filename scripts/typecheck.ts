// Type-checks the TypeScript sources with the TypeScript compiler: the app (src/app.ts) and the offline
// helper (src/sw.ts, in strict mode). Any error fails the check.
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let total = 0;
for (const configFile of ['tsconfig.json', 'tsconfig.sw.json', 'tsconfig.tools.json']) {
  const cfg = ts.getParsedCommandLineOfConfigFile(path.join(root, configFile), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: d => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n')); } })!;
  const diags = ts.getPreEmitDiagnostics(ts.createProgram(cfg.fileNames, cfg.options));
  for (const d of diags) {
    const msg = ts.flattenDiagnosticMessageText(d.messageText, ' ').split(root + path.sep).join('');
    if (!d.file) { console.log(`${configFile}  TS${d.code}: ${msg}`); continue; }
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start ?? 0);
    console.log(`${path.relative(root, d.file.fileName)}:${line + 1}:${character + 1}  TS${d.code}: ${msg}`);
  }
  total += diags.length;
}
console.log(total ? `\nType check failed: ${total} problem${total === 1 ? '' : 's'}.` : 'Type check passed: no problems.');
process.exit(total ? 1 : 0);
