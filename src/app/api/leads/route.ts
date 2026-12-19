import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';
import { submitLead } from '@/lib/leadService';
import { clientKey, createRateLimiter } from '@/lib/rateLimit';
import { getStore } from '@/lib/store';

// Five submissions an hour per address. A person saves one report and maybe asks
// for a price-drop alert; five is generous, and it keeps a script from filling
// the table with junk addresses.
const limiter = createRateLimiter({ limit: 5, windowMs: 60 * 60 * 1000 });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Send a JSON body.' }, { status: 400 });
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? new URL(request.url).origin;

  const result = await submitLead(
    { raw: body, ip: clientKey(request.headers) },
    {
      limiter,
      store: getStore(),
      send: (message) => sendEmail(message),
      now: () => new Date(),
      siteUrl,
    },
  );

  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, emailed: result.emailed, note: result.note }, { status: 201 });
}
