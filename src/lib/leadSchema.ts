import { z } from 'zod';

/** The spend bands offered on the form. Ordered, because the report sorts leads. */
export const SPEND_BANDS = ['under_100', '100_1000', '1k_5k', '5k_20k', 'over_20k'] as const;

export const SPEND_BAND_LABELS: Record<(typeof SPEND_BANDS)[number], string> = {
  under_100: 'Under $100 a month',
  '100_1000': '$100 to $1,000 a month',
  '1k_5k': '$1,000 to $5,000 a month',
  '5k_20k': '$5,000 to $20,000 a month',
  over_20k: 'Over $20,000 a month',
};

/**
 * What the lead form accepts. Email is the only required field: asking for a role
 * or a company before someone has seen their own number is how lead capture gets
 * ignored, so both are optional and the band is a dropdown, not a text box.
 */
export const leadInputSchema = z.object({
  email: z
    .string()
    .trim()
    .min(5, 'That does not look like an email address')
    .max(200)
    .email('That does not look like an email address'),
  company: z.string().trim().max(120).optional().or(z.literal('')),
  role: z.string().trim().max(80).optional().or(z.literal('')),
  spendBand: z.enum(SPEND_BANDS).optional(),
  reportId: z
    .string()
    .regex(/^[a-z0-9]{6,32}$/)
    .optional(),
  kind: z.enum(['report', 'notify', 'meterline']).default('report'),
});

export type LeadInput = z.infer<typeof leadInputSchema>;

export interface ParsedLead {
  email: string;
  company: string | null;
  role: string | null;
  spendBand: string | null;
  reportId: string | null;
  kind: 'report' | 'notify' | 'meterline';
}

export type LeadParseResult =
  | { ok: true; lead: ParsedLead }
  | { ok: false; error: string };

/** One place that turns form input into a record, so the route stays thin. */
export function parseLeadInput(raw: unknown): LeadParseResult {
  const parsed = leadInputSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { ok: false, error: first.message };
  }
  const value = parsed.data;
  return {
    ok: true,
    lead: {
      email: value.email.toLowerCase(),
      company: value.company?.trim() ? value.company.trim() : null,
      role: value.role?.trim() ? value.role.trim() : null,
      spendBand: value.spendBand ?? null,
      reportId: value.reportId ?? null,
      kind: value.kind,
    },
  };
}
