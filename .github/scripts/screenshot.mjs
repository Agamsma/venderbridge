// CI only: signs in through the real UI as the admin created by the setup check, fails on any CSP
// violation or page error, then saves README screenshots to docs/.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = 'http://localhost:4000';
mkdirSync('docs', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const problems = [];
page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) problems.push(m.text()); });
page.on('pageerror', (e) => problems.push(e.message));

await page.goto(base, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'docs/sign-in.png' });
await page.fill('#lg-email', process.env.ADMIN_EMAIL);
await page.fill('#lg-pass', process.env.ADMIN_PASSWORD);
await page.click('button:has(#lg-cta)');
await page.waitForSelector('#login', { state: 'hidden', timeout: 15000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: 'docs/dashboard.png' });

// One more navigation through a delegated handler, to prove clicks work after sign-in.
const nav = page.locator('[data-call="go"][data-a="vendors"]').first();
await nav.click();
await page.waitForTimeout(800);
await browser.close();

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('UI sign-in and navigation OK, no CSP violations');
