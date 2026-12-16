import { NextResponse } from "next/server";
import { getReport, unlockReport } from "@/lib/db";
import { toView } from "@/lib/report";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Beta gratuita: sblocco del report in cambio dell'email. */
export async function POST(req: Request) {
  let reportId = "";
  let email = "";
  try {
    const body = await req.json();
    reportId = typeof body?.reportId === "string" ? body.reportId : "";
    email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Inserisci un indirizzo email valido." }, { status: 400 });
  }
  if (!(await getReport(reportId))) {
    return NextResponse.json({ error: "Report non trovato o scaduto." }, { status: 404 });
  }
  await unlockReport(reportId, email);
  const row = await getReport(reportId);
  if (!row) return NextResponse.json({ error: "Report non trovato." }, { status: 404 });
  return NextResponse.json(toView(reportId, row.data, row.unlocked));
}
