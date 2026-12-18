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
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
await page.goto('http://localhost:3100/', { waitUntil: 'networkidle' });
await page.evaluate((w) => localStorage.setItem('meterline.workload.v1', JSON.stringify(w)), workload);
await page.screenshot({ path: '/downloads/credex-form.png', fullPage: true });
await page.goto('http://localhost:3100/report', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: '/downloads/credex-report.png', fullPage: true });
console.log('shot ok');
await browser.close();
