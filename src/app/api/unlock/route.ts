import { NextResponse } from "next/server";
import { REPORT_ID_RE, checkRateLimit, getReport, unlockReport } from "@/lib/db";
import { toView } from "@/lib/report";
import { NO_STORE_HEADERS, cleanUtm, getClientIpHash } from "@/lib/security";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (body: unknown, status = 200, extraHeaders?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { ...NO_STORE_HEADERS, ...extraHeaders } });

/** Beta gratuita: sblocco del report in cambio dell'email (mai sovrascrive un'email già salvata). */
export async function POST(req: Request) {
  const rl = await checkRateLimit(`unlock:10m:${getClientIpHash(req)}`, 15, 600);
  if (!rl.allowed) {
    return json({ error: "Troppi tentativi ravvicinati. Riprova tra poco." }, 429, {
      "Retry-After": String(rl.retryAfter),
    });
  }

  let reportId = "";
  let email = "";
  let utmSource: string | null = null;
  let utmMedium: string | null = null;
  let utmCampaign: string | null = null;
  try {
    const body = await req.json();
    reportId = typeof body?.reportId === "string" ? body.reportId : "";
    email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const bRec = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    utmSource = cleanUtm(bRec.utmSource, 100);
    utmMedium = cleanUtm(bRec.utmMedium, 100);
    utmCampaign = cleanUtm(bRec.utmCampaign, 100);
  } catch {
    return json({ error: "Richiesta non valida." }, 400);
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return json({ error: "Inserisci un indirizzo email valido." }, 400);
  }
  if (!REPORT_ID_RE.test(reportId)) {
    return json({ error: "Report non trovato o scaduto." }, 404);
  }
  const existing = await getReport(reportId);
  if (!existing) {
    return json({ error: "Report non trovato o scaduto." }, 404);
  }
  if (existing.paymentStatus === "refunded" || existing.paymentStatus === "disputed") {
    return json({ error: "Report revocato in seguito a rimborso o contestazione." }, 403);
  }

  await unlockReport(reportId, email, { source: utmSource, medium: utmMedium, campaign: utmCampaign });
  const row = await getReport(reportId);
  if (!row) return json({ error: "Report non trovato." }, 404);
  return json(toView(reportId, row.data, row.unlocked));
}
