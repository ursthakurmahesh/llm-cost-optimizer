import { describe, expect, it } from 'vitest';
import { parseLeadInput } from '../src/lib/leadSchema';
import { submitLead, type LeadDeps } from '../src/lib/leadService';
import { reportEmail } from '../src/lib/email';
import { createRateLimiter } from '../src/lib/rateLimit';
import { buildSharedReport } from '../src/lib/shareReport';
import type { EmailMessage, EmailResult } from '../src/lib/email';
import type { Lead, SharedReport, Store } from '../src/lib/store';
import type { WorkloadLine } from '../src/lib/types';

const line: WorkloadLine = {
  id: 'l1',
  label: 'Support bot',
  provider: 'openai',
  modelId: 'gpt-6.3-astra',
  requestsPerMonth: 40000,
  avgInputTokens: 2000,
  avgOutputTokens: 400,
  taskType: 'chat',
  quality: 'good_enough',
  repeatedPrefixShare: 0.6,
  batchableShare: 0.2,
};

function memoryStore(reports: SharedReport[] = []): Store & { leads: Lead[] } {
  const leads: Lead[] = [];
  const spend = new Map<string, number>();
  return {
    leads,
    async saveReport() {},
    async getReport(id) {
      return reports.find((r) => r.id === id) ?? null;
    },
    async saveLead(lead) {
      leads.push(lead);
    },
    async llmSpendOn(day) {
      return spend.get(day) ?? 0;
    },
    async addLlmSpend(day, amount) {
      const total = (spend.get(day) ?? 0) + amount;
      spend.set(day, total);
      return total;
    },
  };
}

function deps(overrides: Partial<LeadDeps> & { sendResult?: EmailResult } = {}): LeadDeps & {
  sent: EmailMessage[];
} {
  const sent: EmailMessage[] = [];
  const { sendResult, ...rest } = overrides;
  return {
    sent,
    limiter: createRateLimiter({ limit: 5, windowMs: 60_000, now: () => 0 }),
    store: memoryStore(),
    send: async (message) => {
      sent.push(message);
      return sendResult ?? { sent: true, via: 'resend' };
    },
    now: () => new Date('2026-12-19T06:00:00Z'),
    siteUrl: 'https://credex-app.vercel.app',
    ...rest,
  };
}

describe('lead form input', () => {
  it('rejects an address that is not an email', () => {
    const result = parseLeadInput({ email: 'not-an-email' });
    expect(result.ok).toBe(false);
  });

  it('lowercases the email and turns empty optionals into null', () => {
    const result = parseLeadInput({ email: '  Someone@Example.COM ', company: '  ', role: '' });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lead.email).toBe('someone@example.com');
    expect(result.lead.company).toBeNull();
    expect(result.lead.role).toBeNull();
    expect(result.lead.kind).toBe('report');
  });

  it('rejects a report id that is not one of ours', () => {
    const result = parseLeadInput({ email: 'a@b.co', reportId: '../../etc/passwd' });
    expect(result.ok).toBe(false);
  });

  it('keeps the optional fields when they are given', () => {
    const result = parseLeadInput({
      email: 'cto@example.com',
      company: 'Acme',
      role: 'CTO',
      spendBand: '5k_20k',
      kind: 'meterline',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lead).toMatchObject({
      company: 'Acme',
      role: 'CTO',
      spendBand: '5k_20k',
      kind: 'meterline',
    });
  });
});

describe('submitting a lead', () => {
  it('stores the lead and emails the report link built from the stored report', async () => {
    const report = buildSharedReport([line], new Date('2026-12-19T05:00:00Z'), 'abc234defg');
    const store = memoryStore([report]);
    const d = deps({ store });

    const result = await submitLead(
      { raw: { email: 'a@b.co', reportId: 'abc234defg' }, ip: '1.1.1.1' },
      d,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.emailed).toBe(true);
    expect(store.leads).toHaveLength(1);
    expect(store.leads[0].email).toBe('a@b.co');
    expect(d.sent[0].text).toContain('https://credex-app.vercel.app/r/abc234defg');
    expect(d.sent[0].subject).toMatch(/a year on the table/);
  });

  it('still succeeds when the email provider fails', async () => {
    const report = buildSharedReport([line], new Date('2026-12-19T05:00:00Z'), 'abc234defg');
    const store = memoryStore([report]);
    const d = deps({ store, sendResult: { sent: false, via: 'resend', reason: 'boom' } });

    const result = await submitLead(
      { raw: { email: 'a@b.co', reportId: 'abc234defg' }, ip: '1.1.1.1' },
      d,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.emailed).toBe(false);
    expect(result.note).toMatch(/could not be sent/i);
    expect(store.leads).toHaveLength(1);
  });

  it('rate limits after the window is used up', async () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: () => 0 });
    const d = deps({ limiter });
    const first = await submitLead({ raw: { email: 'a@b.co' }, ip: '2.2.2.2' }, d);
    const second = await submitLead({ raw: { email: 'a@b.co' }, ip: '2.2.2.2' }, d);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.status).toBe(429);
  });

  it('rejects an invalid address without storing anything', async () => {
    const store = memoryStore();
    const d = deps({ store });
    const result = await submitLead({ raw: { email: 'nope' }, ip: '3.3.3.3' }, d);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(422);
    expect(store.leads).toHaveLength(0);
  });
});

describe('the report email', () => {
  it('names the saving and the link, and says something honest when there is none', () => {
    const withSaving = reportEmail('a@b.co', 'https://x.test/r/abc', 13440);
    expect(withSaving.subject).toContain('$13,440');
    expect(withSaving.text).toContain('https://x.test/r/abc');

    const none = reportEmail('a@b.co', 'https://x.test/r/abc', 0);
    expect(none.text).toMatch(/not inventing a saving/);
  });
});
