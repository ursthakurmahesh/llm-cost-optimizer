'use client';

import { useState } from 'react';
import { MAX_INTAKE_CHARS } from '@/lib/llmBudget';
import type { WorkloadLine } from '@/lib/types';

interface Props {
  onApply: (lines: WorkloadLine[], inferred: string[]) => void;
}

interface IntakeResponse {
  ok: boolean;
  lines?: WorkloadLine[];
  missing?: string[];
  inferred?: string[];
  message?: string;
}

const EXAMPLE =
  'We run a support bot on a frontier model, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.';

/**
 * The one place the app asks a model to do something. It fills the form below
 * and stops there: the visitor reviews the fields, and every number after that
 * comes from deterministic code. Any failure leaves the form usable.
 */
export function IntakeBox({ onApply }: Props) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [inferred, setInferred] = useState<string[]>([]);
  const [missing, setMissing] = useState<string[]>([]);

  async function submit() {
    setBusy(true);
    setMessage(null);
    setInferred([]);
    setMissing([]);
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ description: text }),
      });
      const data = (await response.json()) as IntakeResponse;
      if (!data.ok || !data.lines) {
        setMessage(data.message ?? 'That did not work. Fill the form in below instead.');
        return;
      }
      onApply(data.lines, data.inferred ?? []);
      setInferred(data.inferred ?? []);
      setMissing(data.missing ?? []);
      setMessage(
        `Filled in ${data.lines.length} line${data.lines.length === 1 ? '' : 's'} from your description. Check anything marked as a guess before you run it.`,
      );
    } catch {
      setMessage('Could not reach the AI intake. The form below works on its own.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
      <label className="block">
        <span className="text-sm font-semibold">Or describe it in your own words</span>
        <span className="mt-1 block text-sm text-neutral-600">
          We will turn it into the fields below. You check them before anything is calculated.
        </span>
        <textarea
          className="mt-3 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
          rows={3}
          maxLength={MAX_INTAKE_CHARS}
          placeholder={EXAMPLE}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={busy || text.trim().length === 0}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {busy ? 'Reading it...' : 'Read my description'}
        </button>
        <span className="text-xs text-neutral-500">
          {text.length}/{MAX_INTAKE_CHARS}
        </span>
      </div>
      {busy && (
        <p className="mt-3 flex items-center gap-2 text-sm text-neutral-600" role="status">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 animate-pulse rounded-full bg-neutral-500"
          />
          Reading your description. This takes five to ten seconds.
        </p>
      )}
      {message && (
        <p className="mt-3 text-sm text-neutral-800" role="status">
          {message}
        </p>
      )}
      {inferred.length > 0 && (
        <p className="mt-1 text-xs text-neutral-600">
          Guessed, so worth a look: {inferred.join(', ')}.
        </p>
      )}
      {missing.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-xs text-neutral-600">
          {missing.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
