import { describe, expect, it } from 'vitest';
import { buildSharedReport, createReportId, shareTitle, toPublicReport } from '../src/lib/shareReport';
import type { WorkloadLine } from '../src/lib/types';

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

describe('share ids', () => {
  it('are short, url-safe and free of look-alike characters', () => {
    const id = createReportId();
    expect(id).toMatch(/^[a-z0-9]{12}$/);
    expect(id).not.toMatch(/[01lo]/);
  });

  it('differ across calls', () => {
    const ids = new Set(Array.from({ length: 200 }, () => createReportId()));
    expect(ids.size).toBe(200);
  });
});

describe('the public payload', () => {
  it('carries the workload and the savings, and nothing personal', () => {
    const report = buildSharedReport([line], new Date('2026-12-18T10:00:00Z'), 'abc234defg');
    const payload = JSON.stringify(toPublicReport(report));

    expect(payload).toContain('Support bot');
    expect(payload.toLowerCase()).not.toContain('email');
    expect(payload.toLowerCase()).not.toContain('company');
  });

  it('names the annual saving in the title', () => {
    const report = buildSharedReport([line], new Date('2026-12-18T10:00:00Z'), 'abc234defg');
    expect(shareTitle(report.view.headline)).toMatch(/a year on the table/);
  });

  it('says so plainly when there is nothing to save', () => {
    expect(shareTitle({ currentMonthly: 10, optimisedMonthly: 10, monthlySaving: 0, annualSaving: 0, savingPercent: 0 })).toBe(
      'This LLM stack is already close to the floor',
    );
  });
});
