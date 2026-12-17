import { describe, expect, it } from 'vitest';
import {
  COMMITTED_DISCOUNT,
  computeLine,
  computeReport,
  costFor,
  pickRecommendation,
  ROUTING_EASY_SHARE,
} from '../src/lib/costEngine';
import type { ModelPrice, WorkloadLine } from '../src/lib/types';

const frontier: ModelPrice = {
  id: 'frontier', provider: 'openai', label: 'Frontier', tier: 4,
  inputPerMTok: 10, outputPerMTok: 30, cacheReadPerMTok: 2.5, cacheWritePerMTok: 12.5,
  batchDiscount: 0.5, sourceUrl: 'x', checkedOn: '2026-12-17', verified: true,
};
const mid: ModelPrice = {
  id: 'mid', provider: 'openai', label: 'Mid', tier: 2,
  inputPerMTok: 1, outputPerMTok: 3, cacheReadPerMTok: 0.25, cacheWritePerMTok: 1.25,
  batchDiscount: 0.5, sourceUrl: 'x', checkedOn: '2026-12-17', verified: true,
};
const small: ModelPrice = {
  id: 'small', provider: 'groq', label: 'Small', tier: 1,
  inputPerMTok: 0.1, outputPerMTok: 0.2, cacheReadPerMTok: 0.05, cacheWritePerMTok: 0.1,
  batchDiscount: 0, sourceUrl: 'x', checkedOn: '2026-12-17', verified: true,
};
const models = [frontier, mid, small];

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'l1',
    label: 'Support bot',
    provider: 'openai',
    modelId: 'frontier',
    requestsPerMonth: 100_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 500,
    taskType: 'chat',
    quality: 'good_enough',
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

describe('cost engine', () => {
  it('prices a line from per-million token rates', () => {
    const cost = costFor(frontier, { requestsPerMonth: 1_000, avgInputTokens: 1_000, avgOutputTokens: 1_000 });
    expect(cost).toBeCloseTo(40, 5);
  });

  it('recommends the cheapest model that still meets the quality bar', () => {
    const chosen = pickRecommendation(line({ quality: 'good_enough' }), models);
    expect(chosen.id).toBe('mid');
    const strict = pickRecommendation(line({ quality: 'frontier' }), models);
    expect(strict.id).toBe('frontier');
  });

  it('savings across levers add up to current minus optimised, with nothing counted twice', () => {
    const result = computeLine(
      line({ repeatedPrefixShare: 0.6, batchableShare: 0.5 }),
      models,
    );
    const leverTotal = result.levers.reduce((sum, l) => sum + l.monthlySaving, 0);
    expect(leverTotal).toBeCloseTo(result.currentMonthlyCost - result.optimisedMonthlyCost, 1);
    expect(result.optimisedMonthlyCost).toBeLessThan(result.currentMonthlyCost);
  });

  it('never claims a caching saving on a model that was replaced', () => {
    const withDowngrade = computeLine(line({ repeatedPrefixShare: 0.5 }), models);
    const cacheLever = withDowngrade.levers.find((l) => l.lever === 'caching');
    expect(cacheLever).toBeDefined();
    // the cache saving must be priced off the replacement model, not the original
    const cachedTokens = 100_000 * 2_000 * 0.5;
    const expected =
      (cachedTokens / 1_000_000) * mid.inputPerMTok -
      ((cachedTokens / 1_000_000) * mid.cacheReadPerMTok +
        (cachedTokens / 1_000_000) * mid.cacheWritePerMTok * 0.1);
    expect(cacheLever!.monthlySaving).toBeCloseTo(expected, 1);
    expect(cacheLever!.appliedTo).toBe('mid');
  });

  it('applies routing to the remaining traffic only, after caching and batch', () => {
    const result = computeLine(line({ repeatedPrefixShare: 0.4, batchableShare: 0.5 }), models);
    const order = result.levers.map((l) => l.lever);
    expect(order.indexOf('routing')).toBeGreaterThan(order.indexOf('batch'));
    const routing = result.levers.find((l) => l.lever === 'routing');
    expect(routing).toBeDefined();
    expect(routing!.monthlySaving).toBeLessThan(result.currentMonthlyCost * ROUTING_EASY_SHARE);
  });

  it('only offers committed capacity once the bill is worth a contract', () => {
    const tiny = computeLine(
      line({ requestsPerMonth: 100, avgInputTokens: 100, avgOutputTokens: 50 }),
      models,
    );
    expect(tiny.levers.some((l) => l.lever === 'committed')).toBe(false);
    const big = computeLine(line({ quality: 'frontier' }), models);
    expect(big.levers.some((l) => l.lever === 'committed')).toBe(true);
    expect(COMMITTED_DISCOUNT).toBeGreaterThan(0);
  });

  it('says so honestly when there is nothing to save', () => {
    const efficient = computeLine(
      line({ modelId: 'small', quality: 'cheapest', requestsPerMonth: 50 }),
      models,
    );
    expect(efficient.monthlySaving).toBeLessThan(50);
    const report = computeReport([line({ modelId: 'small', quality: 'cheapest', requestsPerMonth: 50 })], models);
    expect(report.verdict).toBe('none');
  });
});
