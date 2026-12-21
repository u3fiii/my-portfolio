// Run from the portfolio with node scripts/refresh-asan.mjs [path-to-asan-bime-flow].
// The exported, self-contained phones also work on hosts without the sibling repo.
import { build } from 'vite';
import { resolve, join } from 'node:path';
import { cp, mkdir, writeFile } from 'node:fs/promises';
const root = resolve(process.argv[2] || '../asan-bime-flow');
const outDir = resolve('public/demos/asan');
const dataFile = resolve('src/pages/asan-offers.json');
const base = '/demos/asan/';
process.chdir(root);
await build({
  root, mode: 'portfolio', base,
  plugins: [{
    name: 'case-study-assets',
    transformIndexHtml(html) {
      return html.replace('<head>', '<head><meta name="robots" content="noindex,nofollow">');
    },
    enforce: 'pre',
    transform(code, id) {
      if (id.startsWith(join(root, 'src/')) && /\.[jt]sx?$/.test(id)) {
        return code.replaceAll('/assets/', base + 'assets/')
          .replace("new URL('./card-tracking.worker.js', import.meta.url)", 'null');
      }
    },
    // The illustrated scan replaces all recognition workers and models.
    resolveId(id) {
      if (['tesseract.js', './plate-photo', './front-card-ocr', './back-card-ocr', './card-detection', './camera-scan'].includes(id)) return '\0no-camera';
    },
    load(id) {
      if (id === '\0no-camera') return 'export function loadScanPhoto() { throw Error("Camera disabled in case study"); }';
    },
  }],
  build: { outDir, copyPublicDir: false, emptyOutDir: true, assetsDir: 'app' },
});
await mkdir(join(outDir, 'assets'), { recursive: true });
for (const asset of ['licenses', 'small-ab-logo.svg', 'iran-plate-flag.svg', 'insurers', 'vehicle-brands', 'icomoon.ttf',
  'iranyekanwebregularfanum.woff', 'iranyekanwebboldfanum.woff', 'iranyekanwebextraboldfanum.woff']) {
  await cp(join('public/assets', asset), join(outDir, 'assets', asset), { recursive: true });
}
const { offers, claimsCenterCounts, coveragePrice, sampleChoices } = await import(join(root, 'src/lib/offers.js'));
const { branchesByInsurer } = await import(join(root, 'src/lib/branches.js'));
const rows = offers.map(o => {
  const price = coveragePrice(o, 100);
  const cities = Object.fromEntries(branchesByInsurer[o.id].map(({ city, count }) => [city, count]));
  return { id:o.id, logo:o.logo, price, installments:o.installments, branches:claimsCenterCounts[o.id], popularity:sampleChoices[o.id], cities };
});
await writeFile(dataFile, JSON.stringify(rows, null, 2) + '\n');
// The same character also appears in the article's chapter controls.
for (const extension of ['css', 'jsx']) {
  const name = 'Asa.' + extension;
  await cp(join(root, 'src/components', name), join(outDir, '../../../src/components/case-study/asan', name));
}
