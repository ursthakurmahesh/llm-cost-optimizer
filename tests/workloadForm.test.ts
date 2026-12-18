import { describe, expect, it } from 'vitest';
import {
  blankLine,
  formStateSchema,
  loadFormState,
  parseNumber,
  saveFormState,
  STORAGE_KEY,
} from '../src/lib/workloadForm';

function fakeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => void map.delete(k),
    setItem: (k: string, v: string) => void map.set(k, v),
  } as Storage;
}

describe('workload form state', () => {
  it('round-trips through storage', () => {
    const storage = fakeStorage();
    const state = { lines: [blankLine(1), blankLine(2)] };
    saveFormState(state, storage);
    const loaded = loadFormState(storage);
    expect(loaded?.lines).toHaveLength(2);
    expect(loaded?.lines[0].modelId).toBe(state.lines[0].modelId);
  });

  it('returns null rather than throwing on corrupt storage', () => {
    const storage = fakeStorage();
    storage.setItem(STORAGE_KEY, '{not json');
    expect(loadFormState(storage)).toBeNull();
    storage.setItem(STORAGE_KEY, JSON.stringify({ lines: [] }));
    expect(loadFormState(storage)).toBeNull();
  });

  it('survives a storage that refuses to write', () => {
    const storage = fakeStorage();
    storage.setItem = () => { throw new Error('quota'); };
    expect(() => saveFormState({ lines: [blankLine()] }, storage)).not.toThrow();
  });

  it('rejects a line with no model or a negative request count', () => {
    const line = { ...blankLine(), modelId: '', requestsPerMonth: -5 };
    const result = formStateSchema.safeParse({ lines: [line] });
    expect(result.success).toBe(false);
  });

  it('parses numbers with separators typed by a human', () => {
    expect(parseNumber('40,000')).toBe(40000);
    expect(parseNumber(' 1500 ')).toBe(1500);
    expect(Number.isNaN(parseNumber('lots'))).toBe(true);
  });
});
