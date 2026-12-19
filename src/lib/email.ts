import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export type EmailResult =
  | { sent: true; via: 'resend' }
  | { sent: false; via: 'resend' | 'outbox' | 'none'; reason: string };

export interface EmailOptions {
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  /** Where the dev outbox goes when no provider is configured. */
  outboxDir?: string;
}

/**
 * Sends the report link. Resend when RESEND_API_KEY is set, because it is the
 * free tier the brief names and it is one HTTP call with no SDK. With no key the
 * message goes to a local outbox file and the caller says so, rather than the
 * form pretending an email was sent.
 */
export async function sendEmail(
  message: EmailMessage,
  { env = process.env, fetchImpl = fetch, outboxDir }: EmailOptions = {},
): Promise<EmailResult> {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) {
    const dir = outboxDir ?? env.DATA_DIR ?? path.join(process.cwd(), '.data');
    try {
      await fs.mkdir(dir, { recursive: true });
      await fs.appendFile(
        path.join(dir, 'outbox.jsonl'),
        `${JSON.stringify({ ...message, at: new Date().toISOString() })}\n`,
        'utf8',
      );
      return { sent: false, via: 'outbox', reason: 'RESEND_API_KEY is not set; wrote to the outbox' };
    } catch {
      return { sent: false, via: 'none', reason: 'RESEND_API_KEY is not set and the outbox is not writable' };
    }
  }

  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM ?? 'Meterline <onboarding@resend.dev>',
        to: [message.to],
        subject: message.subject,
        text: message.text,
      }),
    });
    if (!response.ok) {
      return { sent: false, via: 'resend', reason: `Resend returned ${response.status}` };
    }
    return { sent: true, via: 'resend' };
  } catch (error) {
    return {
      sent: false,
      via: 'resend',
      reason: error instanceof Error ? error.message : 'the email request failed',
    };
  }
}

/** The one email this product sends: your report, with its link. */
export function reportEmail(to: string, reportUrl: string, annualSaving: number): EmailMessage {
  const saving = Math.round(annualSaving).toLocaleString('en-US');
  return {
    to,
    subject: `Your LLM cost report${annualSaving > 0 ? `: $${saving} a year on the table` : ''}`,
    text: [
      'Here is the report you asked us to save.',
      '',
      reportUrl,
      '',
      annualSaving > 0
        ? `It shows $${saving} a year of savings, and the order the levers are applied in so nothing is double counted.`
        : 'It shows your workload is already close to the cheapest model that meets your bar, which is why we are not inventing a saving.',
      '',
      'Prices are list prices from each provider, checked against their own pricing pages. The maths is deterministic code, not a model.',
      '',
      'Meterline',
    ].join('\n'),
  };
}
