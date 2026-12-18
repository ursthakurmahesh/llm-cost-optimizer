'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { MODELS } from '@/lib/pricing';
import { computeReport } from '@/lib/costEngine';
import {
  blankLine,
  formStateSchema,
  loadFormState,
  parseNumber,
  saveFormState,
  toWorkloadLine,
  type FormLine,
  type FormState,
} from '@/lib/workloadForm';
import { IntakeBox } from '@/components/IntakeBox';
import type { ReportResult, WorkloadLine } from '@/lib/types';

const TASK_TYPES = ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'] as const;
const QUALITY = [
  ['frontier', 'Must stay frontier'],
  ['good_enough', 'Good enough is fine'],
  ['cheapest', 'Cheapest that works'],
] as const;

export function WorkloadForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>({ lines: [blankLine(1)] });
  const [hydrated, setHydrated] = useState(false);
  const [report, setReport] = useState<ReportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load once on mount: the form survives a reload. Reading storage has to
  // happen on the client, so it cannot be part of the initial state without
  // breaking server rendering.
  useEffect(() => {
    const saved = loadFormState(window.localStorage);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setState(saved);
    setHydrated(true);
  }, []);

  // Save on every change, but only after the first load so a fresh form never
  // overwrites saved work with the blank default.
  useEffect(() => {
    if (hydrated) saveFormState(state, window.localStorage);
  }, [state, hydrated]);

  const modelsByProvider = useMemo(() => {
    const map = new Map<string, typeof MODELS>();
    for (const m of MODELS) {
      map.set(m.provider, [...(map.get(m.provider) ?? []), m]);
    }
    return map;
  }, []);

  function update(id: string, patch: Partial<FormLine>) {
    setState((s) => ({
      lines: s.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
    setReport(null);
  }

  function addLine() {
    // Inside an event handler, so a timestamp id is safe here.
    setState((s) => ({
      lines: [...s.lines, { ...blankLine(s.lines.length + 1), id: `line-${s.lines.length + 1}-${Date.now()}` }],
    }));
    setReport(null);
  }

  function removeLine(id: string) {
    setState((s) => ({ lines: s.lines.length === 1 ? s.lines : s.lines.filter((l) => l.id !== id) }));
    setReport(null);
  }

  // The AI intake fills the same state the manual form edits, so the review
  // screen and the validation are the ones already built, not a second copy.
  function applyIntake(lines: WorkloadLine[]) {
    setState({ lines: lines.map((line) => ({ ...line })) });
    setReport(null);
    setError(null);
  }

  function calculate() {
    const parsed = formStateSchema.safeParse(state);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      setError(`${first.path.join('.')}: ${first.message}`);
      setReport(null);
      return;
    }
    setError(null);
    saveFormState(parsed.data, window.localStorage);
    setReport(computeReport(parsed.data.lines.map(toWorkloadLine)));
    router.push('/report');
  }

  return (
    <div className="space-y-8">
      <IntakeBox onApply={applyIntake} />

      {state.lines.map((line, index) => (
        <fieldset key={line.id} className="rounded-xl border border-neutral-200 p-5">
          <legend className="px-2 text-sm font-semibold">Line {index + 1}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-neutral-600">What is this workload?</span>
              <input
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                value={line.label}
                onChange={(e) => update(line.id, { label: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">Task type</span>
              <select
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                value={line.taskType}
                onChange={(e) => update(line.id, { taskType: e.target.value as FormLine['taskType'] })}
              >
                {TASK_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">Provider</span>
              <select
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                value={line.provider}
                onChange={(e) => {
                  const provider = e.target.value as FormLine['provider'];
                  const first = modelsByProvider.get(provider)?.[0];
                  update(line.id, { provider, modelId: first?.id ?? line.modelId });
                }}
              >
                {[...modelsByProvider.keys()].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">Model you use today</span>
              <select
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                value={line.modelId}
                onChange={(e) => update(line.id, { modelId: e.target.value })}
              >
                {(modelsByProvider.get(line.provider) ?? []).map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">Requests per month</span>
              <input
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                inputMode="numeric"
                value={line.requestsPerMonth}
                onChange={(e) => update(line.id, { requestsPerMonth: parseNumber(e.target.value) })}
              />
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">Average input tokens</span>
              <input
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                inputMode="numeric"
                value={line.avgInputTokens}
                onChange={(e) => update(line.id, { avgInputTokens: parseNumber(e.target.value) })}
              />
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">Average output tokens</span>
              <input
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                inputMode="numeric"
                value={line.avgOutputTokens}
                onChange={(e) => update(line.id, { avgOutputTokens: parseNumber(e.target.value) })}
              />
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">Quality you need</span>
              <select
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                value={line.quality}
                onChange={(e) => update(line.id, { quality: e.target.value as FormLine['quality'] })}
              >
                {QUALITY.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">
                Repeated prefix: {Math.round(line.repeatedPrefixShare * 100)}% of input
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                className="mt-2 w-full"
                value={Math.round(line.repeatedPrefixShare * 100)}
                onChange={(e) => update(line.id, { repeatedPrefixShare: Number(e.target.value) / 100 })}
              />
            </label>
            <label className="block">
              <span className="text-sm text-neutral-600">
                Can wait 24h: {Math.round(line.batchableShare * 100)}% of requests
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                className="mt-2 w-full"
                value={Math.round(line.batchableShare * 100)}
                onChange={(e) => update(line.id, { batchableShare: Number(e.target.value) / 100 })}
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => removeLine(line.id)}
              disabled={state.lines.length === 1}
              className="text-sm text-neutral-500 disabled:opacity-40"
            >
              Remove this line
            </button>
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={addLine}
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium"
        >
          Add another line
        </button>
        <button
          type="button"
          onClick={calculate}
          className="rounded-lg bg-neutral-900 px-5 py-2 text-sm font-semibold text-white"
        >
          Show me the savings
        </button>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </div>

      {report && <ReportSummary report={report} />}
    </div>
  );
}

function ReportSummary({ report }: { report: ReportResult }) {
  const money = (n: number) => `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  return (
    <section aria-live="polite" className="rounded-xl bg-neutral-50 p-6">
      <div className="grid gap-6 sm:grid-cols-3">
        <Stat label="You spend now" value={`${money(report.currentMonthlyCost)}/mo`} />
        <Stat label="Optimised" value={`${money(report.optimisedMonthlyCost)}/mo`} />
        <Stat label="You could save" value={`${money(report.annualSaving)}/yr`} highlight />
      </div>
      <ul className="mt-6 space-y-3">
        {report.lines.map((line) => (
          <li key={line.lineId} className="rounded-lg bg-white p-4 text-sm">
            <p className="font-medium">{line.label}</p>
            <p className="text-neutral-600">{line.reason}</p>
            <p className="mt-1">
              {money(line.currentMonthlyCost)} to {money(line.optimisedMonthlyCost)} a month
            </p>
          </li>
        ))}
      </ul>
      {report.verdict === 'none' && (
        <p className="mt-4 text-sm text-neutral-700">
          This setup is already close to the cheapest that meets your bar. No invented savings.
        </p>
      )}
    </section>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-sm text-neutral-600">{label}</p>
      <p className={`text-2xl font-semibold ${highlight ? 'text-emerald-700' : ''}`}>{value}</p>
    </div>
  );
}
