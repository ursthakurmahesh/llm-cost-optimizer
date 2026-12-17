import { describe, expect, it } from 'vitest';
import { parseExtractedWorkload } from '../src/lib/intakeSchema';

const valid = {
  lines: [
    {
      label: 'Support bot',
      provider: 'openai',
      modelId: 'gpt-4o',
      requestsPerMonth: 40000,
      avgInputTokens: 1500,
      avgOutputTokens: 300,
      taskType: 'chat',
      quality: 'good_enough',
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
      inferred: ['avgInputTokens'],
    },
  ],
  missing: [],
};

describe('LLM output validation', () => {
  it('accepts a well-formed payload, including one wrapped in a code fence', () => {
    const direct = parseExtractedWorkload(JSON.stringify(valid));
    expect(direct.ok).toBe(true);
    const fenced = parseExtractedWorkload('```json\n' + JSON.stringify(valid) + '\n```');
    expect(fenced.ok).toBe(true);
  });

  it('rejects a payload with the wrong shape and says which field failed', () => {
    const broken = { ...valid, lines: [{ ...valid.lines[0], requestsPerMonth: -5 }] };
    const result = parseExtractedWorkload(JSON.stringify(broken));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('requestsPerMonth');
  });

  it('rejects prose instead of JSON', () => {
    const result = parseExtractedWorkload('Sure! Here is your workload: 40k chats a month.');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('did not return JSON');
  });
});
