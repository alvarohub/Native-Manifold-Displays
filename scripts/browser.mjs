// Headless-browser helpers shared by scripts/shot.mjs and tests/smoke.mjs.
// WebGL runs on SwiftShader so no GPU is needed (slow but deterministic enough for smoke tests).
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const IGNORED = /GPU stall|GL Driver Message|Failed to load resource.*(favicon|cdn\.jsdelivr)/i;

export async function openBrowser() {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
  });
  const close = async () => {
    await browser.close();
    server.close();
  };
  return { browser, base, close };
}

// Fraction of pixels that differ noticeably from the page background (top-left pixel).
async function inkFraction(browser, png) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let ink = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 24) ink++;
      }
      return ink / (d.length / 4);
    }, png.toString('base64'));
  } finally {
    await page.close();
  }
}

// Load `url`, collect console errors / uncaught exceptions, and screenshot at each cumulative delay (ms).
export async function visit(browser, url, { delays = [3000], size = { width: 960, height: 600 }, actions } = {}) {
  const page = await browser.newPage({ viewport: size });
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !IGNORED.test(m.text())) errors.push(`console.error: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => {
    if (!/jsdelivr|googleapis|gstatic/.test(r.url())) errors.push(`requestfailed: ${r.url()}`);
  });
  const shots = [];
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    if (actions) await actions(page);
    for (const d of delays) {
      await page.waitForTimeout(d);
      const png = await page.screenshot();
      shots.push({ png, ink: await inkFraction(page.context().browser(), png) });
    }
  } catch (e) {
    errors.push(`visit failed: ${e.message}`);
  } finally {
    await page.close();
  }
  return { errors, shots };
}
