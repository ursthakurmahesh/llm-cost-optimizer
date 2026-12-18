import { parseExtractedWorkload, type ExtractedLine } from './intakeSchema';
import { checkBudget, dailyCapUsd, dayKey, estimateIntakeCostUsd, INTAKE_MODEL_ID, MAX_INTAKE_CHARS } from './llmBudget';
import type { ModelCallResult } from './llmClient';
import { MODELS } from './pricing';
import type { RateLimiter } from './rateLimit';
import type { Store } from './store';
import type { Provider, WorkloadLine } from './types';

export type IntakeFailure =
  | 'empty'
  | 'too_long'
  | 'rate_limited'
  | 'daily_cap'
  | 'no_key'
  | 'timeout'
  | 'upstream'
  | 'invalid_output';

export interface IntakeSuccess {
  ok: true;
  /** Ready for the form: known model ids, ids assigned, every field typed. */
  lines: WorkloadLine[];
  /** What the model could not work out, shown to the visitor as a question. */
  missing: string[];
  /** Field names that were guessed, so the review screen can mark them. */
  inferred: string[];
}

export interface IntakeFailureResult {
  ok: false;
  reason: IntakeFailure;
  message: string;
}

export type IntakeResult = IntakeSuccess | IntakeFailureResult;

export interface IntakeDeps {
  limiter: RateLimiter;
  store: Store;
  callModel: (description: string) => Promise<ModelCallResult>;
  now: () => Date;
  capUsd?: number;
}

const MESSAGES: Record<IntakeFailure, string> = {
  empty: 'Write a sentence or two about your workload first.',
  too_long: `Keep it under ${MAX_INTAKE_CHARS} characters. The form below takes the detail.`,
  rate_limited: 'That is a lot of tries in a short time. Wait a minute, or fill the form in below.',
  daily_cap: 'The AI intake has hit its daily budget for today. The form below still works.',
  no_key: 'The AI intake is switched off on this deploy. Fill the form in below and you get the same numbers.',
  timeout: 'The AI intake took too long to answer. Try again, or fill the form in below.',
  upstream: 'The AI intake is unavailable right now. The form below gives you the same numbers.',
  invalid_output: 'The AI intake returned something we could not trust. Check the form below before you run it.',
};

/**
 * The whole intake path as one function, so it can be tested without a server:
 * length guard, rate limit, hard daily cap, model call, schema validation, and
 * reconciliation against the price table. Every failure ends in a typed reason
 * the UI turns into copy, never in a thrown error.
 */
export async function handleIntake(
  input: { description: string; ip: string },
  deps: IntakeDeps,
): Promise<IntakeResult> {
  const description = input.description.trim();
  if (description.length === 0) return fail('empty');
  if (description.length > MAX_INTAKE_CHARS) return fail('too_long');

  const limit = deps.limiter.check(input.ip);
  if (!limit.allowed) return fail('rate_limited');

  const day = dayKey(deps.now());
  const capUsd = deps.capUsd ?? dailyCapUsd();
  const spent = await deps.store.llmSpendOn(day);
  const estimate = estimateIntakeCostUsd(description.length);
  if (!checkBudget(spent, estimate, capUsd).allowed) return fail('daily_cap');

  const call = await deps.callModel(description);
  if (!call.ok) {
    return fail(call.reason, call.reason === 'upstream' ? call.detail : undefined);
  }

  // Charge what the call actually used, not the worst case we reserved against.
  await deps.store.addLlmSpend(day, costOfCall(call.inputTokens, call.outputTokens));

  const parsed = parseExtractedWorkload(call.raw);
  if (!parsed.ok) return fail('invalid_output', parsed.error);

  const lines = parsed.data.lines.map((line, index) => reconcileLine(line, index));
  const inferred = [...new Set(lines.flatMap((line) => line.inferred))];

  return {
    ok: true,
    lines: lines.map((line) => stripInferred(line)),
    missing: parsed.data.missing,
    inferred,
  };
}

function stripInferred(line: ReconciledLine): WorkloadLine {
  return {
    id: line.id,
    label: line.label,
    provider: line.provider,
    modelId: line.modelId,
    requestsPerMonth: line.requestsPerMonth,
    avgInputTokens: line.avgInputTokens,
    avgOutputTokens: line.avgOutputTokens,
    taskType: line.taskType,
    quality: line.quality,
    repeatedPrefixShare: line.repeatedPrefixShare,
    batchableShare: line.batchableShare,
  };
}

function fail(reason: IntakeFailure, detail?: string): IntakeFailureResult {
  const message = MESSAGES[reason];
  return { ok: false, reason, message: detail ? `${message} (${detail})` : message };
}

export interface ReconciledLine extends WorkloadLine {
  inferred: string[];
}

/**
 * The model may name a model that is not in the price table, or the wrong
 * provider for one that is. Both are replaced with the provider's mid-tier
 * model and marked inferred, because a line pointing at a model the engine
 * cannot price is worse than an honest guess the visitor can correct.
 */
export function reconcileLine(extracted: ExtractedLine, index: number): ReconciledLine {
  const inferred = new Set(extracted.inferred);
  const exact = MODELS.find((m) => m.id === extracted.modelId);
  const provider = extracted.provider as Provider;

  let modelId = extracted.modelId;
  if (!exact || exact.provider !== provider) {
    const candidate =
      MODELS.filter((m) => m.provider === provider).sort((a, b) => a.tier - b.tier)[1] ??
      MODELS.find((m) => m.provider === provider) ??
      MODELS[0];
    modelId = candidate.id;
    inferred.add('modelId');
  }

  return {
    id: `intake-${index + 1}`,
    label: extracted.label.slice(0, 120),
    provider,
    modelId,
    requestsPerMonth: extracted.requestsPerMonth,
    avgInputTokens: extracted.avgInputTokens,
    avgOutputTokens: extracted.avgOutputTokens,
    taskType: extracted.taskType,
    quality: extracted.quality,
    repeatedPrefixShare: extracted.repeatedPrefixShare,
    batchableShare: extracted.batchableShare,
    inferred: [...inferred],
  };
}

export function costOfCall(inputTokens: number, outputTokens: number): number {
  const model = MODELS.find((m) => m.id === INTAKE_MODEL_ID);
  const inputPrice = model?.inputPerMTok ?? 1;
  const outputPrice = model?.outputPerMTok ?? 5;
  return (inputTokens * inputPrice + outputTokens * outputPrice) / 1_000_000;
}
