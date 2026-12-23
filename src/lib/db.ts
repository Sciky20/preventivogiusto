import { neon } from "@neondatabase/serverless";
import type { FullReport } from "./types";

export const REPORT_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** Conservazione massima dei report (GDPR / Beta gratuita). */
export const RETENTION_DAYS = 30;

interface Row {
  data: FullReport;
  unlocked: boolean;
}
interface MemRow extends Row {
  email: string | null;
  createdAt: number;
}

// Store in memoria: SOLO sviluppo locale, usato se PG_DATABASE_URL non è impostata.
const g = globalThis as unknown as { __pgReports?: Map<string, MemRow> };
const mem = (g.__pgReports ??= new Map<string, MemRow>());

export const usingMemoryStore = () => !process.env.PG_DATABASE_URL;

let schemaReady: Promise<unknown> | null = null;

function sql() {
  const url = process.env.PG_DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

async function ensureSchema(db: NonNullable<ReturnType<typeof sql>>) {
  schemaReady ??= (async () => {
    await db`
      CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        unlocked BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    await db`ALTER TABLE reports ADD COLUMN IF NOT EXISTS user_email TEXT`;
  await db`ALTER TABLE reports ADD COLUMN IF NOT EXISTS utm_source TEXT`;
  await db`ALTER TABLE reports ADD COLUMN IF NOT EXISTS utm_medium TEXT`;
  await db`ALTER TABLE reports ADD COLUMN IF NOT EXISTS utm_campaign TEXT`;
  })().catch((e) => {
    schemaReady = null;
    throw e;
  });
  await schemaReady;
}

/** Salva un nuovo report ed elimina quelli più vecchi di RETENTION_DAYS. */
export async function saveReport(id: string, data: FullReport): Promise<void> {
  const db = sql();
  if (!db) {
    const allowMem = process.env.PG_ALLOW_MEMORY_STORE === "1" && !process.env.VERCEL;
    if (process.env.NODE_ENV === "production" && !allowMem) throw new Error("PG_DATABASE_URL mancante");
    const cutoff = Date.now() - RETENTION_DAYS * 86_400_000;
    for (const [k, v] of mem) if (v.createdAt < cutoff) mem.delete(k);
    mem.set(id, { data, unlocked: false, email: null, createdAt: Date.now() });
    return;
  }
  await ensureSchema(db);
  // La pulizia non deve mai bloccare la creazione del report.
  await db`DELETE FROM reports WHERE created_at < now() - make_interval(days => ${RETENTION_DAYS})`.catch((e) =>
    console.error("cleanup failure", e),
  );
  await db`INSERT INTO reports (id, data) VALUES (${id}, ${JSON.stringify(data)}::jsonb)`;
}

export async function getReport(id: string): Promise<Row | null> {
  if (!REPORT_ID_RE.test(id)) return null;
  const db = sql();
  if (!db) {
    const r = mem.get(id);
    return r ? { data: r.data, unlocked: r.unlocked } : null;
  }
  await ensureSchema(db);
  const rows = (await db`
    SELECT data, unlocked FROM reports
    WHERE id = ${id} AND created_at >= now() - make_interval(days => ${RETENTION_DAYS})`) as Row[];
  return rows[0] ?? null;
}

/** Sblocca il report (pagamento o Beta con email). Ritorna true se il report esiste. */
export interface UtmFields {
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
}

export async function unlockReport(id: string, email?: string, utm?: UtmFields): Promise<boolean> {
  if (!REPORT_ID_RE.test(id)) return false;
  const db = sql();
  if (!db) {
    const r = mem.get(id);
    if (!r) return false;
    r.unlocked = true;
    if (email) r.email = email;
    return true;
  }
  await ensureSchema(db);
  const rows = await db`
    UPDATE reports SET unlocked = true, user_email = COALESCE(${email ?? null}, user_email), utm_source = COALESCE(${utm?.source ?? null}, utm_source), utm_medium = COALESCE(${utm?.medium ?? null}, utm_medium), utm_campaign = COALESCE(${utm?.campaign ?? null}, utm_campaign) WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

/** Solo per i test: legge l'email salvata. */
export async function getReportEmail(id: string): Promise<string | null> {
  const db = sql();
  if (!db) return mem.get(id)?.email ?? null;
  await ensureSchema(db);
  const rows = (await db`SELECT user_email FROM reports WHERE id = ${id}`) as { user_email: string | null }[];
  return rows[0]?.user_email ?? null;
}
