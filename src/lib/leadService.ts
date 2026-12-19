import { reportEmail, type EmailMessage, type EmailResult } from './email';
import { parseLeadInput } from './leadSchema';
import type { RateLimiter } from './rateLimit';
import type { Lead, Store } from './store';

export interface LeadDeps {
  limiter: RateLimiter;
  store: Store;
  send: (message: EmailMessage) => Promise<EmailResult>;
  now: () => Date;
  /** Absolute origin the report links are built from. */
  siteUrl: string;
}

export type LeadResult =
  | { ok: true; status: 201; emailed: boolean; note: string }
  | { ok: false; status: 400 | 422 | 429 | 503; error: string };

/**
 * The lead form, start to finish, with every dependency injected so the whole
 * path is testable: rate limit, validation, the record, and the email. The
 * report link and its savings come from the stored report, never from the
 * browser, so a lead cannot be emailed a number the report does not say.
 */
export async function submitLead(
  input: { raw: unknown; ip: string },
  deps: LeadDeps,
): Promise<LeadResult> {
  const limit = deps.limiter.check(input.ip);
  if (!limit.allowed) {
    return {
      ok: false,
      status: 429,
      error: `Too many submissions from this address. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.`,
    };
  }

  const parsed = parseLeadInput(input.raw);
  if (!parsed.ok) return { ok: false, status: 422, error: parsed.error };

  const lead: Lead = {
    id: `lead-${deps.now().getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    email: parsed.lead.email,
    company: parsed.lead.company,
    role: parsed.lead.role,
    spendBand: parsed.lead.spendBand,
    reportId: parsed.lead.reportId,
    kind: parsed.lead.kind,
    createdAt: deps.now().toISOString(),
  };

  try {
    await deps.store.saveLead(lead);
  } catch (error) {
    console.error('saving a lead failed', error);
    return { ok: false, status: 503, error: 'Could not save that just now. Try again in a moment.' };
  }

  // The email is best effort: the lead is already stored, so a provider outage
  // must not turn into a failed submission the visitor retries four times.
  let emailed = false;
  let note = 'Saved.';
  if (lead.reportId) {
    const report = await deps.store.getReport(lead.reportId).catch(() => null);
    if (report) {
      const url = `${deps.siteUrl.replace(/\/$/, '')}/r/${report.id}`;
      const result = await deps.send(reportEmail(lead.email, url, report.view.headline.annualSaving));
      emailed = result.sent;
      note = result.sent
        ? 'Saved, and the report link is on its way to your inbox.'
        : 'Saved. The email could not be sent right now, so keep this page open for the link.';
    } else {
      note = 'Saved. That report has expired, so there is no link to send.';
    }
  }

  return { ok: true, status: 201, emailed, note };
}
