import { z } from 'zod';
import { MODELS } from './pricing';
import { PROVIDERS } from './intakeSchema';
import type { Provider, WorkloadLine } from './types';

export const STORAGE_KEY = 'meterline.workload.v1';

/** A line as the form holds it: strings, because that is what inputs give you. */
export const formLineSchema = z.object({
  id: z.string(),
  label: z.string().min(1, 'Give this line a name'),
  provider: z.enum(PROVIDERS),
  modelId: z.string().min(1, 'Pick a model'),
  requestsPerMonth: z.number().int().positive('Requests must be a positive number'),
  avgInputTokens: z.number().int().positive('Input tokens must be a positive number'),
  avgOutputTokens: z.number().int().positive('Output tokens must be a positive number'),
  taskType: z.enum(['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic']),
  quality: z.enum(['frontier', 'good_enough', 'cheapest']),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const formStateSchema = z.object({
  lines: z.array(formLineSchema).min(1).max(8),
});

export type FormLine = z.infer<typeof formLineSchema>;
export type FormState = z.infer<typeof formStateSchema>;

export function blankLine(index = 1): FormLine {
  const first = MODELS[0];
  return {
    // Deterministic on purpose: this runs during server rendering too, and a
    // timestamp there would produce a hydration mismatch.
    id: `line-${index}`,
    label: `Workload ${index}`,
    provider: first.provider as Provider,
    modelId: first.id,
    requestsPerMonth: 10000,
    avgInputTokens: 1500,
    avgOutputTokens: 400,
    taskType: 'chat',
    quality: 'good_enough',
    repeatedPrefixShare: 0,
    batchableShare: 0,
  };
}

export function toWorkloadLine(line: FormLine): WorkloadLine {
  return { ...line, provider: line.provider as Provider };
}

/** Storage is optional: a browser with it disabled must not break the form. */
export function saveFormState(state: FormState, storage?: Storage | null): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota or private mode: the form still works, it just will not survive a reload
  }
}

export function loadFormState(storage?: Storage | null): FormState | null {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = formStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function parseNumber(value: string): number {
  const cleaned = value.replace(/[,\s]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}
