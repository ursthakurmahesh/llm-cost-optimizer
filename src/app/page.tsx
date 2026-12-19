import { WorkloadForm } from '@/components/WorkloadForm';

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Find out what your LLM bill should be
      </h1>
      <p className="mt-3 text-neutral-700">
        Describe your workload. See the cheapest model that still meets your quality bar, the
        levers you are missing, and what you would save.
      </p>
      <div className="mt-10">
        <WorkloadForm />
      </div>
    </main>
  );
}
