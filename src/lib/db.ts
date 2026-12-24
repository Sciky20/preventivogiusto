import { neon } from "@neondatabase/serverless";
import type { FullReport } from "./types";

export const REPORT_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const RETENTION_DAYS = 30;

export type PaymentStatus = "none" | "paid" | "refunded" | "disputed";

export interface ReportRow {
  data: FullReport;
  unlocked: boolean;
  paymentStatus: PaymentStatus;
}

export interface UtmFields {
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
}

export interface PaymentLinkFields {
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  paymentStatus?: PaymentStatus;
}

interface MemRow {
  data: FullReport;
  unlocked: boolean;
  email: string | null;
  utm: UtmFields;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  paymentStatus: PaymentStatus;
  createdAt: number;
}

const g = globalThis as unknown as {
  __pgReports?: Map<string, MemRow>;
  __pgRateLimits?: Map<string, { count: number; resetAt: number }>;
  __pgStripeEvents?: Map<string, { type: string; processedAt: number }>;
};
const mem = (g.__pgReports ??= new Map<string, MemRow>());
const rlMem = (g.__pgRateLimits ??= new Map<string, { count: number; resetAt: number }>());
const stripeEventsMem = (g.__pgStripeEvents ??= new Map<string, { type: string; processedAt: number }>());

let schemaReady: Promise<unknown> | null = null;

function allowMemoryStore(): boolean {
  if (process.env.VERCEL) return false;
  if (process.env.NODE_ENV !== "production") return true;
  return process.env.PG_ALLOW_MEMORY_STORE === "1";
}

function getDb() {
  const url = process.env.PG_DATABASE_URL?.trim();
  if (url) return neon(url);
  if (!allowMemoryStore()) throw new Error("PG_DATABASE_URL mancante");
  return null;
}

async function ensureSchema(db: NonNullable<ReturnType<typeof getDb>>) {
  if (process.env.PG_SKIP_RUNTIME_DDL === "1") return;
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
    await db`ALTER TABLE reports ADD COLUMN IF NOT EXISTS stripe_session_id TEXT`;
    await db`ALTER TABLE reports ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT`;
    await db`ALTER TABLE reports ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'none'`;
    await db`
      CREATE TABLE IF NOT EXISTS rate_limits (
        bucket TEXT PRIMARY KEY,
        count INTEGER NOT NULL,
        reset_at TIMESTAMPTZ NOT NULL
      )`;
    await db`
      CREATE TABLE IF NOT EXISTS stripe_events (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
  })().catch((e) => {
    schemaReady = null;
    throw e;
  });
  await schemaReady;
}

export async function saveReport(id: string, data: FullReport): Promise<void> {
  const db = getDb();
  if (!db) {
    const cutoff = Date.now() - RETENTION_DAYS * 86_400_000;
    for (const [k, v] of mem) if (v.createdAt < cutoff) mem.delete(k);
    mem.set(id, {
      data,
      unlocked: false,
      email: null,
      utm: {},
      stripeSessionId: null,
      stripePaymentIntentId: null,
      paymentStatus: "none",
      createdAt: Date.now(),
    });
    return;
  }
  await ensureSchema(db);
  await db`DELETE FROM reports WHERE created_at < now() - make_interval(days => ${RETENTION_DAYS})`.catch((e) =>
    console.error("cleanup failure", e),
  );
  await db`INSERT INTO reports (id, data) VALUES (${id}, ${JSON.stringify(data)}::jsonb)`;
}

export async function getReport(id: string): Promise<ReportRow | null> {
  if (!REPORT_ID_RE.test(id)) return null;
  const db = getDb();
  if (!db) {
    const r = mem.get(id);
    if (!r || r.createdAt < Date.now() - RETENTION_DAYS * 86_400_000) return null;
    return { data: r.data, unlocked: r.unlocked, paymentStatus: r.paymentStatus };
  }
  await ensureSchema(db);
  const rows = (await db`
    SELECT data, unlocked, COALESCE(payment_status, 'none') AS "paymentStatus"
    FROM reports
    WHERE id = ${id} AND created_at >= now() - make_interval(days => ${RETENTION_DAYS})`) as ReportRow[];
  return rows[0] ?? null;
}

export async function unlockReport(
  id: string,
  email?: string,
  utm?: UtmFields,
  payment?: PaymentLinkFields,
): Promise<boolean> {
  if (!REPORT_ID_RE.test(id)) return false;
  const db = getDb();
  if (!db) {
    const r = mem.get(id);
    if (!r || r.createdAt < Date.now() - RETENTION_DAYS * 86_400_000) return false;
    r.unlocked = true;
    if (email && !r.email) r.email = email;
    if (utm?.source && !r.utm.source) r.utm.source = utm.source;
    if (utm?.medium && !r.utm.medium) r.utm.medium = utm.medium;
    if (utm?.campaign && !r.utm.campaign) r.utm.campaign = utm.campaign;
    if (payment?.stripeSessionId && !r.stripeSessionId) r.stripeSessionId = payment.stripeSessionId;
    if (payment?.stripePaymentIntentId && !r.stripePaymentIntentId) {
      r.stripePaymentIntentId = payment.stripePaymentIntentId;
    }
    if (payment?.paymentStatus) r.paymentStatus = payment.paymentStatus;
    return true;
  }
  await ensureSchema(db);
  const rows = await db`
    UPDATE reports
    SET
      unlocked = true,
      user_email = COALESCE(user_email, ${email ?? null}),
      utm_source = COALESCE(utm_source, ${utm?.source ?? null}),
      utm_medium = COALESCE(utm_medium, ${utm?.medium ?? null}),
      utm_campaign = COALESCE(utm_campaign, ${utm?.campaign ?? null}),
      stripe_session_id = COALESCE(stripe_session_id, ${payment?.stripeSessionId ?? null}),
      stripe_payment_intent_id = COALESCE(stripe_payment_intent_id, ${payment?.stripePaymentIntentId ?? null}),
      payment_status = COALESCE(${payment?.paymentStatus ?? null}, payment_status)
    WHERE id = ${id} AND created_at >= now() - make_interval(days => ${RETENTION_DAYS})
    RETURNING id`;
  return rows.length > 0;
}

export async function revokeReportByPayment(
  paymentIntentId: string | null,
  sessionId: string | null,
  status: "refunded" | "disputed",
): Promise<boolean> {
  if (!paymentIntentId && !sessionId) return false;
  const db = getDb();
  if (!db) {
    let updated = false;
    for (const r of mem.values()) {
      const hitPi = paymentIntentId && r.stripePaymentIntentId === paymentIntentId;
      const hitSid = sessionId && r.stripeSessionId === sessionId;
      if (hitPi || hitSid) {
        r.unlocked = false;
        r.paymentStatus = status;
        updated = true;
      }
    }
    return updated;
  }
  await ensureSchema(db);
  let rows: unknown[];
  if (paymentIntentId && sessionId) {
    rows = await db`
      UPDATE reports SET unlocked = false, payment_status = ${status}
      WHERE stripe_payment_intent_id = ${paymentIntentId} OR stripe_session_id = ${sessionId}
      RETURNING id`;
  } else if (paymentIntentId) {
    rows = await db`
      UPDATE reports SET unlocked = false, payment_status = ${status}
      WHERE stripe_payment_intent_id = ${paymentIntentId}
      RETURNING id`;
  } else {
    rows = await db`
      UPDATE reports SET unlocked = false, payment_status = ${status}
      WHERE stripe_session_id = ${sessionId}
      RETURNING id`;
  }
  return rows.length > 0;
}

export async function checkRateLimit(
  bucket: string,
  limit: number,
  windowSeconds: number,
): Promise<{ allowed: boolean; retryAfter: number }> {
  const safeWindow = Math.max(1, Math.trunc(windowSeconds));
  const safeLimit = Math.max(1, Math.trunc(limit));
  const db = getDb();
  if (!db) {
    const now = Date.now();
    if (rlMem.size > 5000) {
      for (const [k, v] of rlMem) if (v.resetAt <= now) rlMem.delete(k);
    }
    const cur = rlMem.get(bucket);
    if (!cur || cur.resetAt <= now) {
      rlMem.set(bucket, { count: 1, resetAt: now + safeWindow * 1000 });
      return { allowed: true, retryAfter: safeWindow };
    }
    cur.count += 1;
    return {
      allowed: cur.count <= safeLimit,
      retryAfter: Math.max(1, Math.ceil((cur.resetAt - now) / 1000)),
    };
  }
  await ensureSchema(db);
  const rows = (await db`
    INSERT INTO rate_limits (bucket, count, reset_at)
    VALUES (${bucket}, 1, now() + make_interval(secs => ${safeWindow}))
    ON CONFLICT (bucket) DO UPDATE SET
      count = CASE WHEN rate_limits.reset_at <= now() THEN 1 ELSE rate_limits.count + 1 END,
      reset_at = CASE
        WHEN rate_limits.reset_at <= now() THEN now() + make_interval(secs => ${safeWindow})
        ELSE rate_limits.reset_at
      END
    RETURNING count, GREATEST(1, CEIL(EXTRACT(EPOCH FROM (reset_at - now()))))::int AS "retryAfter"`) as {
    count: number;
    retryAfter: number;
  }[];
  const row = rows[0];
  return { allowed: row.count <= safeLimit, retryAfter: row.retryAfter };
}

export async function claimStripeEvent(eventId: string, eventType: string): Promise<boolean> {
  const db = getDb();
  if (!db) {
    if (stripeEventsMem.has(eventId)) return false;
    stripeEventsMem.set(eventId, { type: eventType, processedAt: Date.now() });
    return true;
  }
  await ensureSchema(db);
  const rows = await db`
    INSERT INTO stripe_events (id, type) VALUES (${eventId}, ${eventType})
    ON CONFLICT (id) DO NOTHING RETURNING id`;
  return rows.length > 0;
}

export async function releaseStripeEvent(eventId: string): Promise<void> {
  const db = getDb();
  if (!db) {
    stripeEventsMem.delete(eventId);
    return;
  }
  await ensureSchema(db);
  await db`DELETE FROM stripe_events WHERE id = ${eventId}`;
}

export async function cleanupExpiredRecords(): Promise<{
  deletedReports: number;
  deletedRateLimits: number;
  deletedStripeEvents: number;
}> {
  const db = getDb();
  if (!db) {
    const now = Date.now();
    const reportCut = now - RETENTION_DAYS * 86_400_000;
    const eventCut = now - 90 * 86_400_000;
    let deletedReports = 0;
    let deletedRateLimits = 0;
    let deletedStripeEvents = 0;
    for (const [k, v] of mem) if (v.createdAt < reportCut) { mem.delete(k); deletedReports++; }
    for (const [k, v] of rlMem) if (v.resetAt < now - 3_600_000) { rlMem.delete(k); deletedRateLimits++; }
    for (const [k, v] of stripeEventsMem) if (v.processedAt < eventCut) { stripeEventsMem.delete(k); deletedStripeEvents++; }
    return { deletedReports, deletedRateLimits, deletedStripeEvents };
  }
  await ensureSchema(db);
  const r1 = await db`DELETE FROM reports WHERE created_at < now() - make_interval(days => ${RETENTION_DAYS}) RETURNING id`;
  const r2 = await db`DELETE FROM rate_limits WHERE reset_at < now() - interval '1 hour' RETURNING bucket`;
  const r3 = await db`DELETE FROM stripe_events WHERE processed_at < now() - interval '90 days' RETURNING id`;
  return { deletedReports: r1.length, deletedRateLimits: r2.length, deletedStripeEvents: r3.length };
}
