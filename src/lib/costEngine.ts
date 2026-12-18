import { MODELS } from './pricing';
import { meetsRequirement } from './tiers';
import type {
  LeverResult,
  LineResult,
  ModelOption,
  ModelPrice,
  ReportResult,
  WorkloadLine,
} from './types';

/** Assumed share of traffic a router can safely send to the small model. */
export const ROUTING_EASY_SHARE = 0.6;

/** Meterline's committed-capacity discount, applied last, on list-price spend. */
export const COMMITTED_DISCOUNT = 0.2;

/** Below this monthly spend, committed capacity is not worth a contract. */
export const COMMITTED_MIN_MONTHLY_SPEND = 500;

export function costFor(
  model: ModelPrice,
  line: Pick<WorkloadLine, 'requestsPerMonth' | 'avgInputTokens' | 'avgOutputTokens'>,
): number {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;
  return (
    (inputTokens / 1_000_000) * model.inputPerMTok +
    (outputTokens / 1_000_000) * model.outputPerMTok
  );
}

/** Cheapest model that still meets the line's quality requirement. */
export function pickRecommendation(line: WorkloadLine, models: ModelPrice[]): ModelPrice {
  const eligible = models.filter((m) => meetsRequirement(m.tier, line.taskType, line.quality));
  const pool = eligible.length > 0 ? eligible : models;
  return pool.reduce((best, m) => (costFor(m, line) < costFor(best, line) ? m : best));
}

/**
 * Applies the levers in a fixed order, each to the running total, so a saving is
 * never counted twice:
 *
 *  1. downgrade  - recompute the whole bill on the recommended model
 *  2. caching    - only on the model actually being paid for after step 1
 *  3. batch      - only on the traffic that can wait, at that model's batch rate
 *  4. routing    - a share of the remaining traffic to the small model
 *  5. committed  - Meterline's discount on what is left
 *
 * Caching is deliberately computed on the replacement model: a cache saving on a
 * model the user is no longer using is not a saving.
 */
export function computeLine(line: WorkloadLine, models: ModelPrice[] = MODELS): LineResult {
  const currentModel = modelByIdIn(models, line.modelId);
  const currentCost = costFor(currentModel, line);

  const recommended = pickRecommendation(line, models);
  const afterDowngrade = costFor(recommended, line);

  const levers: LeverResult[] = [];
  let running = currentCost;

  const downgradeSaving = Math.max(0, running - afterDowngrade);
  if (downgradeSaving > 0.01) {
    levers.push({
      lever: 'downgrade',
      monthlySaving: round2(downgradeSaving),
      appliedTo: recommended.id,
      reason:
        `${recommended.label} meets the "${line.quality.replace('_', ' ')}" bar for ` +
        `${line.taskType} at ${money(afterDowngrade)}/mo against ${money(currentCost)}/mo.`,
    });
    running = afterDowngrade;
  }

  if (line.repeatedPrefixShare > 0) {
    const inputTokens = line.requestsPerMonth * line.avgInputTokens;
    const cachedTokens = inputTokens * clamp01(line.repeatedPrefixShare);
    const fullPrice = (cachedTokens / 1_000_000) * recommended.inputPerMTok;
    const cachedPrice =
      (cachedTokens / 1_000_000) * recommended.cacheReadPerMTok +
      (cachedTokens / 1_000_000) * recommended.cacheWritePerMTok * 0.1;
    const saving = Math.max(0, fullPrice - cachedPrice);
    if (saving > 0.01) {
      levers.push({
        lever: 'caching',
        monthlySaving: round2(saving),
        appliedTo: recommended.id,
        reason: `${Math.round(line.repeatedPrefixShare * 100)}% of input repeats every request; caching it on ${recommended.label} bills those tokens at the cache rate.`,
      });
      running -= saving;
    }
  }

  if (line.batchableShare > 0 && recommended.batchDiscount > 0) {
    const saving = running * clamp01(line.batchableShare) * recommended.batchDiscount;
    if (saving > 0.01) {
      levers.push({
        lever: 'batch',
        monthlySaving: round2(saving),
        appliedTo: recommended.id,
        reason: `${Math.round(line.batchableShare * 100)}% of requests can wait 24h, which bills at ${Math.round((1 - recommended.batchDiscount) * 100)}% of list.`,
      });
      running -= saving;
    }
  }

  const small = cheapestModel(line, models);
  if (small && small.id !== recommended.id) {
    const recommendedCost = Math.max(costFor(recommended, line), 1e-9);
    const routedCost =
      running * (1 - ROUTING_EASY_SHARE) +
      running * ROUTING_EASY_SHARE * (costFor(small, line) / recommendedCost);
    const saving = Math.max(0, running - routedCost);
    if (saving > 0.01) {
      levers.push({
        lever: 'routing',
        monthlySaving: round2(saving),
        appliedTo: small.id,
        reason: `${Math.round(ROUTING_EASY_SHARE * 100)}% of requests are assumed simple enough for ${small.label}; the rest stay on ${recommended.label}.`,
      });
      running = routedCost;
    }
  }

  if (running >= COMMITTED_MIN_MONTHLY_SPEND) {
    const saving = running * COMMITTED_DISCOUNT;
    levers.push({
      lever: 'committed',
      monthlySaving: round2(saving),
      appliedTo: 'meterline',
      reason: `Meterline's committed capacity is a flat ${Math.round(COMMITTED_DISCOUNT * 100)}% off list, applied to what is left after the other levers.`,
    });
    running -= saving;
  }

  const optimised = Math.max(0, running);
  const monthlySaving = Math.max(0, currentCost - optimised);

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: currentModel.id,
    recommendedModelId: recommended.id,
    currentMonthlyCost: round2(currentCost),
    afterModelSwapCost: round2(afterDowngrade),
    optimisedMonthlyCost: round2(optimised),
    monthlySaving: round2(monthlySaving),
    annualSaving: round2(monthlySaving * 12),
    levers,
    options: topOptions(line, models),
    reason: oneSentenceReason(line, currentModel, recommended, monthlySaving),
  };
}

export function computeReport(lines: WorkloadLine[], models: ModelPrice[] = MODELS): ReportResult {
  const results = lines.map((l) => computeLine(l, models));
  const current = results.reduce((s, r) => s + r.currentMonthlyCost, 0);
  const optimised = results.reduce((s, r) => s + r.optimisedMonthlyCost, 0);
  const saving = Math.max(0, current - optimised);

  const byLever = new Map<LeverResult['lever'], LeverResult>();
  for (const r of results) {
    for (const lever of r.levers) {
      const existing = byLever.get(lever.lever);
      if (existing) {
        existing.monthlySaving = round2(existing.monthlySaving + lever.monthlySaving);
      } else {
        byLever.set(lever.lever, { ...lever });
      }
    }
  }

  return {
    lines: results,
    currentMonthlyCost: round2(current),
    optimisedMonthlyCost: round2(optimised),
    monthlySaving: round2(saving),
    annualSaving: round2(saving * 12),
    levers: [...byLever.values()].sort((a, b) => b.monthlySaving - a.monthlySaving),
    verdict: saving > 1000 ? 'strong' : saving >= 50 ? 'modest' : 'none',
  };
}

function modelByIdIn(models: ModelPrice[], id: string): ModelPrice {
  const found = models.find((m) => m.id === id);
  if (!found) throw new Error(`unknown model: ${id}`);
  return found;
}

/**
 * Routing target: the cheapest model on the board, regardless of the quality
 * bar, because routing assumes a share of requests are easy enough not to need
 * it. The assumed share is ROUTING_EASY_SHARE and the README says why.
 */
function cheapestModel(line: WorkloadLine, models: ModelPrice[]): ModelPrice | undefined {
  if (models.length < 2) return undefined;
  return models.reduce((cheap, m) => (costFor(m, line) < costFor(cheap, line) ? m : cheap));
}

/**
 * The three options worth showing: first the ones that actually clear the bar,
 * cheapest first, then the cheaper ones that would cost quality. Showing a
 * below-the-bar model above the recommendation reads as a mistake even when the
 * numbers are right.
 */
function topOptions(line: WorkloadLine, models: ModelPrice[]): ModelOption[] {
  const scored = models.map((m) => ({
    model: m,
    meets: meetsRequirement(m.tier, line.taskType, line.quality),
    cost: costFor(m, line),
  }));
  scored.sort((a, b) => {
    if (a.meets !== b.meets) return a.meets ? -1 : 1;
    return a.cost - b.cost;
  });
  return scored.slice(0, 3).map(({ model, meets, cost }) => ({
    modelId: model.id,
    monthlyCost: round2(cost),
    tier: model.tier,
    tradeoff: meets
      ? 'Meets your quality bar.'
      : 'Cheaper than your bar allows; expect quality loss on this task.',
  }));
}

function oneSentenceReason(
  line: WorkloadLine,
  current: ModelPrice,
  recommended: ModelPrice,
  saving: number,
): string {
  if (saving < 0.01) {
    return `${current.label} is already close to the cheapest option that meets your bar for ${line.taskType}.`;
  }
  if (current.id === recommended.id) {
    return `${current.label} is the right model; the saving comes from caching, batching and routing around it.`;
  }
  return `Move this line from ${current.label} to ${recommended.label}; it clears your "${line.quality.replace('_', ' ')}" bar for ${line.taskType}.`;
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function money(n: number): string {
  return `$${n.toFixed(0)}`;
}
