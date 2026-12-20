import { chromium } from 'playwright';
const workload = { lines: [
  { id: 'line-1', label: 'Support bot', provider: 'openai', modelId: 'gpt-6.3-astra',
    requestsPerMonth: 40000, avgInputTokens: 1800, avgOutputTokens: 350, taskType: 'chat',
    quality: 'good_enough', repeatedPrefixShare: 0.6, batchableShare: 0 },
  { id: 'line-2', label: 'Nightly ticket tagging', provider: 'openai', modelId: 'gpt-6.2-sol',
    requestsPerMonth: 200000, avgInputTokens: 600, avgOutputTokens: 60, taskType: 'classification',
    quality: 'cheapest', repeatedPrefixShare: 0.2, batchableShare: 1 },
]};
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('https://credex-app.vercel.app/', { waitUntil: 'networkidle' });
await page.evaluate((w) => localStorage.setItem('meterline.workload.v1', JSON.stringify(w)), workload);
await page.screenshot({ path: '/downloads/live-form.png', fullPage: true });
await page.goto('https://credex-app.vercel.app/report', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: '/downloads/live-report.png', fullPage: true });
const share = page.getByRole('button', { name: 'Create a share link' });
await share.scrollIntoViewIfNeeded();
await share.click();
await page.waitForTimeout(2000);
const link = await page.locator('a[href*="/r/"]').first().getAttribute('href');
await page.screenshot({ path: '/downloads/live-report-lead.png', fullPage: true });
await page.goto(link, { waitUntil: 'networkidle' });
await page.screenshot({ path: '/downloads/live-share.png', fullPage: true });
const og = await page.locator('meta[property="og:image"]').getAttribute('content');
console.log('share', link);
console.log('og', og);
await browser.close();
