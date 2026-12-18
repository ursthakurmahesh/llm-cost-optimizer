export type Provider = 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek' | 'groq';

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarisation'
  | 'code'
  | 'rag'
  | 'agentic';

export type QualityRequirement = 'frontier' | 'good_enough' | 'cheapest';

/** 1 is the cheapest tier that still works, 4 is frontier. */
export type QualityTier = 1 | 2 | 3 | 4;

export interface ModelPrice {
  id: string;
  provider: Provider;
  label: string;
  /** USD per 1M input tokens, list price. */
  inputPerMTok: number;
  /** USD per 1M output tokens, list price. */
  outputPerMTok: number;
  /** USD per 1M cached input tokens read back. */
  cacheReadPerMTok: number;
  /** USD per 1M tokens written to cache. */
  cacheWritePerMTok: number;
  /** Fraction off list price for batch (24h) traffic. */
  batchDiscount: number;
  tier: QualityTier;
  /** Official pricing page this came from. */
  sourceUrl: string;
  /** Date the price was last checked against that page. */
  checkedOn: string | null;
  /** False until someone has opened the source page and confirmed the numbers. */
  verified: boolean;
}

export interface WorkloadLine {
  id: string;
  label: string;
  provider: Provider;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** 0-1 share of input tokens that repeat on every request (system prompt, context). */
  repeatedPrefixShare: number;
  /** 0-1 share of requests that can wait up to 24 hours. */
  batchableShare: number;
}

export interface LeverResult {
  lever: 'downgrade' | 'caching' | 'batch' | 'routing' | 'committed';
  monthlySaving: number;
  appliedTo: string;
  reason: string;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  recommendedModelId: string;
  currentMonthlyCost: number;
  /** Cost on the recommended model, before caching, batch, routing and committed capacity. */
  afterModelSwapCost: number;
  optimisedMonthlyCost: number;
  monthlySaving: number;
  annualSaving: number;
  levers: LeverResult[];
  options: ModelOption[];
  reason: string;
}

export interface ModelOption {
  modelId: string;
  monthlyCost: number;
  tier: QualityTier;
  tradeoff: string;
}

export interface ReportResult {
  lines: LineResult[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySaving: number;
  annualSaving: number;
  levers: LeverResult[];
  verdict: 'strong' | 'modest' | 'none';
}
