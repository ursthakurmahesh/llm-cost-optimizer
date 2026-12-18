import { NextResponse } from 'next/server';
import { callIntakeModel } from '@/lib/llmClient';
import { handleIntake } from '@/lib/intakeService';
import { clientKey, createRateLimiter } from '@/lib/rateLimit';
import { getStore } from '@/lib/store';

// Five attempts per IP per ten minutes: enough for a real visitor who is
// correcting their description, small enough that one IP cannot farm the key.
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, reason: 'empty', message: 'Send a JSON body with a description.' },
      { status: 400 },
    );
  }

  const description =
    typeof body === 'object' && body !== null && 'description' in body
      ? String((body as { description: unknown }).description ?? '')
      : '';

  const result = await handleIntake(
    { description, ip: clientKey(request.headers) },
    {
      limiter,
      store: getStore(),
      callModel: (text) => callIntakeModel(text),
      now: () => new Date(),
    },
  );

  // Soft failures are 200s with ok:false, because the page shows the message and
  // the manual form in place: a red network error would read as a broken tool.
  const status = result.ok ? 200 : result.reason === 'rate_limited' ? 429 : 200;
  return NextResponse.json(result, { status });
}
