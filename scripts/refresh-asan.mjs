// Run from the portfolio with node scripts/refresh-asan.mjs [path-to-asan-bime-flow].
// The exported, self-contained phones also work on hosts without the sibling repo.
import { build } from 'vite';
import { resolve, join } from 'node:path';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
const root = resolve(process.argv[2] || '../asan-bime-flow');
const outDir = resolve('public/demos/asan');
const dataFile = resolve('src/pages/asan-offers.json');
const previewDir = resolve('src/components/case-study/asan');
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
      // Preserve the app's selected quote and return position for both entry points.
      if (id === join(root, 'src/main.jsx')) {
        code = code.replace("profile: pricePath + '/insurers/a',", "profile: pricePath + '/insurers/a', reviews: pricePath + '/insurers/a',")
          .replace('const [detailQuote, setDetailQuote]', `const [detailTab, setDetailTab] = useState(
            ['reviews', 'branches'].includes(preview) ? preview : 'payment');
          const [detailQuote, setDetailQuote]`)
          .replace('details={offer => { setDetailQuote(offer);', "details={(offer, tab = 'payment') => { setDetailTab(tab); setDetailQuote(offer);")
          .replace("initialTab={preview === 'branches' ? 'branches' : 'payment'}", 'initialTab={detailTab}');
        if (!code.includes('setDetailTab(tab)') || !code.includes('initialTab={detailTab}')) throw Error('Missing insurer routing');
      }
      if (id === join(root, 'src/components/comparison.jsx')) {
        code = "import { RatingLink } from './InsurerReviews.jsx';\n" + code
          .replace('<h2><a className="offer-card-link"', '<div><h2><a className="offer-card-link"')
          .replace('>{name}</a></h2>', `>{name}</a></h2>
            <RatingLink offer={quote} onClick={() => details(quote, 'reviews')}/></div>`)
          .replace('const leave = action => quote =>', 'const leave = action => (quote, tab) =>')
          .replace('action(quote);', 'action(quote, tab);');
        if (!code.includes('<RatingLink') || !code.includes('action(quote, tab)')) throw Error('Missing quote rating link');
      }
      if (id.startsWith(join(root, 'src/')) && /\.[jt]sx?$/.test(id)) {
        return code.replaceAll('/assets/', base + 'assets/')
          .replace("new URL('./card-tracking.worker.js', import.meta.url)", 'null');
      }
    },
    // The illustrated scan replaces all recognition workers and models.
    resolveId(id) {
      if (['./InsurerReviews.jsx', './InsurerProfile.css'].includes(id)) return join(root, 'src/components', id);
      if (['tesseract.js', './plate-photo', './front-card-ocr', './back-card-ocr', './card-detection', './camera-scan'].includes(id)) return '\0no-camera';
    },
    load(id) {
      // Use portfolio-specific components without modifying the standalone app.
      for (const file of ['Asa.jsx', 'Asa.css', 'quote-assistant.jsx', 'insurer-profile.jsx', 'InsurerReviews.jsx', 'InsurerProfile.css']) {
        if (id === join(root, 'src/components', file)) return readFile(join(previewDir, file), 'utf8');
      }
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
const rows = offers.map(o => {
  const price = coveragePrice(o, 100);
  return { id:o.id, logo:o.logo, price, branches:claimsCenterCounts[o.id], popularity:sampleChoices[o.id] };
});
await writeFile(dataFile, JSON.stringify(rows, null, 2) + '\n');
