import { chromium } from 'playwright-core';
import fs from 'node:fs';

const BASE = 'http://localhost:5199';
const OUT = 'C:/Users/mohit/AppData/Local/Temp/opencode/qa';
fs.mkdirSync(OUT, { recursive: true });
const flow = process.argv[2] || 'home';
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
  if (t === 'error' || t === 'warning') logs.push(`[${t}] ${m.text().slice(0, 500)}`);
});
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
page.on('requestfailed', (r) => logs.push(`[reqfail] ${r.url()}`));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name, opts = {}) => {
  await page.screenshot({ path: `${OUT}/${name}.png`, ...opts });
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
  if (y == null) {
    console.log('MISSING', sel);
    return null;
  }
  await scrollTo(Math.max(0, y), settle);
  return y;
};
const logLayout = async (tag) => {
  const info = await page.evaluate(() => ({
    title: document.title,
    path: location.pathname,
    scrollY: Math.round(window.scrollY),
    h: document.documentElement.scrollHeight,
    canvases: [...document.querySelectorAll('canvas')].map((c) => {
      const r = c.getBoundingClientRect();
      return [Math.round(r.top), Math.round(r.width), Math.round(r.height)];
    }),
    headerTheme: document.querySelector('header')?.className.includes('text-limestone') ? 'dark' : 'light',
  }));
  console.log('STATE', tag, JSON.stringify(info));
};

try {
  if (flow === 'home') {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await wait(1700);
    await shot('01-preloader');
    await wait(4200);
    await logLayout('home-hero');
    await shot('02-home-hero');

    const bpTop = await rect('[aria-label^="Blueprint to Volume"]');
    const bpH = await page.evaluate(() => document.querySelector('[aria-label^="Blueprint to Volume"]').offsetHeight);
    const total = bpH - 900;
    console.log('BP', bpTop, bpH, total);
    for (const [name, t] of [
      ['10', 0.1],
      ['32', 0.32],
      ['5', 0.5],
      ['68', 0.68],
      ['88', 0.88],
      ['99', 1.0],
    ]) {
      await scrollTo(bpTop + total * t + 2, 1500);
      await shot(`03-bp-${name}`);
    }

    await scrollToSel('[aria-label="The practice"]', -80);
    await shot('04-practice');
    await scrollToSel('[aria-label="Selected works"]', -60);
    await shot('05-showcase-a');
    await scrollToSel('[aria-label="Selected works"]', 620);
    await shot('05-showcase-b');
    await scrollToSel('[aria-label="Selected works"]', 1500);
    await shot('05-showcase-c');
    await scrollToSel('[aria-label="Our manifesto"]', 250);
    await shot('06-manifesto-a');
    await scrollToSel('[aria-label="Our manifesto"]', 950);
    await shot('06-manifesto-b');
    await scrollToSel('[aria-label="The Material Atelier"]', -40);
    await shot('07-atelier-teaser');
    await scrollToSel('[aria-label="Services and process"]', -40);
    await shot('08-services-teaser');
    await scrollToSel('[aria-label="Press and recognition"]', -80);
    await shot('09-press');
    await page.evaluate(() => {
      const l = window.__lenis;
      if (l) l.scrollTo(999999, { immediate: true, force: true });
    });
    await wait(900);
    await shot('10-footer');
    await logLayout('home-end');
  }

  if (flow === 'routes') {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await wait(5600);
    await logLayout('start');

    const go = async (label, path, waitMs = 2300) => {
      await page.evaluate((p) => {
        const link = [...document.querySelectorAll('header a')].find((a) => a.getAttribute('href') === p);
        if (link) link.click();
      }, path);
      await wait(waitMs);
      await logLayout(label);
    };

    // Portfolio (client-side transition)
    await page.evaluate(() => document.querySelector('header a[href="/portfolio"]').click());
    await wait(700);
    await shot('r01-curtain-mid');
    await wait(1700);
    await logLayout('portfolio');
    await shot('r02-portfolio-hero');
    await scrollToSel('[aria-label="Project collection"]', -100, 1100);
    await shot('r03-portfolio-grid');
    await scrollToSel('[aria-label="Project collection"]', 700, 1100);
    await shot('r04-portfolio-grid2');
    // toggle index view
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('[aria-label="Switch portfolio view"] button')];
      btns.find((b) => b.textContent.includes('Index'))?.click();
    });
    await wait(900);
    // hover a row
    const rows = await page.$$('[aria-label="Project collection"] li, [aria-label="Project collection"] a');
    await scrollToSel('[aria-label="Project collection"]', -220, 700);
    await page.mouse.move(500, 480);
    await wait(500);
    await shot('r05-portfolio-index');

    // Case study via first link
    await page.evaluate(() => {
      const links = [...document.querySelectorAll('main a[href^="/portfolio/"]')];
      links[0]?.click();
    });
    await wait(2500);
    await logLayout('case-study');
    await shot('r06-case-hero');
    await scrollToSel('[aria-label="The commission"]', -40, 900);
    await shot('r07-case-commission');
    // axonometric section: scroll near viewer
    await page.evaluate(() => window.scrollBy(0, 520));
    await wait(1400);
    await shot('r08-case-commission-b');
    const axoTop = await rect('[aria-label="Lighting mode"]', -340);
    if (axoTop != null) {
      await scrollTo(axoTop, 1800);
      await shot('r09-axo-day');
      await page.evaluate(() => {
        const btns = [...document.querySelectorAll('[aria-label="Lighting mode"] button')];
        btns.find((b) => b.textContent.includes('Evening'))?.click();
      });
      await wait(2000);
      await shot('r10-axo-evening');
    } else console.log('no lighting mode found');
    await scrollToSel('[aria-label="Raw shell to finished interior"]', -40, 1200);
    await shot('r11-beforeafter');
    await scrollToSel('[aria-label="Details and rooms"]', -60, 1000);
    await shot('r12-details');
    await page.evaluate(() => {
      const l = window.__lenis;
      if (l) l.scrollTo(999999, { immediate: true, force: true });
    });
    await wait(1000);
    await shot('r13-case-footer');

    // Atelier via header
    await page.evaluate(() => document.querySelector('header a[href="/atelier"]').click());
    await wait(2300);
    await logLayout('atelier');
    await shot('r14-atelier');
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('[aria-label="Material swatches"] button')];
      btns[3]?.click();
    });
    await wait(1200);
    await shot('r15-atelier-brass');
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('[aria-label="Material swatches"] button')];
      btns[1]?.click();
    });
    await wait(1100);
    await shot('r16-atelier-oak');
    // sun slider set to 21:00
    await page.evaluate(() => {
      const el = document.querySelector('input[aria-label^="Sun angle"]');
      if (el) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(el, '19.7');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await wait(2000);
    await shot('r17-atelier-dusk');
    await scrollToSel('[aria-label="Material specifications"]', -40, 1000);
    await shot('r18-atelier-dossier');

    // Services via header
    await page.evaluate(() => document.querySelector('header a[href="/services"]').click());
    await wait(2400);
    await logLayout('services');
    await shot('r19-services-hero');
    await scrollToSel('[aria-label="The four phases of our process"]', 380, 1200);
    await shot('r20-services-phase1');
    await scrollToSel('[aria-label="The four phases of our process"]', 1450, 1300);
    await shot('r21-services-phase2');
    await scrollToSel('[aria-label="The four phases of our process"]', 2500, 1400);
    await shot('r22-services-phase3');
    await scrollToSel('[aria-label="The four phases of our process"]', 3500, 1500);
    await shot('r23-services-phase4');
    await scrollToSel('[aria-label="Bespoke engagement matrix"]', -40, 1100);
    await shot('r24-services-matrix');

    // Studio via header
    await page.evaluate(() => document.querySelector('header a[href="/studio"]').click());
    await wait(2400);
    await logLayout('studio');
    await shot('r25-studio-hero');
    await scrollToSel('[aria-label="The studio story"]', -40, 1000);
    await shot('r26-studio-story');
    await scrollToSel('[aria-label="Studio philosophy in one sentence"]', -40, 1000);
    await shot('r27-studio-quote');
    await scrollToSel('[aria-label="The founding partners"]', 80, 1000);
    await shot('r28-studio-founders');
    await page.evaluate(() => {
      const img = document.querySelector('[aria-label="The founding partners"] article img');
      img?.parentElement?.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
    });
    await scrollToSel('[aria-label="The founding partners"]', 330, 800);
    await page.hover('[aria-label="The founding partners"] article .group');
    await wait(900);
    await shot('r29-studio-founder-hover');
    await scrollToSel('[aria-label="Our four principles"]', -40, 1000);
    await shot('r30-studio-principles');
    await scrollToSel('[aria-label="Studio timeline"]', 260, 1100);
    await shot('r31-studio-timeline');
    await scrollToSel('[aria-label="Awards and publications"]', -40, 1000);
    await shot('r32-studio-awards');
    await scrollToSel('[aria-label="Visit the studio or begin a commission"]', -40, 1000);
    await shot('r33-studio-visit');

    // Inquire via header CTA
    await page.evaluate(() => document.querySelector('header a[href="/inquire"]').click());
    await wait(2500);
    await logLayout('inquire');
    await shot('r34-inquire-step1');
    // step through
    await page.click('[aria-label="Step 1: Typology"]');
    await wait(700);
    await page.click('button[aria-pressed]');
    await wait(500);
    await shot('r35-inquire-typology-selected');
    await page.click('button:has-text("Continue")');
    await wait(1000);
    await shot('r36-inquire-step2');
    await page.fill('#brief-location', 'Worli, Mumbai');
    await wait(500);
    await page.click('button:has-text("Continue")');
    await wait(1000);
    await shot('r37-inquire-step3');
    await page.click('[aria-label="Sensibility options"] button');
    await wait(500);
    await page.click('button:has-text("Continue")');
    await wait(1000);
    await shot('r38-inquire-step4');
    await page.fill('#brief-name', 'Aditi Rao');
    await page.fill('#brief-email', 'aditi@example.com');
    await page.fill('#brief-notes', 'A sea-facing 4BHK in Worli; long evenings and a room for my mother’s books.');
    await page.click('[aria-label="Preferred timeline"] button');
    await wait(300);
    await shot('r39-inquire-step4-filled');
    await page.click('button:has-text("Seal & Request Commission")');
    await wait(1300);
    await shot('r40-inquire-dossier');
    await page.evaluate(() => {
      const el = document.querySelector('#commission-dossier');
      if (el) el.scrollTo(0, 560);
    });
    await wait(700);
    await shot('r41-inquire-dossier-bottom');
  }

  if (flow === 'mobile') {
    const mctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    });
    const mp = await mctx.newPage();
    const mlogs = [];
    mp.on('console', (m) => {
      if (m.type() === 'error') mlogs.push(m.text().slice(0, 400));
    });
    mp.on('pageerror', (e) => mlogs.push('ERR ' + e.message));
    const mwait = (ms) => mp.waitForTimeout(ms);
    const mshot = async (name) => {
      await mp.screenshot({ path: `${OUT}/${name}.png` });
      console.log('SHOT', name);
    };
    const mscroll = async (sel, off = 0, settle = 1000) => {
      const y = await mp.evaluate(
        ([s, o]) => {
          const el = document.querySelector(s);
          if (!el) return null;
          return el.getBoundingClientRect().top + window.scrollY + o;
        },
        [sel, off],
      );
      if (y == null) return console.log('MISSING', sel);
      await mp.evaluate((yy) => {
        const l = window.__lenis;
        if (l) l.scrollTo(yy, { immediate: true, force: true });
        else window.scrollTo(0, yy);
      }, Math.max(0, y));
      await mwait(settle);
    };

    // Home
    await mp.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await mwait(1900);
    await mshot('m00-preloader');
    await mwait(4000);
    await mshot('m01-home-hero');
    const bpTop = await mp.evaluate(() => {
      const el = document.querySelector('[aria-label^="Blueprint to Volume"]');
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    });
    const bpH = await mp.evaluate(() => document.querySelector('[aria-label^="Blueprint to Volume"]')?.offsetHeight);
    if (bpTop != null) {
      await mp.evaluate((y) => window.__lenis?.scrollTo(y, { immediate: true, force: true }), bpTop + (bpH - 844) * 0.5);
      await mwait(1400);
      await mshot('m02-home-blueprint');
    }
    await mscroll('[aria-label="Selected works"]', 200);
    await mshot('m03-home-showcase');
    await mscroll('[aria-label="Our manifesto"]', 500);
    await mshot('m04-home-manifesto');
    await mscroll('[aria-label="The Material Atelier"]', 100);
    await mshot('m05-home-atelier');
    await mscroll('[aria-label="Services and process"]', 100);
    await mshot('m06-home-services');

    // Mobile menu open
    await mp.evaluate(() => window.__lenis?.scrollTo(0, { immediate: true, force: true }));
    await mwait(600);
    await mp.click('header button[aria-label="Open menu"]');
    await mwait(1100);
    await mshot('m07-menu-open');
    await mp.click('header button[aria-label="Close menu"]');
    await mwait(900);

    // Portfolio
    await mp.goto(BASE + '/portfolio', { waitUntil: 'domcontentloaded' });
    await mwait(5600);
    await mshot('m08-portfolio-hero');
    await mscroll('[aria-label="Project collection"]', -120, 1200);
    await mshot('m09-portfolio-grid');

    // Case study
    await mp.goto(BASE + '/portfolio/arched-house', { waitUntil: 'domcontentloaded' });
    await mwait(5600);
    await mshot('m10-case-hero');
    await mscroll('[aria-label="Lighting mode"]', -420, 1600);
    await mshot('m11-case-axo');
    await mscroll('[aria-label="Raw shell to finished interior"]', -40, 1200);
    await mshot('m12-case-beforeafter');

    // Atelier
    await mp.goto(BASE + '/atelier', { waitUntil: 'domcontentloaded' });
    await mwait(5600);
    await mshot('m13-atelier');

    // Services
    await mp.goto(BASE + '/services', { waitUntil: 'domcontentloaded' });
    await mwait(5600);
    await mshot('m14-services-hero');
    await mscroll('[aria-label="The four phases of our process"]', 520, 1400);
    await mshot('m15-services-chapter');
    await mscroll('[aria-label="Bespoke engagement matrix"]', 260, 1100);
    await mshot('m16-services-matrix');

    // Studio
    await mp.goto(BASE + '/studio', { waitUntil: 'domcontentloaded' });
    await mwait(5600);
    await mshot('m17-studio-hero');
    await mscroll('[aria-label="The founding partners"]', 260, 900);
    await mshot('m18-studio-founders');
    await mscroll('[aria-label="Studio timeline"]', 300, 1000);
    await mshot('m19-studio-timeline');

    // Inquire
    await mp.goto(BASE + '/inquire', { waitUntil: 'domcontentloaded' });
    await mwait(5600);
    await mshot('m20-inquire-top');
    await mscroll('[aria-label="Step 1: Typology"]', -100, 900);
    await mshot('m21-inquire-step1');
    await mp.click('[aria-label="Step 1: Typology"]');
    await mp.click('[aria-label="Step 1: Typology"] ~ *');
    // simpler: click first typology via label
    const pressed = await mp.evaluate(() => {
      const btn = [...document.querySelectorAll('fieldset button[aria-pressed]')][0];
      btn?.click();
      return !!btn;
    });
    console.log('clicked typology', pressed);
    await mwait(600);
    await mp.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Continue'))?.click());
    await mwait(1100);
    await mshot('m22-inquire-step2');
    console.log('mobileLogs', JSON.stringify(mlogs));
  }
} catch (e) {
  console.log('QA_ERROR', e.message);
  try {
    await shot('error-state');
  } catch {}
}

console.log('--- LOGS ---');
console.log(logs.length ? logs.join('\n') : 'no console errors/warnings');
await browser.close();
