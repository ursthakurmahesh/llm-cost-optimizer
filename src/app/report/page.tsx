'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LeverChart } from '@/components/LeverChart';
import { LeadForm } from '@/components/LeadForm';
import { SharePanel } from '@/components/SharePanel';
import { computeReport } from '@/lib/costEngine';
import { MODELS } from '@/lib/pricing';
import { buildReportView, type ReportView } from '@/lib/reportView';
import { loadFormState, toWorkloadLine } from '@/lib/workloadForm';

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
// The ladder shows cents so the subtraction reconciles exactly on screen.
const money2 = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function ReportPage() {
  const [view, setView] = useState<ReportView | null>(null);
  const [empty, setEmpty] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);

  // localStorage only exists on the client, so the saved workload cannot be part
  // of the initial state without breaking server rendering. Reading it after
  // mount is the correct place, which is why the rule is disabled here.
  useEffect(() => {
    const state = loadFormState(window.localStorage);
    if (!state) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmpty(true);
      return;
    }
    setView(buildReportView(computeReport(state.lines.map(toWorkloadLine))));
  }, []);

  if (empty) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-semibold">Nothing to report yet</h1>
        <p className="mt-3 text-neutral-700">Describe your workload first, then come back.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-neutral-900 px-5 py-2 text-sm font-semibold text-white"
        >
          Enter your workload
        </Link>
      </main>
    );
  }

  if (!view) {
    return <main className="mx-auto max-w-2xl px-6 py-16 text-neutral-600">Working it out...</main>;
  }

  const modelLabel = (id: string) => MODELS.find((m) => m.id === id)?.label ?? id;

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Your LLM cost report</h1>

      <section className="mt-8 grid gap-6 sm:grid-cols-3">
        <Headline label="You spend now" value={`${money(view.headline.currentMonthly)}/mo`} />
        <Headline label="Optimised" value={`${money(view.headline.optimisedMonthly)}/mo`} />
        <Headline
          label="Saving"
          value={`${money(view.headline.annualSaving)}/yr`}
          detail={`${view.headline.savingPercent}% of your bill`}
          highlight
        />
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Where the saving comes from</h2>
        <div className="mt-4 rounded-xl border border-neutral-200 p-6">
          <LeverChart bars={view.leverBars} />
        </div>
      </section>

      <section className="mt-10 space-y-6">
        <h2 className="text-lg font-semibold">Line by line</h2>
        {view.lines.map((line) => (
          <article key={line.lineId} className="rounded-xl border border-neutral-200 p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-medium">{line.label}</h3>
              <p className="text-sm text-neutral-600">
                You pay {money(line.currentMonthlyCost)}/mo today
              </p>
            </div>
            <p className="mt-2 text-neutral-800">{line.reason}</p>

            <dl className="mt-4 space-y-1 rounded-lg bg-neutral-50 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt>
                  Switch {modelLabel(line.fromModelId)} to {modelLabel(line.toModelId)}
                </dt>
                <dd className="tabular-nums">{money2(line.afterModelSwapCost)}/mo</dd>
              </div>
              {line.leversAfterSwap.map((lever) => (
                <div key={lever.lever} className="flex justify-between gap-4 text-neutral-600">
                  <dt>then {lever.lever.toLowerCase()}</dt>
                  <dd className="tabular-nums">-{money2(lever.saving)}/mo</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t border-neutral-200 pt-1 font-medium">
                <dt>After every lever</dt>
                <dd className="tabular-nums">{money2(line.optimisedMonthlyCost)}/mo</dd>
              </div>
            </dl>

            <p className="mt-4 text-sm text-neutral-500">
              Cheapest models that clear your bar, at list price before caching, batch and
              routing:
            </p>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-neutral-500">
                  <tr>
                    <th className="py-1 pr-4 font-normal">Option</th>
                    <th className="py-1 pr-4 font-normal">Monthly</th>
                    <th className="py-1 pr-4 font-normal">Tier</th>
                    <th className="py-1 font-normal">Trade-off</th>
                  </tr>
                </thead>
                <tbody>
                  {line.options.map((o) => (
                    <tr key={o.modelId} className="border-t border-neutral-100">
                      <td className="py-2 pr-4">{modelLabel(o.modelId)}</td>
                      <td className="py-2 pr-4 tabular-nums">{money(o.monthlyCost)}</td>
                      <td className="py-2 pr-4">{o.tier}/4</td>
                      <td className="py-2 text-neutral-600">{o.tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-10 rounded-xl bg-neutral-50 p-6">
        <h2 className="text-lg font-semibold">{view.verdict.title}</h2>
        <p className="mt-2 text-neutral-800">{view.verdict.body}</p>
        {view.verdict.cta === 'meterline' && (
          <p className="mt-3 text-sm text-neutral-600">
            Book a call with Meterline to lock in committed capacity at a discount.
          </p>
        )}
        {view.verdict.cta === 'notify' && (
          <p className="mt-3 text-sm text-neutral-600">
            Use the signup below and we will only write when the prices behind this report change.
          </p>
        )}
      </section>

      <SharePanel onCreated={setReportId} />
      <LeadForm reportId={reportId} kind={view.verdict.cta === 'notify' ? 'notify' : 'report'} />

      <p className="mt-8 text-xs text-neutral-500">
        Prices are list prices checked against each provider&apos;s own pricing page, and the
        calculation is deterministic code, not a model.
      </p>
    </main>
  );
}

function Headline({
  label,
  value,
  detail,
  highlight,
}: {
  label: string;
  value: string;
  detail?: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 p-5">
      <p className="text-sm text-neutral-600">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${highlight ? 'text-emerald-700' : ''}`}>{value}</p>
      {detail && <p className="mt-1 text-xs text-neutral-500">{detail}</p>}
    </div>
  );
}
