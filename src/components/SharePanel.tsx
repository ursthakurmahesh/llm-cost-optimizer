'use client';

import { useState } from 'react';
import { loadFormState } from '@/lib/workloadForm';

interface ShareResponse {
  id?: string;
  url?: string;
  error?: string;
}

/**
 * Makes the public link. The workload is sent to the server and the report is
 * recomputed there, so the numbers behind a shared URL never come from the
 * browser. What comes back is an id and a URL, nothing else.
 */
export function SharePanel({ onCreated }: { onCreated?: (id: string) => void } = {}) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function createLink() {
    const state = loadFormState(window.localStorage);
    if (!state) {
      setError('Nothing saved to share yet. Enter your workload first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(state),
      });
      const data = (await response.json()) as ShareResponse;
      if (!response.ok || !data.url) {
        setError(data.error ?? 'Could not create the link. Try again.');
        return;
      }
      setUrl(data.url);
      if (data.id) onCreated?.(data.id);
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="mt-10 rounded-xl border border-neutral-200 p-6">
      <h2 className="text-lg font-semibold">Share this report</h2>
      <p className="mt-1 text-sm text-neutral-600">
        A public link with the workload, the savings and a preview card that shows the number.
        Your email and company never appear on it.
      </p>
      {!url && (
        <button
          type="button"
          onClick={createLink}
          disabled={busy}
          className="mt-4 rounded-lg bg-neutral-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {busy ? 'Creating the link...' : 'Create a share link'}
        </button>
      )}
      {url && (
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={url}
              className="break-all rounded-lg bg-neutral-50 px-3 py-2 text-sm text-neutral-800 underline"
            >
              {url}
            </a>
            <button
              type="button"
              onClick={copy}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="text-xs text-neutral-500">
            Paste it into Slack, X or a PR description: the preview shows the annual saving.
          </p>
        </div>
      )}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
    </section>
  );
}
