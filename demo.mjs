import { chromium } from 'playwright';

const OUT = '/downloads/credex-demo';
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: OUT, size: { width: 1280, height: 720 } },
});
const page = await context.newPage();

// Deliberate pacing: the recording is meant to be watchable at 1x, not a
// speed-run, so every hold is stretched.
const pause = (ms) => page.waitForTimeout(Math.round(ms * 2));

await page.goto('https://credex-app.vercel.app/', { waitUntil: 'networkidle' });
await pause(2500);

// The plain-English intake, typed at human speed.
const box = page.locator('textarea').first();
await box.click();
await box.type(
  'We run a support bot on a frontier model, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.',
  { delay: 18 },
);
await pause(1200);
await page.getByRole('button', { name: 'Read my description' }).click();

// The model call, then the review screen it fills in.
await page.waitForFunction(
  () => !document.body.innerText.includes('Reading it...'),
  { timeout: 45000 },
);
await pause(2500);
await page.mouse.wheel(0, 420);
await pause(2000);
await page.mouse.wheel(0, 500);
await pause(1800);

await page.getByRole('button', { name: 'Show me the savings' }).click();
await page.waitForURL('**/report', { timeout: 20000 });
await pause(2500);

// The report: headline, lever chart, line by line.
await page.mouse.wheel(0, 380);
await pause(2200);
await page.mouse.wheel(0, 420);
await pause(2200);
await page.mouse.wheel(0, 520);
await pause(2000);

// The share loop.
const share = page.getByRole('button', { name: 'Create a share link' });
await share.scrollIntoViewIfNeeded();
await pause(1200);
await share.click();
await pause(3500);
const link = page.locator('a[href*="/r/"]').first();
const url = await link.getAttribute('href');
await pause(2000);
await page.goto(url, { waitUntil: 'networkidle' });
await pause(2500);
await page.mouse.wheel(0, 420);
await pause(2200);
await page.mouse.wheel(0, 420);
await pause(2500);

await context.close();
await browser.close();
console.log('video saved in', OUT, 'share', url);
