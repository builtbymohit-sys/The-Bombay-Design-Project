import { chromium } from 'playwright-core';
import fs from 'node:fs';

const BASE = 'http://localhost:5199';
const OUT = 'C:/Users/mohit/AppData/Local/Temp/opencode/qa';
fs.mkdirSync(OUT, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => {
  const t = m.type();
  if (t === 'error') logs.push(`[error] ${m.text().slice(0, 300)}`);
});
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('SHOT', name);
};
const scrollTo = async (y, settle = 900) => {
  await page.evaluate((yy) => {
    const l = window.__lenis;
    if (l) l.scrollTo(yy, { immediate: true, force: true });
    else window.scrollTo(0, yy);
  }, y);
  await wait(settle);
};
const rect = (sel, off = 0) =>
  page.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.top + window.scrollY + o;
    },
    [sel, off],
  );
const scrollToSel = async (sel, off = 0, settle = 900) => {
  const y = await rect(sel, off);
  if (y == null) return console.log('MISSING', sel);
  await scrollTo(Math.max(0, y), settle);
  return y;
};
const go = async (path, waitMs = 3200) => {
  await page.evaluate((p) => {
    const link = [...document.querySelectorAll('header a')].find((a) => a.getAttribute('href') === p);
    if (link) link.click();
  }, path);
  await wait(waitMs);
};
const headerInfo = () =>
  page.evaluate(() => {
    const h = document.querySelector('header');
    const probe = [...document.querySelectorAll('[data-nav-theme]')]
      .filter((n) => {
        const r = n.getBoundingClientRect();
        return r.top <= 50 && r.bottom > 50;
      })
      .map((n) => n.tagName + '[' + n.getAttribute('data-nav-theme') + ']');
    return { dark: h?.className.includes('text-limestone'), probe };
  });

try {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await wait(6200);
  await shot('f01-home-hero');
  console.log('home header', JSON.stringify(await headerInfo()));

  // Studio
  await go('/studio', 4200);
  await shot('f02-studio-hero');
  console.log('studio header', JSON.stringify(await headerInfo()));

  // Case study via direct SPA route change using history + popstate? use header -> portfolio -> open card
  await go('/portfolio', 3600);
  console.log('portfolio header', JSON.stringify(await headerInfo()));
  await page.evaluate(() => document.querySelector('main a[href^="/portfolio/"]')?.click());
  await wait(4200);
  await shot('f03-case-hero');
  const axoTop = await rect('[aria-label="Lighting mode"]', -340);
  if (axoTop != null) {
    await scrollTo(axoTop, 1800);
    await shot('f04-axo-day');
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('[aria-label="Lighting mode"] button')];
      btns.find((b) => b.textContent.includes('Evening'))?.click();
    });
    await wait(2200);
    await shot('f05-axo-evening');
  }

  // Services
  await go('/services', 3600);
  await shot('f06-services-hero');
  await scrollTo(2550, 1800);
  await shot('f07-services-late');

  // Atelier
  await go('/atelier', 4200);
  await shot('f08-atelier');
  await scrollToSel('[aria-label="Material specifications"]', -40, 1400);
  await shot('f09-atelier-dossier');
} catch (e) {
  console.log('FLOW ERROR', e.message);
}

console.log('--- LOGS ---');
for (const l of logs) console.log(l);
await browser.close();
