import { MODELS } from './pricing';

/** Anything longer than this is refused before a model is called. */
export const MAX_INTAKE_CHARS = 2000;

/** The model that turns words into lines. Cheap on purpose: this is extraction. */
export const INTAKE_MODEL_ID = 'gpt-6.1-terra';

const DEFAULT_CAP_USD = 5;
const ASSUMED_OUTPUT_TOKENS = 700;

export function dailyCapUsd(env: NodeJS.ProcessEnv = process.env): number {
  const raw = Number(env.LLM_DAILY_SPEND_CAP_USD);
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_CAP_USD;
}

/**
 * Worst-case cost of one intake call, from the model's own list price. Used to
 * refuse a call before it happens, so the cap holds even if a burst arrives
 * faster than the spend counter is written.
 */
export function estimateIntakeCostUsd(chars: number, outputTokens = ASSUMED_OUTPUT_TOKENS): number {
  const model = MODELS.find((m) => m.id === INTAKE_MODEL_ID);
  const inputPrice = model?.inputPerMTok ?? 1;
  const outputPrice = model?.outputPerMTok ?? 5;
  const inputTokens = Math.ceil(chars / 4);
  return (inputTokens * inputPrice + outputTokens * outputPrice) / 1_000_000;
}

export interface BudgetDecision {
  allowed: boolean;
  spentToday: number;
  capUsd: number;
  estimatedUsd: number;
}

export function checkBudget(
  spentToday: number,
  estimatedUsd: number,
  capUsd: number,
): BudgetDecision {
  return {
    allowed: spentToday + estimatedUsd <= capUsd,
    spentToday,
    capUsd,
    estimatedUsd,
  };
}

/** UTC day key, so the cap resets on one boundary wherever the app runs. */
export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}
