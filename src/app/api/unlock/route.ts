import { NextResponse } from "next/server";
import { getReport, unlockReport } from "@/lib/db";
import { toView } from "@/lib/report";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Beta gratuita: sblocco del report in cambio dell'email. */
export async function POST(req: Request) {
  let reportId = "";
  let email = "";
  let utmSource: string | null = null;
  let utmMedium: string | null = null;
  let utmCampaign: string | null = null;
  const cleanUtm = (v: unknown): string | null => {
    if (typeof v !== "string") return null;
    const s = v.trim().slice(0, 100);
    return s ? s.replace(/[^\w.\-]/g, "_") : null;
  };
  try {
    const body = await req.json();
    reportId = typeof body?.reportId === "string" ? body.reportId : "";
    email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const bRec = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    utmSource = cleanUtm(bRec.utmSource);
    utmMedium = cleanUtm(bRec.utmMedium);
    utmCampaign = cleanUtm(bRec.utmCampaign);
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Inserisci un indirizzo email valido." }, { status: 400 });
  }
  if (!(await getReport(reportId))) {
    return NextResponse.json({ error: "Report non trovato o scaduto." }, { status: 404 });
  }
  await unlockReport(reportId, email, { source: utmSource, medium: utmMedium, campaign: utmCampaign });
  const row = await getReport(reportId);
  if (!row) return NextResponse.json({ error: "Report non trovato." }, { status: 404 });
  return NextResponse.json(toView(reportId, row.data, row.unlocked));
}
