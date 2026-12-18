import { INTAKE_MODEL_ID } from './llmBudget';
import { buildIntakeUserPrompt, INTAKE_SYSTEM_PROMPT } from './intakePrompt';

export type ModelCallResult =
  | { ok: true; raw: string; inputTokens: number; outputTokens: number }
  | { ok: false; reason: 'no_key' | 'timeout' | 'upstream'; detail: string };

export interface ModelCallOptions {
  fetchImpl?: typeof fetch;
  env?: NodeJS.ProcessEnv;
  timeoutMs?: number;
}

/**
 * One call to an OpenAI-compatible chat completions endpoint. Any provider that
 * speaks that shape works by setting LLM_BASE_URL; the app never sees the key,
 * because this only runs on the server.
 */
export async function callIntakeModel(
  description: string,
  { fetchImpl = fetch, env = process.env, timeoutMs = 15_000 }: ModelCallOptions = {},
): Promise<ModelCallResult> {
  const apiKey = env.LLM_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: 'no_key', detail: 'LLM_API_KEY is not set' };
  }

  const baseUrl = (env.LLM_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = env.LLM_MODEL ?? INTAKE_MODEL_ID;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 900,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: INTAKE_SYSTEM_PROMPT },
          { role: 'user', content: buildIntakeUserPrompt(description) },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        reason: 'upstream',
        detail: `the model provider returned ${response.status}`,
      };
    }

    const body = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const raw = body.choices?.[0]?.message?.content;
    if (typeof raw !== 'string' || raw.trim() === '') {
      return { ok: false, reason: 'upstream', detail: 'the model returned an empty message' };
    }

    return {
      ok: true,
      raw,
      inputTokens: body.usage?.prompt_tokens ?? 0,
      outputTokens: body.usage?.completion_tokens ?? 0,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { ok: false, reason: 'timeout', detail: 'the model took longer than 15 seconds' };
    }
    return {
      ok: false,
      reason: 'upstream',
      detail: error instanceof Error ? error.message : 'the request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}
