// Captures de relecture : node tools/shots.mjs <url> <préfixe de sortie> [étapes…]
// Une étape peut être :
//   0.5            une position de scroll entre 0 et 1
//   #parcours      le haut d'une section
//   #parcours+900  le haut d'une section, plus 900 px
//   menu           ouvre le menu « Chapitres »
// REDUCE=1 simule « réduire les animations » et capture la page entière.
import { chromium } from 'playwright';

const [, , url = 'http://localhost:4321/', prefix = 'shot', ...stops] = process.argv;
const steps = stops.length ? stops : ['0'];
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const only = process.env.ONLY; // desktop ou mobile

const browser = await chromium.launch();
for (const [label, viewport] of Object.entries(viewports)) {
  if (only && only !== label) continue;
  const reduce = !!process.env.REDUCE;
  const page = await browser.newPage({ viewport, hasTouch: label === 'mobile', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  page.on('pageerror', (e) => console.log(`[${label}] erreur JS : ${e.message}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  // le serveur de dev peut ré-optimiser ses dépendances au premier chargement : on recharge une fois
  await page.reload({ waitUntil: 'networkidle' });
  if (reduce) {
    await page.screenshot({ path: `${prefix}-${label}-reduce.png`, fullPage: true });
    await page.close();
    continue;
  }
  await page.waitForTimeout(3000); // laisse jouer l'animation d'entrée
  for (const step of steps) {
    if (step === 'menu') {
      await page.click('[data-menu-open]');
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${prefix}-${label}-menu.png` });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      continue;
    }
    await page.evaluate((step) => {
      let y;
      if (step.startsWith('#')) {
        const [sel, off = '0'] = step.split('+');
        y = document.querySelector(sel).getBoundingClientRect().top + scrollY + Number(off);
      } else {
        y = (document.documentElement.scrollHeight - innerHeight) * Number(step);
      }
      window.scrollTo(0, y);
    }, step);
    await page.waitForTimeout(1800); // laisse le scrub rattraper le scroll
    const name = step.replace(/[^\w.+-]/g, '');
    await page.screenshot({ path: `${prefix}-${label}-${name}.png` });
  }
  await page.close();
}
await browser.close();
