#!/usr/bin/env node
// Screenshot one or more P3 HTML style tiles at desktop (1440x900) and mobile (390x844)
// using the Playwright installation bundled in <skill>/scripts.
// Usage: node screenshot_tile.mjs <.site-brief/style-tiles/a.html ...>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const files = process.argv.slice(2).map((f) => path.resolve(f));
if (!files.length) {
  console.error('Usage: node screenshot_tile.mjs <tile1.html> [tile2.html ...]');
  process.exit(2);
}

const VIEWPORTS = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];

const browser = await chromium.launch();
try {
  for (const file of files) {
    if (!fs.existsSync(file)) {
      console.error(`File not found: ${file}`);
      process.exitCode = 1;
      continue;
    }
    const base = file.replace(/\.html?$/i, '');
    const url = pathToFileURL(file).toString();
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext(vp);
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(200);
      const out = `${base}__${vp.name}.png`;
      await page.screenshot({ path: out, fullPage: true });
      console.log(`Saved ${out}`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
