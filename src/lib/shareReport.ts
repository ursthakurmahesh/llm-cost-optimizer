import { computeReport } from './costEngine';
import { buildReportView, type ReportView } from './reportView';
import type { SharedReport } from './store';
import type { WorkloadLine } from './types';

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

/** A short, URL-safe id. No 0/o or 1/l, so a link read aloud survives. */
export function createReportId(random: (size: number) => Uint8Array = defaultRandom): string {
  const bytes = random(12);
  let id = '';
  for (const byte of bytes) id += ALPHABET[byte % ALPHABET.length];
  return id;
}

function defaultRandom(size: number): Uint8Array {
  const bytes = new Uint8Array(size);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

/**
 * The record behind a public URL. The numbers are computed once, on the server,
 * from the workload the visitor submitted: a shared report is a snapshot, not a
 * live recomputation, so a price change next month does not rewrite a link
 * somebody already sent to their team.
 */
export function buildSharedReport(
  lines: WorkloadLine[],
  createdAt: Date = new Date(),
  id: string = createReportId(),
): SharedReport {
  const view: ReportView = buildReportView(computeReport(lines));
  return { id, createdAt: createdAt.toISOString(), lines, view };
}

/**
 * What the public page is allowed to show. Spelled out as an allow-list rather
 * than a filter, so a field added to the workload later cannot leak by default.
 */
export interface PublicReport {
  id: string;
  createdAt: string;
  headline: ReportView['headline'];
  lines: {
    label: string;
    fromModelId: string;
    toModelId: string;
    currentMonthlyCost: number;
    optimisedMonthlyCost: number;
    monthlySaving: number;
    reason: string;
    options: ReportView['lines'][number]['options'];
  }[];
  leverBars: ReportView['leverBars'];
  verdict: ReportView['verdict'];
}

export function toPublicReport(report: SharedReport): PublicReport {
  return {
    id: report.id,
    createdAt: report.createdAt,
    headline: report.view.headline,
    lines: report.view.lines.map((line) => ({
      label: line.label,
      fromModelId: line.fromModelId,
      toModelId: line.toModelId,
      currentMonthlyCost: line.currentMonthlyCost,
      optimisedMonthlyCost: line.optimisedMonthlyCost,
      monthlySaving: line.monthlySaving,
      reason: line.reason,
      options: line.options,
    })),
    leverBars: report.view.leverBars,
    verdict: report.view.verdict,
  };
}

/** The one line a shared link is judged by, reused by the page and the OG image. */
export function shareTitle(headline: ReportView['headline']): string {
  if (headline.monthlySaving <= 0) {
    return 'This LLM stack is already close to the floor';
  }
  return `${money(headline.annualSaving)} a year on the table`;
}

export function money(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`;
}
