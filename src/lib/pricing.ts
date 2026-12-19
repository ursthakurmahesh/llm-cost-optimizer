import type { ModelPrice, Provider } from './types';

/**
 * List prices in USD per 1M tokens, taken from each provider's own pricing page
 * and recorded in PRICING_SOURCES.md with the URL and the date checked.
 *
 * Conventions, so a price can be reproduced:
 *  - Standard tier, short-context rates where a provider splits them.
 *  - Cache write is the 5m/30m write price where the provider sells one; where
 *    caching is implicit and there is no write fee, it is 0.
 *  - Batch is the provider's own batch discount as a fraction off list.
 *  - DeepSeek bills peak and off-peak; the peak rate is used, which is the
 *    conservative reading.
 */
export const SOURCES: Record<Provider, string> = {
  openai: 'https://platform.openai.com/docs/pricing',
  anthropic: 'https://docs.anthropic.com/en/docs/about-claude/pricing',
  google: 'https://ai.google.dev/gemini-api/docs/pricing',
  mistral: 'https://mistral.ai/pricing',
  deepseek: 'https://api-docs.deepseek.com/quick_start/pricing',
  groq: 'https://groq.com/pricing',
};

const CHECKED_ON = '2026-12-18';

export const MODELS: ModelPrice[] = [
  // OpenAI, Standard tier, Short rates (<= 272k input tokens)
  {
    id: 'gpt-6.3-astra', provider: 'openai', label: 'GPT-6.3 Astra', tier: 4,
    inputPerMTok: 8, outputPerMTok: 40, cacheReadPerMTok: 0.4, cacheWritePerMTok: 10,
    batchDiscount: 0.4, sourceUrl: SOURCES.openai, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'gpt-6.2-sol', provider: 'openai', label: 'GPT-6.2 Sol', tier: 3,
    inputPerMTok: 2, outputPerMTok: 10, cacheReadPerMTok: 0.1, cacheWritePerMTok: 2.5,
    batchDiscount: 0.4, sourceUrl: SOURCES.openai, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'gpt-6.1-terra', provider: 'openai', label: 'GPT-6.1 Terra', tier: 2,
    inputPerMTok: 1, outputPerMTok: 5, cacheReadPerMTok: 0.05, cacheWritePerMTok: 1.25,
    batchDiscount: 0.4, sourceUrl: SOURCES.openai, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'gpt-6-luna', provider: 'openai', label: 'GPT-6 Luna', tier: 1,
    inputPerMTok: 0.1, outputPerMTok: 0.5, cacheReadPerMTok: 0.01, cacheWritePerMTok: 0.125,
    batchDiscount: 0.4, sourceUrl: SOURCES.openai, checkedOn: CHECKED_ON, verified: true,
  },

  // Anthropic, standard rates
  {
    id: 'claude-fable-5.2', provider: 'anthropic', label: 'Claude Fable 5.2', tier: 4,
    inputPerMTok: 8, outputPerMTok: 40, cacheReadPerMTok: 0.2, cacheWritePerMTok: 10,
    batchDiscount: 0.5, sourceUrl: SOURCES.anthropic, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'claude-sonnet-5.5', provider: 'anthropic', label: 'Claude Sonnet 5.5', tier: 3,
    inputPerMTok: 2, outputPerMTok: 10, cacheReadPerMTok: 0.1, cacheWritePerMTok: 2.5,
    batchDiscount: 0.5, sourceUrl: SOURCES.anthropic, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'claude-haiku-5.5', provider: 'anthropic', label: 'Claude Haiku 5.5', tier: 1,
    inputPerMTok: 0.1, outputPerMTok: 0.5, cacheReadPerMTok: 0.01, cacheWritePerMTok: 0.125,
    batchDiscount: 0.5, sourceUrl: SOURCES.anthropic, checkedOn: CHECKED_ON, verified: true,
  },

  // Google, paid tier, standard. Caching is implicit: no write fee, discounted read.
  {
    id: 'gemini-4-carbon', provider: 'google', label: 'Gemini 4 Carbon', tier: 4,
    inputPerMTok: 4, outputPerMTok: 20, cacheReadPerMTok: 0.2, cacheWritePerMTok: 0,
    batchDiscount: 0.5, sourceUrl: SOURCES.google, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'gemini-4-neon', provider: 'google', label: 'Gemini 4 Neon', tier: 3,
    inputPerMTok: 3, outputPerMTok: 15, cacheReadPerMTok: 0.15, cacheWritePerMTok: 0,
    batchDiscount: 0.5, sourceUrl: SOURCES.google, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'gemini-4-hydrogen', provider: 'google', label: 'Gemini 4 Hydrogen', tier: 2,
    inputPerMTok: 1.5, outputPerMTok: 7.5, cacheReadPerMTok: 0.075, cacheWritePerMTok: 0,
    batchDiscount: 0.5, sourceUrl: SOURCES.google, checkedOn: CHECKED_ON, verified: true,
  },

  // DeepSeek, peak rates. Cache hits are the read price; there is no write fee.
  {
    id: 'deepseek-v4-pro', provider: 'deepseek', label: 'DeepSeek V4 Pro', tier: 4,
    inputPerMTok: 1.32, outputPerMTok: 3.96, cacheReadPerMTok: 0.044, cacheWritePerMTok: 0,
    batchDiscount: 0, sourceUrl: SOURCES.deepseek, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'deepseek-flash', provider: 'deepseek', label: 'DeepSeek Flash', tier: 2,
    inputPerMTok: 0.3, outputPerMTok: 1.2, cacheReadPerMTok: 0.006, cacheWritePerMTok: 0,
    batchDiscount: 0, sourceUrl: SOURCES.deepseek, checkedOn: CHECKED_ON, verified: true,
  },

  // Mistral: the public pricing page states the rate for Mistral Large only.
  {
    id: 'mistral-large-4', provider: 'mistral', label: 'Mistral Large 4', tier: 3,
    inputPerMTok: 0.5, outputPerMTok: 1.5, cacheReadPerMTok: 0.05, cacheWritePerMTok: 0,
    batchDiscount: 0.5, sourceUrl: SOURCES.mistral, checkedOn: CHECKED_ON, verified: true,
  },

  // Groq, the hosted open-weight provider. Groq publishes two priced text models;
  // its Llama lines are contact-sales only, so there is no third rate to cite and
  // none is invented. Groq documents no prompt-cache read discount, so caching
  // contributes nothing on these models rather than being guessed at.
  {
    id: 'groq-gpt-oss-120b', provider: 'groq', label: 'GPT-OSS 120B on Groq', tier: 3,
    inputPerMTok: 0.33, outputPerMTok: 0.71, cacheReadPerMTok: 0, cacheWritePerMTok: 0,
    batchDiscount: 0, sourceUrl: SOURCES.groq, checkedOn: CHECKED_ON, verified: true,
  },
  {
    id: 'groq-gpt-oss-20b', provider: 'groq', label: 'GPT-OSS 20B on Groq', tier: 1,
    inputPerMTok: 0.17, outputPerMTok: 0.36, cacheReadPerMTok: 0, cacheWritePerMTok: 0,
    batchDiscount: 0, sourceUrl: SOURCES.groq, checkedOn: CHECKED_ON, verified: true,
  },

  // Google's smallest current model. The $0.75/$3.75 rate is a published
  // promotional rate that runs to 31 December 2026, then doubles to $1.50/$7.50.
  {
    id: 'gemini-3.8-flash', provider: 'google', label: 'Gemini 3.8 Flash', tier: 1,
    inputPerMTok: 0.75, outputPerMTok: 3.75, cacheReadPerMTok: 0.075, cacheWritePerMTok: 0,
    batchDiscount: 0.5, sourceUrl: SOURCES.google, checkedOn: CHECKED_ON, verified: true,
  },
];

export function modelById(id: string): ModelPrice | undefined {
  return MODELS.find((m) => m.id === id);
}

export function allVerified(models: ModelPrice[] = MODELS): boolean {
  return models.every((m) => m.verified);
}

export function providersCovered(models: ModelPrice[] = MODELS): Provider[] {
  return [...new Set(models.map((m) => m.provider))];
}
