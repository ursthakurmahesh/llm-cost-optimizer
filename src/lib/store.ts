import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { WorkloadLine } from './types';
import type { ReportView } from './reportView';

/**
 * A report that has been given a public URL. It holds the workload and the
 * numbers only: the public page is generated from this record, so anything not
 * in here can never leak onto it. Email and company live on the lead, a
 * separate record keyed by report id.
 */
export interface SharedReport {
  id: string;
  createdAt: string;
  lines: WorkloadLine[];
  view: ReportView;
}

export type LeadKind = 'report' | 'notify' | 'meterline';

export interface Lead {
  id: string;
  email: string;
  company: string | null;
  role: string | null;
  spendBand: string | null;
  reportId: string | null;
  kind: LeadKind;
  createdAt: string;
}

export interface Store {
  saveReport(report: SharedReport): Promise<void>;
  getReport(id: string): Promise<SharedReport | null>;
  saveLead(lead: Lead): Promise<void>;
  /** USD spent on the LLM key for one UTC day, used to enforce the hard cap. */
  llmSpendOn(day: string): Promise<number>;
  addLlmSpend(day: string, amountUsd: number): Promise<number>;
}

/**
 * File-backed store for local development and for a single long-lived server.
 * It is honest about its limit: on a serverless host the filesystem is
 * per-instance and temporary, so a deploy must set DATABASE_URL instead.
 */
export function createFileStore(dir: string): Store {
  const reportsDir = path.join(dir, 'reports');

  async function writeAtomic(file: string, body: string) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, body, 'utf8');
    await fs.rename(tmp, file);
  }

  async function readJson<T>(file: string): Promise<T | null> {
    try {
      return JSON.parse(await fs.readFile(file, 'utf8')) as T;
    } catch {
      return null;
    }
  }

  return {
    async saveReport(report) {
      await writeAtomic(path.join(reportsDir, `${report.id}.json`), JSON.stringify(report));
    },
    async getReport(id) {
      if (!/^[a-z0-9]{6,32}$/.test(id)) return null;
      return readJson<SharedReport>(path.join(reportsDir, `${id}.json`));
    },
    async saveLead(lead) {
      await fs.mkdir(dir, { recursive: true });
      await fs.appendFile(path.join(dir, 'leads.jsonl'), `${JSON.stringify(lead)}\n`, 'utf8');
    },
    async llmSpendOn(day) {
      const spend = await readJson<Record<string, number>>(path.join(dir, 'llm-spend.json'));
      return spend?.[day] ?? 0;
    },
    async addLlmSpend(day, amountUsd) {
      const file = path.join(dir, 'llm-spend.json');
      const spend = (await readJson<Record<string, number>>(file)) ?? {};
      spend[day] = Math.round(((spend[day] ?? 0) + amountUsd) * 1_000_000) / 1_000_000;
      await writeAtomic(file, JSON.stringify(spend));
      return spend[day];
    },
  };
}

/**
 * Postgres store, for the deploy: Neon, Supabase or any Postgres URL works.
 * Tables are created on first use so a fresh database needs no migration step.
 * Every value goes through a bound parameter; no SQL is built from input.
 */
export function createPostgresStore(connectionString: string): Store {
  let pool: import('pg').Pool | null = null;
  let schemaReady: Promise<void> | null = null;

  async function getPool() {
    if (!pool) {
      const { Pool } = await import('pg');
      pool = new Pool({ connectionString, max: 3 });
    }
    return pool;
  }

  async function ensureSchema() {
    if (!schemaReady) {
      schemaReady = (async () => {
        const p = await getPool();
        await p.query(`
          create table if not exists shared_reports (
            id text primary key,
            created_at timestamptz not null,
            payload jsonb not null
          );
          create table if not exists leads (
            id text primary key,
            created_at timestamptz not null,
            email text not null,
            company text,
            role text,
            spend_band text,
            report_id text,
            kind text not null
          );
          create table if not exists llm_spend (
            day date primary key,
            amount_usd numeric(12, 6) not null default 0
          );
        `);
      })().catch((error) => {
        schemaReady = null;
        throw error;
      });
    }
    return schemaReady;
  }

  return {
    async saveReport(report) {
      await ensureSchema();
      const p = await getPool();
      await p.query(
        'insert into shared_reports (id, created_at, payload) values ($1, $2, $3) on conflict (id) do nothing',
        [report.id, report.createdAt, JSON.stringify(report)],
      );
    },
    async getReport(id) {
      if (!/^[a-z0-9]{6,32}$/.test(id)) return null;
      await ensureSchema();
      const p = await getPool();
      const result = await p.query<{ payload: SharedReport }>(
        'select payload from shared_reports where id = $1',
        [id],
      );
      return result.rows[0]?.payload ?? null;
    },
    async saveLead(lead) {
      await ensureSchema();
      const p = await getPool();
      await p.query(
        `insert into leads (id, created_at, email, company, role, spend_band, report_id, kind)
         values ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          lead.id,
          lead.createdAt,
          lead.email,
          lead.company,
          lead.role,
          lead.spendBand,
          lead.reportId,
          lead.kind,
        ],
      );
    },
    async llmSpendOn(day) {
      await ensureSchema();
      const p = await getPool();
      const result = await p.query<{ amount_usd: string }>(
        'select amount_usd from llm_spend where day = $1',
        [day],
      );
      return Number(result.rows[0]?.amount_usd ?? 0);
    },
    async addLlmSpend(day, amountUsd) {
      await ensureSchema();
      const p = await getPool();
      const result = await p.query<{ amount_usd: string }>(
        `insert into llm_spend (day, amount_usd) values ($1, $2)
         on conflict (day) do update set amount_usd = llm_spend.amount_usd + excluded.amount_usd
         returning amount_usd`,
        [day, amountUsd],
      );
      return Number(result.rows[0]?.amount_usd ?? 0);
    },
  };
}

let cached: Store | null = null;

/**
 * Postgres when DATABASE_URL is set, otherwise the local file store. The
 * choice is logged once so a deploy that forgot the variable is visible in the
 * logs rather than discovered when a share link 404s.
 */
export function getStore(env: NodeJS.ProcessEnv = process.env): Store {
  if (cached) return cached;
  if (env.DATABASE_URL) {
    cached = createPostgresStore(env.DATABASE_URL);
    return cached;
  }
  console.warn(
    'DATABASE_URL is not set: using the local file store in .data. Set DATABASE_URL on the deploy.',
  );
  cached = createFileStore(env.DATA_DIR ?? path.join(process.cwd(), '.data'));
  return cached;
}

/** Tests build their own store; this drops the cached one between them. */
export function resetStoreForTests() {
  cached = null;
}
