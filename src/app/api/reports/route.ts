import { NextResponse } from 'next/server';
import { clientKey, createRateLimiter } from '@/lib/rateLimit';
import { buildSharedReport } from '@/lib/shareReport';
import { getStore } from '@/lib/store';
import { formStateSchema, toWorkloadLine } from '@/lib/workloadForm';

// A share link costs nothing to make, but it is a write endpoint, so it gets a
// ceiling too: 20 an hour from one address is far more than a person needs.
const limiter = createRateLimiter({ limit: 20, windowMs: 60 * 60 * 1000 });

export async function POST(request: Request) {
  const limit = limiter.check(clientKey(request.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many share links from this address. Try again shortly.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Send a JSON body.' }, { status: 400 });
  }

  const parsed = formStateSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: `${first.path.join('.')}: ${first.message}` },
      { status: 422 },
    );
  }

  const report = buildSharedReport(parsed.data.lines.map(toWorkloadLine));
  try {
    await getStore().saveReport(report);
  } catch (error) {
    console.error('saving a shared report failed', error);
    return NextResponse.json(
      { error: 'Could not save the report. Try again in a moment.' },
      { status: 503 },
    );
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? new URL(request.url).origin;
  return NextResponse.json({ id: report.id, url: `${origin}/r/${report.id}` }, { status: 201 });
}
