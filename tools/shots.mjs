// Captures de relecture : node tools/shots.mjs <url> <préfixe de sortie> [positions de scroll entre 0 et 1…]
// Exemple : node tools/shots.mjs http://localhost:4321/ C:/tmp/opening 0 0.3 0.6 1
// REDUCE=1 simule « réduire les animations » et capture la page entière.
import { chromium } from 'playwright';

const [, , url = 'http://localhost:4321/', prefix = 'shot', ...stops] = process.argv;
const fractions = stops.length ? stops.map(Number) : [0];
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

const browser = await chromium.launch();
for (const [label, viewport] of Object.entries(viewports)) {
  const reduce = !!process.env.REDUCE;
  const page = await browser.newPage({ viewport, hasTouch: label === 'mobile', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await page.goto(url, { waitUntil: 'networkidle' });
  if (reduce) {
    await page.screenshot({ path: `${prefix}-${label}-reduce.png`, fullPage: true });
    await page.close();
    continue;
  }
  await page.waitForTimeout(3000); // laisse jouer l'animation d'entrée
  for (const f of fractions) {
    await page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), f);
    await page.waitForTimeout(1800); // laisse le scrub rattraper le scroll
    await page.screenshot({ path: `${prefix}-${label}-${f}.png` });
  }
  await page.close();
}
await browser.close();
