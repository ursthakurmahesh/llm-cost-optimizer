import { describe, expect, it } from 'vitest';
import { handleIntake, reconcileLine, type IntakeDeps } from '../src/lib/intakeService';
import { createRateLimiter } from '../src/lib/rateLimit';
import type { ModelCallResult } from '../src/lib/llmClient';
import type { Lead, SharedReport, Store } from '../src/lib/store';
import type { ExtractedLine } from '../src/lib/intakeSchema';
import { MODELS } from '../src/lib/pricing';

function memoryStore(spentToday = 0): Store & { leads: Lead[]; reports: SharedReport[] } {
  const leads: Lead[] = [];
  const reports: SharedReport[] = [];
  const spend = new Map<string, number>([['2026-12-18', spentToday]]);
  return {
    leads,
    reports,
    async saveReport(report) {
      reports.push(report);
    },
    async getReport(id) {
      return reports.find((r) => r.id === id) ?? null;
    },
    async saveLead(lead) {
      leads.push(lead);
    },
    async llmSpendOn(day) {
      return spend.get(day) ?? 0;
    },
    async addLlmSpend(day, amount) {
      const total = (spend.get(day) ?? 0) + amount;
      spend.set(day, total);
      return total;
    },
  };
}

const goodJson = JSON.stringify({
  lines: [
    {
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
      inferred: ['avgInputTokens'],
    },
  ],
  missing: ['How many tickets a month does the nightly job handle?'],
});

function deps(overrides: Partial<IntakeDeps> & { callResult?: ModelCallResult } = {}): IntakeDeps {
  const { callResult, ...rest } = overrides;
  return {
    limiter: createRateLimiter({ limit: 5, windowMs: 60_000, now: () => 0 }),
    store: memoryStore(),
    callModel: async () =>
      callResult ?? { ok: true, raw: goodJson, inputTokens: 400, outputTokens: 300 },
    now: () => new Date('2026-12-18T10:00:00Z'),
    capUsd: 5,
    ...rest,
  };
}

describe('plain-English intake', () => {
  it('refuses an empty description without calling the model', async () => {
    let called = false;
    const result = await handleIntake(
      { description: '   ', ip: '1.1.1.1' },
      deps({
        callModel: async () => {
          called = true;
          return { ok: true, raw: goodJson, inputTokens: 1, outputTokens: 1 };
        },
      }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('empty');
    expect(called).toBe(false);
  });

  it('refuses a description over the length limit', async () => {
    const result = await handleIntake({ description: 'x'.repeat(2001), ip: '1.1.1.1' }, deps());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('too_long');
  });

  it('rate limits a second attempt when the window allows one', async () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: () => 0 });
    const first = await handleIntake({ description: 'support bot', ip: '2.2.2.2' }, deps({ limiter }));
    const second = await handleIntake({ description: 'support bot', ip: '2.2.2.2' }, deps({ limiter }));
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.reason).toBe('rate_limited');
  });

  it('stops at the daily cap before spending anything', async () => {
    const store = memoryStore(4.999);
    let called = false;
    const result = await handleIntake(
      { description: 'support bot', ip: '3.3.3.3' },
      deps({
        store,
        callModel: async () => {
          called = true;
          return { ok: true, raw: goodJson, inputTokens: 1, outputTokens: 1 };
        },
      }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('daily_cap');
    expect(called).toBe(false);
  });

  it('falls back with a reason when the key is missing or the call times out', async () => {
    const noKey = await handleIntake(
      { description: 'support bot', ip: '4.4.4.4' },
      deps({ callResult: { ok: false, reason: 'no_key', detail: 'LLM_API_KEY is not set' } }),
    );
    expect(noKey.ok).toBe(false);
    if (!noKey.ok) expect(noKey.reason).toBe('no_key');

    const timeout = await handleIntake(
      { description: 'support bot', ip: '4.4.4.5' },
      deps({ callResult: { ok: false, reason: 'timeout', detail: 'slow' } }),
    );
    expect(timeout.ok).toBe(false);
    if (!timeout.ok) expect(timeout.reason).toBe('timeout');
  });

  it('rejects model output that is not the schema', async () => {
    const result = await handleIntake(
      { description: 'support bot', ip: '5.5.5.5' },
      deps({ callResult: { ok: true, raw: 'Sure! Here is the JSON you asked for.', inputTokens: 10, outputTokens: 10 } }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('invalid_output');
  });

  it('returns form-ready lines and records the spend', async () => {
    const store = memoryStore();
    const result = await handleIntake({ description: 'support bot', ip: '6.6.6.6' }, deps({ store }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].modelId).toBe('gpt-6.3-astra');
    expect(result.lines[0].id).toBe('intake-1');
    expect(result.missing[0]).toContain('nightly job');
    expect(await store.llmSpendOn('2026-12-18')).toBeGreaterThan(0);
  });
});

describe('reconciling extracted lines with the price table', () => {
  const base: ExtractedLine = {
    label: 'Tagging',
    provider: 'anthropic',
    modelId: 'a-model-that-does-not-exist',
    requestsPerMonth: 1000,
    avgInputTokens: 100,
    avgOutputTokens: 20,
    taskType: 'classification',
    quality: 'cheapest',
    repeatedPrefixShare: 0,
    batchableShare: 1,
    inferred: [],
  };

  it('replaces an unknown model with the provider mid-tier and marks it inferred', () => {
    const line = reconcileLine(base, 0);
    const mid = MODELS.filter((m) => m.provider === 'anthropic').sort((a, b) => a.tier - b.tier)[1];
    expect(line.modelId).toBe(mid.id);
    expect(line.inferred).toContain('modelId');
  });

  it('keeps a model that exists and belongs to the stated provider', () => {
    const known = MODELS.find((m) => m.provider === 'anthropic' && m.tier === 3)!;
    const line = reconcileLine({ ...base, modelId: known.id }, 0);
    expect(line.modelId).toBe(known.id);
    expect(line.inferred).not.toContain('modelId');
  });
});
