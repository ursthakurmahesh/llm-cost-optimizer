import type { QualityRequirement, QualityTier, TaskType } from './types';

/**
 * The minimum tier a model must reach for a given task type. Tier 4 is
 * frontier, 1 is the smallest model that still works.
 *
 * These are starting placements; every one needs a public source before the app
 * is described as accurate. MODEL_TIERS.md carries the table and the citations.
 */
export const MIN_TIER: Record<TaskType, Record<QualityRequirement, QualityTier>> = {
  chat: { frontier: 4, good_enough: 2, cheapest: 1 },
  classification: { frontier: 3, good_enough: 1, cheapest: 1 },
  summarisation: { frontier: 4, good_enough: 2, cheapest: 1 },
  code: { frontier: 4, good_enough: 3, cheapest: 2 },
  rag: { frontier: 3, good_enough: 2, cheapest: 1 },
  agentic: { frontier: 4, good_enough: 3, cheapest: 2 },
};

export function meetsRequirement(
  tier: QualityTier,
  taskType: TaskType,
  requirement: QualityRequirement,
): boolean {
  return tier >= MIN_TIER[taskType][requirement];
}
