import type { LeverResult, LineResult, ReportResult } from './types';

export interface LeverBar {
  lever: LeverResult['lever'];
  label: string;
  monthlySaving: number;
  shareOfSaving: number;
}

export interface LineRow {
  lineId: string;
  label: string;
  fromModelId: string;
  toModelId: string;
  currentMonthlyCost: number;
  /** What the line costs on the recommended model, before the other levers. */
  afterModelSwapCost: number;
  optimisedMonthlyCost: number;
  monthlySaving: number;
  reason: string;
  /** Levers applied after the model swap, so the ladder adds up to the total. */
  leversAfterSwap: { lever: string; saving: number }[];
  leversAfterSwapTotal: number;
  options: { modelId: string; monthlyCost: number; tier: number; tradeoff: string }[];
}

export interface ReportView {
  headline: {
    currentMonthly: number;
    optimisedMonthly: number;
    monthlySaving: number;
    annualSaving: number;
    savingPercent: number;
  };
  lines: LineRow[];
  leverBars: LeverBar[];
  verdict: {
    kind: ReportResult['verdict'];
    title: string;
    body: string;
    cta: 'meterline' | 'notify' | 'none';
  };
}

const LEVER_LABELS: Record<LeverResult['lever'], string> = {
  downgrade: 'Cheaper model',
  caching: 'Prompt caching',
  batch: 'Batch pricing',
  routing: 'Routing easy traffic',
  committed: 'Committed capacity',
};

/**
 * Turns the engine's numbers into exactly what the page renders, so the layout
 * has no arithmetic in it and the numbers can be tested without a DOM.
 */
export function buildReportView(report: ReportResult): ReportView {
  const saving = report.monthlySaving;
  const current = report.currentMonthlyCost;

  const leverBars: LeverBar[] = report.levers
    .filter((l) => l.monthlySaving > 0)
    .map((l) => ({
      lever: l.lever,
      label: LEVER_LABELS[l.lever],
      monthlySaving: round2(l.monthlySaving),
      shareOfSaving: saving > 0 ? Math.round((l.monthlySaving / saving) * 100) : 0,
    }))
    .sort((a, b) => b.monthlySaving - a.monthlySaving);

  const lines: LineRow[] = report.lines.map((line: LineResult) => {
    const afterSwap = line.levers
      .filter((l) => l.lever !== 'downgrade')
      .map((l) => ({ lever: LEVER_LABELS[l.lever], saving: round2(l.monthlySaving) }));
    return {
      lineId: line.lineId,
      label: line.label,
      fromModelId: line.currentModelId,
      toModelId: line.recommendedModelId,
      currentMonthlyCost: line.currentMonthlyCost,
      afterModelSwapCost: line.afterModelSwapCost,
      optimisedMonthlyCost: line.optimisedMonthlyCost,
      monthlySaving: line.monthlySaving,
      reason: line.reason,
      leversAfterSwap: afterSwap,
      leversAfterSwapTotal: round2(afterSwap.reduce((sum, l) => sum + l.saving, 0)),
      options: line.options,
    };
  });

  return {
    headline: {
      currentMonthly: round2(current),
      optimisedMonthly: round2(report.optimisedMonthlyCost),
      monthlySaving: round2(saving),
      annualSaving: round2(report.annualSaving),
      savingPercent: current > 0 ? Math.round((saving / current) * 100) : 0,
    },
    lines,
    leverBars,
    verdict: verdictFor(report.verdict, saving),
  };
}

function verdictFor(kind: ReportResult['verdict'], saving: number): ReportView['verdict'] {
  if (kind === 'strong') {
    return {
      kind,
      title: 'This is a large saving',
      body: `At ${money(saving)} a month, committed capacity is worth a conversation: Meterline sells discounted committed API capacity, which is how you keep more of this.`,
      cta: 'meterline',
    };
  }
  if (kind === 'modest') {
    return {
      kind,
      title: 'There is a real but modest saving here',
      body: 'Worth doing, not worth a procurement project. Switch the model, turn on caching, and revisit if your volume grows.',
      cta: 'none',
    };
  }
  return {
    kind,
    title: 'You are already running close to the floor',
    body: 'We will not invent savings that are not there. Tell us when prices drop for your stack and we will email you if that changes.',
    cta: 'notify',
  };
}

function money(n: number): string {
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
