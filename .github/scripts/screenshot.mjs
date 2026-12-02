// CI only: signs in as the admin created by the setup check and saves README screenshots to docs/.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = 'http://localhost:4000';
mkdirSync('docs', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'docs/sign-in.png' });
await page.fill('#lg-email', process.env.ADMIN_EMAIL);
await page.fill('#lg-pass', process.env.ADMIN_PASSWORD);
await page.click('button:has-text("Sign in")');
await page.waitForTimeout(2500);
await page.screenshot({ path: 'docs/dashboard.png' });
await browser.close();
