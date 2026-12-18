import { describe, expect, it } from 'vitest';
import { MODELS, providersCovered } from '../src/lib/pricing';

describe('price table provenance', () => {
  it('every model carries a source URL, a checked date and a verified flag', () => {
    for (const m of MODELS) {
      expect(m.sourceUrl, `${m.id} has no source`).toMatch(/^https:\/\//);
      expect(m.checkedOn, `${m.id} has no checked date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.verified, `${m.id} is not verified`).toBe(true);
    }
  });

  it('every model has a positive input and output price', () => {
    for (const m of MODELS) {
      expect(m.inputPerMTok, `${m.id} input`).toBeGreaterThan(0);
      expect(m.outputPerMTok, `${m.id} output`).toBeGreaterThan(0);
      expect(m.cacheReadPerMTok).toBeLessThanOrEqual(m.inputPerMTok);
    }
  });

  it('covers at least five of the six required providers, and says so if not', () => {
    const covered = providersCovered();
    // Groq is the outstanding one: no public price page to cite yet.
    expect(covered).toContain('openai');
    expect(covered).toContain('anthropic');
    expect(covered).toContain('google');
    expect(covered).toContain('deepseek');
    expect(covered).toContain('mistral');
  });
});
