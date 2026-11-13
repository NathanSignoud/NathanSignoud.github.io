// Mesure le temps de blocage du fil principal au chargement (mobile, processeur ralenti 4 fois),
// avec et sans certaines parties du rendu, pour trouver ce qui coûte cher.
// Usage : node tools/perf.mjs [url]
import { chromium } from 'playwright';

const url = process.argv[2] ?? 'http://localhost:4322/';
const noJs = process.argv.includes('--sans-js');
const variants = {
  'référence': '',
  'sans grain': 'body::after{display:none!important}',
  'grain immobile': 'body::after{animation:none!important}',
  'grain sans fusion': 'body::after{mix-blend-mode:normal!important}',
  'grain immobile sans fusion': 'body::after{animation:none!important;mix-blend-mode:normal!important}',
  'sans animations CSS': '*,*::before,*::after{animation:none!important}',
};

const browser = await chromium.launch();
for (const [name, css] of Object.entries(variants)) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, hasTouch: true, isMobile: true, javaScriptEnabled: !noJs });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript((css) => {
    if (css) { const sheet = new CSSStyleSheet(); sheet.replaceSync(css); document.adoptedStyleSheets = [sheet]; }
    window.__long = [];
    new PerformanceObserver((list) => window.__long.push(...list.getEntries().map((e) => e.duration))).observe({ type: 'longtask', buffered: true });
  }, css);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(7000);
  const tasks = await page.evaluate(() => window.__long);
  const blocking = tasks.reduce((s, d) => s + Math.max(0, d - 50), 0);
  console.log(`${name.padEnd(24)} blocage ${Math.round(blocking).toString().padStart(5)} ms   tâches longues ${tasks.length}   la plus longue ${Math.round(Math.max(0, ...tasks))} ms`);
  await ctx.close();
}
await browser.close();
