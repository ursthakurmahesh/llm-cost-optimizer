import { describe, expect, it } from 'vitest';
import { createFileStore } from '../src/lib/store';
import { buildSharedReport } from '../src/lib/shareReport';
import type { WorkloadLine } from '../src/lib/types';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const line: WorkloadLine = {
  id: 'l1',
  label: 'Support bot',
  provider: 'openai',
  modelId: 'gpt-6.3-astra',
  requestsPerMonth: 40000,
  avgInputTokens: 2000,
  avgOutputTokens: 400,
  taskType: 'chat',
  quality: 'good_enough',
  repeatedPrefixShare: 0.6,
  batchableShare: 0.2,
};

function tempStore() {
  return createFileStore(mkdtempSync(join(tmpdir(), 'meterline-store-')));
}

describe('shared report store', () => {
  it('round-trips a report by id', async () => {
    const store = tempStore();
    const report = buildSharedReport([line], new Date('2026-12-18T10:00:00Z'), 'abc234defg');
    await store.saveReport(report);

    const found = await store.getReport('abc234defg');
    expect(found?.id).toBe('abc234defg');
    expect(found?.lines[0].label).toBe('Support bot');
    expect(found?.view.headline.currentMonthly).toBeCloseTo(report.view.headline.currentMonthly, 5);
  });

  it('returns null for an unknown id and for a traversal attempt', async () => {
    const store = tempStore();
    expect(await store.getReport('nosuchid')).toBeNull();
    expect(await store.getReport('../../etc/passwd')).toBeNull();
  });

  it('keeps leads and accumulates the daily LLM spend', async () => {
    const store = tempStore();
    await store.saveLead({
      id: 'lead-1',
      email: 'someone@example.com',
      company: 'Acme',
      role: 'CTO',
      spendBand: '1k-5k',
      reportId: 'abc234defg',
      kind: 'report',
      createdAt: new Date().toISOString(),
    });

    expect(await store.llmSpendOn('2026-12-18')).toBe(0);
    await store.addLlmSpend('2026-12-18', 0.004);
    const total = await store.addLlmSpend('2026-12-18', 0.006);
    expect(total).toBeCloseTo(0.01, 6);
    expect(await store.llmSpendOn('2026-12-19')).toBe(0);
  });
});
