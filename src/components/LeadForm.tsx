'use client';

import { useState } from 'react';
import { SPEND_BANDS, SPEND_BAND_LABELS } from '@/lib/leadSchema';

interface Props {
  reportId?: string | null;
  kind?: 'report' | 'notify';
}

interface LeadResponse {
  ok?: boolean;
  note?: string;
  error?: string;
}

/**
 * The lead form. Email is the only required field: the company, role and spend
 * band are optional because a form that demands three fields before it will send
 * you your own report is a form people abandon.
 */
export function LeadForm({ reportId = null, kind = 'report' }: Props) {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [spendBand, setSpendBand] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isNotify = kind === 'notify';

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: spendBand || undefined,
          reportId: reportId ?? undefined,
          kind,
        }),
      });
      const data = (await response.json()) as LeadResponse;
      if (!response.ok || !data.ok) {
        setError(data.error ?? 'That did not work. Try again in a moment.');
        return;
      }
      setNote(data.note ?? 'Saved.');
      setEmail('');
      setCompany('');
      setRole('');
      setSpendBand('');
    } catch {
      setError('Could not reach the server. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 rounded-xl border border-neutral-200 p-6">
      <h2 className="text-lg font-semibold">
        {isNotify ? 'Tell me when prices drop for this stack' : 'Email me this report'}
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        {isNotify
          ? 'We re-check the prices in this report and email you only if your numbers change.'
          : 'We send the link, and nothing else. No newsletter, no sequence.'}
      </p>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm text-neutral-600">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            placeholder="you@company.com"
          />
        </label>
        <label className="block">
          <span className="text-sm text-neutral-600">Company (optional)</span>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </label>
        <label className="block">
          <span className="text-sm text-neutral-600">Role (optional)</span>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            placeholder="Backend engineer, CTO, founder"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm text-neutral-600">Monthly LLM spend (optional)</span>
          <select
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
          >
            <option value="">Rather not say</option>
            {SPEND_BANDS.map((band) => (
              <option key={band} value={band}>
                {SPEND_BAND_LABELS[band]}
              </option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={busy || email.trim().length === 0}
            className="rounded-lg bg-neutral-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? 'Sending...' : isNotify ? 'Notify me' : 'Send me the link'}
          </button>
        </div>
      </form>
      {note && (
        <p className="mt-3 text-sm text-emerald-800" role="status">
          {note}
        </p>
      )}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <p className="mt-3 text-xs text-neutral-500">
        Your email is stored with the report it belongs to and never appears on the public page.
      </p>
    </section>
  );
}
