import { WorkloadForm } from '@/components/WorkloadForm';

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Find out what your LLM bill should be
      </h1>
      <p className="mt-3 text-neutral-700">
        Tell us what you run today. We will show you the cheaper model that still meets your
        quality bar, the pricing levers you are missing, and what you would save every month.
        Free, no login, and the maths is deterministic.
      </p>
      <div className="mt-10">
        <WorkloadForm />
      </div>
    </main>
  );
}
