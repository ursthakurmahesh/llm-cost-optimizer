import { z } from 'zod';

export const TASK_TYPES = [
  'chat',
  'classification',
  'summarisation',
  'code',
  'rag',
  'agentic',
] as const;

export const QUALITY_REQUIREMENTS = ['frontier', 'good_enough', 'cheapest'] as const;

export const PROVIDERS = [
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'groq',
] as const;

/** One extracted workload line. Every field the model returns is validated here. */
export const extractedLineSchema = z.object({
  label: z.string().min(1).max(120),
  provider: z.enum(PROVIDERS),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().positive().max(100_000_000),
  avgInputTokens: z.number().int().positive().max(2_000_000),
  avgOutputTokens: z.number().int().positive().max(200_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  /** Which fields were guessed rather than stated, so the UI can mark them. */
  inferred: z.array(z.string()).default([]),
});

export const extractedWorkloadSchema = z.object({
  lines: z.array(extractedLineSchema).min(1).max(8),
  /** Anything the model could not work out; shown to the user as a question. */
  missing: z.array(z.string()).default([]),
});

export type ExtractedWorkload = z.infer<typeof extractedWorkloadSchema>;
export type ExtractedLine = z.infer<typeof extractedLineSchema>;

export type ParseOutcome =
  | { ok: true; data: ExtractedWorkload }
  | { ok: false; error: string };

/**
 * Parses whatever the LLM returned. Model output is untrusted: it may be prose,
 * JSON with the wrong shape, or a truncated response, and all three have to end
 * in a clean error the UI can act on rather than a crash.
 */
export function parseExtractedWorkload(raw: string): ParseOutcome {
  let json: unknown;
  try {
    json = JSON.parse(stripCodeFence(raw));
  } catch {
    return { ok: false, error: 'The assistant did not return JSON.' };
  }
  const parsed = extractedWorkloadSchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      error: `The assistant returned data that failed validation: ${first.path.join('.')} ${first.message}`.trim(),
    };
  }
  return { ok: true, data: parsed.data };
}

function stripCodeFence(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('```')) return trimmed;
  return trimmed.replace(/^```[a-zA-Z]*\n?/, '').replace(/```$/, '').trim();
}
