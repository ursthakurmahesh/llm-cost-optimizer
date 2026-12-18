import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { LeverChart } from '@/components/LeverChart';
import { money, shareTitle, toPublicReport } from '@/lib/shareReport';
import { getStore } from '@/lib/store';

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const report = await getStore().getReport(id);
  if (!report) return { title: 'Report not found — Meterline' };

  const pub = toPublicReport(report);
  const title = `${shareTitle(pub.headline)} — Meterline`;
  const description = `${money(pub.headline.currentMonthly)} a month today, ${money(pub.headline.optimisedMonthly)} after the model swap, caching, batch and routing. Free report, no login.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      siteName: 'Meterline',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default function SharedReportPage({ params }: Params) {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <Suspense fallback={<p className="text-neutral-600">Loading the report...</p>}>
        <ReportBody params={params} />
      </Suspense>
    </main>
  );
}

async function ReportBody({ params }: Params) {
  const { id } = await params;
  const report = await getStore().getReport(id);
  if (!report) notFound();

  const pub = toPublicReport(report);

  return (
    <>
      <p className="text-sm font-medium uppercase tracking-wide text-neutral-500">
        Meterline cost report
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{shareTitle(pub.headline)}</h1>
      <p className="mt-2 text-neutral-700">
        {money(pub.headline.currentMonthly)} a month today. {money(pub.headline.optimisedMonthly)}{' '}
        after the model swap, caching, batch and routing. That is{' '}
        {pub.headline.savingPercent}% of the bill.
      </p>

      <section className="mt-8 grid gap-6 sm:grid-cols-3">
        <Headline label="Spends now" value={`${money(pub.headline.currentMonthly)}/mo`} />
        <Headline label="Optimised" value={`${money(pub.headline.optimisedMonthly)}/mo`} />
        <Headline
          label="Saving"
          value={`${money(pub.headline.annualSaving)}/yr`}
          detail={`${pub.headline.savingPercent}% of the bill`}
          highlight
        />
      </section>

      {pub.leverBars.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold">Where the saving comes from</h2>
          <div className="mt-4 rounded-xl border border-neutral-200 p-6">
            <LeverChart bars={pub.leverBars} />
          </div>
        </section>
      )}

      <section className="mt-10 space-y-4">
        <h2 className="text-lg font-semibold">Line by line</h2>
        {pub.lines.map((line, index) => (
          <article
            key={`${line.label}-${index}`}
            className="rounded-xl border border-neutral-200 p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-medium">{line.label}</h3>
              <p className="text-sm text-neutral-600">
                {money(line.currentMonthlyCost)} to {money(line.optimisedMonthlyCost)} a month
              </p>
            </div>
            <p className="mt-2 text-sm text-neutral-700">{line.reason}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 rounded-xl bg-neutral-50 p-6">
        <h2 className="text-lg font-semibold">{pub.verdict.title}</h2>
        <p className="mt-2 text-neutral-800">{pub.verdict.body}</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-neutral-900 px-5 py-2 text-sm font-semibold text-white"
        >
          Run this for your own workload
        </Link>
      </section>

      <p className="mt-8 text-xs text-neutral-500">
        This page shows the workload and the numbers only. Prices are list prices from each
        provider&apos;s own pricing page, and the calculation is deterministic code.
      </p>
    </>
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
