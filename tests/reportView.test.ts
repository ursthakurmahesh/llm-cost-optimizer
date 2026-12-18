import { describe, expect, it } from 'vitest';
import { computeReport } from '../src/lib/costEngine';
import { buildReportView } from '../src/lib/reportView';
import type { ModelPrice, WorkloadLine } from '../src/lib/types';

const frontier: ModelPrice = {
  id: 'frontier', provider: 'openai', label: 'Frontier', tier: 4,
  inputPerMTok: 10, outputPerMTok: 30, cacheReadPerMTok: 2.5, cacheWritePerMTok: 12.5,
  batchDiscount: 0.5, sourceUrl: 'x', checkedOn: '2026-12-18', verified: true,
};
const mid: ModelPrice = {
  id: 'mid', provider: 'openai', label: 'Mid', tier: 2,
  inputPerMTok: 1, outputPerMTok: 3, cacheReadPerMTok: 0.25, cacheWritePerMTok: 1.25,
  batchDiscount: 0.5, sourceUrl: 'x', checkedOn: '2026-12-18', verified: true,
};
const models = [frontier, mid];

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'l1', label: 'Support bot', provider: 'openai', modelId: 'frontier',
    requestsPerMonth: 200000, avgInputTokens: 2000, avgOutputTokens: 500,
    taskType: 'chat', quality: 'good_enough', repeatedPrefixShare: 0.5, batchableShare: 0.4,
    ...overrides,
  };
}

describe('report view model', () => {
  it('headline numbers match the engine', () => {
    const report = computeReport([line()], models);
    const view = buildReportView(report);
    expect(view.headline.currentMonthly).toBe(report.currentMonthlyCost);
    expect(view.headline.annualSaving).toBeCloseTo(report.monthlySaving * 12, 1);
    expect(view.headline.savingPercent).toBeGreaterThan(0);
  });

  it('lever bars are shares of the total saving and sum to about 100%', () => {
    const view = buildReportView(computeReport([line()], models));
    const total = view.leverBars.reduce((s, b) => s + b.shareOfSaving, 0);
    expect(view.leverBars.length).toBeGreaterThan(0);
    expect(total).toBeGreaterThanOrEqual(95);
    expect(total).toBeLessThanOrEqual(105);
  });

  it('every line carries its options and a reason', () => {
    const view = buildReportView(computeReport([line()], models));
    expect(view.lines[0].reason.length).toBeGreaterThan(10);
    expect(view.lines[0].options).toHaveLength(2);
  });

  it('speaks honestly when there is nothing to save', () => {
    const view = buildReportView(
      computeReport([line({ modelId: 'mid', quality: 'cheapest', requestsPerMonth: 50 })], models),
    );
    expect(view.verdict.kind).toBe('none');
    expect(view.verdict.cta).toBe('notify');
    expect(view.verdict.body).toContain('will not invent savings');
  });

  it('offers Meterline only for a large saving', () => {
    const view = buildReportView(computeReport([line()], models));
    expect(view.verdict.cta).toBe('meterline');
  });
});

describe('the line ladder reconciles with the table', () => {
  it('model swap cost minus the later levers equals the optimised total', () => {
    const view = buildReportView(computeReport([line()], models));
    for (const row of view.lines) {
      expect(row.afterModelSwapCost - row.leversAfterSwapTotal).toBeCloseTo(
        row.optimisedMonthlyCost,
        1,
      );
    }
  });

  it('the model swap cost equals the recommended option in the table', () => {
    const view = buildReportView(computeReport([line()], models));
    for (const row of view.lines) {
      const recommended = row.options.find((o) => o.modelId === row.toModelId);
      expect(recommended).toBeDefined();
      expect(recommended!.monthlyCost).toBeCloseTo(row.afterModelSwapCost, 1);
    }
  });
});
