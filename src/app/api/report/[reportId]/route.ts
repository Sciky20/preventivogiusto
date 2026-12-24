import { NextResponse } from "next/server";
import { REPORT_ID_RE, getReport, unlockReport } from "@/lib/db";
import { toView } from "@/lib/report";
import { NO_STORE_HEADERS, REPORT_CURRENCY, REPORT_PRICE_CENTS, cleanUtm } from "@/lib/security";
import { getStripe } from "@/lib/stripe";

const SESSION_ID_RE = /^cs_[A-Za-z0-9_]{8,200}$/;

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: NO_STORE_HEADERS });

export async function GET(
  req: Request,
  { params }: { params: Promise<{ reportId: string }> },
) {
  const { reportId } = await params;
  if (!REPORT_ID_RE.test(reportId)) return json({ error: "Report non trovato." }, 404);

  let row = await getReport(reportId);
  if (!row) return json({ error: "Report non trovato." }, 404);

  const sessionId = new URL(req.url).searchParams.get("session_id");
  const blocked = row.paymentStatus === "refunded" || row.paymentStatus === "disputed";
  if (!row.unlocked && !blocked && sessionId && SESSION_ID_RE.test(sessionId)) {
    const stripe = getStripe();
    if (stripe) {
      try {
        const s = await stripe.checkout.sessions.retrieve(sessionId);
        const amountOk = s.amount_total === REPORT_PRICE_CENTS;
        const currencyOk = (s.currency ?? "").toLowerCase() === REPORT_CURRENCY;
        if (s.mode === "payment" && s.payment_status === "paid" && s.metadata?.reportId === reportId && amountOk && currencyOk) {
          const paymentIntentId =
            typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? null;
          await unlockReport(
            reportId,
            s.customer_details?.email?.trim().toLowerCase() || undefined,
            {
              source: cleanUtm(s.metadata?.utm_source),
              medium: cleanUtm(s.metadata?.utm_medium),
              campaign: cleanUtm(s.metadata?.utm_campaign),
            },
            {
              stripeSessionId: s.id,
              stripePaymentIntentId: paymentIntentId,
              paymentStatus: "paid",
            },
          );
          row = { ...row, unlocked: true, paymentStatus: "paid" };
        }
      } catch (e) {
        console.error("session verify failure", e instanceof Error ? e.message : "unknown");
      }
    }
  }
  return json(toView(reportId, row.data, row.unlocked));
}
