// Generates the README screenshots from a running dev server.
//
// Usage:
//   npm start                      # in one terminal (serves http://localhost:4200)
//   npm i -D playwright            # one-off, not committed as a dependency
//   node tools/capture-screenshots.mjs
//
// Override the target with BASE_URL=https://… node tools/capture-screenshots.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://localhost:4200';
const OUT = 'docs/screenshots';
const settle = (page) => page.waitForTimeout(400); // let fonts/animations settle

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });

  // Sign in with the first demo profile (administrator).
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.locator('.profile').first().click();
  await page.waitForURL('**/dashboard');
  await page.locator('.kpi').first().waitFor();
  await settle(page);
  await page.screenshot({ path: `${OUT}/dashboard.png` });

  // Kanban board.
  await page.getByRole('link', { name: 'Board production' }).click();
  await page.waitForURL('**/board');
  await page.locator('.column').first().waitFor();
  await settle(page);
  await page.screenshot({ path: `${OUT}/board.png` });

  // Order list → first order detail (risk callout + history).
  await page.getByRole('link', { name: 'Commandes' }).click();
  await page.waitForURL('**/orders');
  await page.locator('tr.row').first().click();
  await page.waitForURL('**/orders/**');
  await page.locator('.detail-head').waitFor();
  await settle(page);
  await page.screenshot({ path: `${OUT}/order-detail.png` });

  await browser.close();
  console.log(`Screenshots written to ${OUT}/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
