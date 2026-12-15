import { execFileSync } from 'child_process';
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'fs';
import { resolve } from 'path';

const esbuildBin = [
  resolve('node_modules/.bin/esbuild'),
  '/Users/alperen/Documents/Codex/2026-12-14/kon/work/node_modules/.bin/esbuild'
].find(p => existsSync(p)) || 'esbuild';

const tmpBundle = resolve('.bundle.tmp.js');
execFileSync(esbuildBin, [
  'src/app.js',
  '--bundle',
  '--minify',
  '--legal-comments=inline',
  `--outfile=${tmpBundle}`
], { stdio: 'inherit' });

const head = readFileSync('src/template.html', 'utf8');
const js = readFileSync(tmpBundle, 'utf8');
const lic = readFileSync('vendor/THREE_LICENSE.txt', 'utf8');
unlinkSync(tmpBundle);

const out = `${head}${js}</script></html>\n<!-- Three.js\n${lic}\n-->\n`;
writeFileSync('index.html', out, 'utf8');
console.log(`Built index.html (${(out.length / 1024 / 1024).toFixed(2)} MB)`);
