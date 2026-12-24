import { NextResponse } from "next/server";
import {
  REPORT_ID_RE,
  claimStripeEvent,
  releaseStripeEvent,
  revokeReportByPayment,
  unlockReport,
} from "@/lib/db";
import { REPORT_CURRENCY, REPORT_PRICE_CENTS, cleanUtm } from "@/lib/security";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.PG_STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Webhook non configurato." }, { status: 503 });
  }
  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Firma mancante." }, { status: 400 });

  const payload = await req.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Firma non valida." }, { status: 400 });
  }

  const claimed = await claimStripeEvent(event.id, event.type);
  if (!claimed) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const s = event.data.object;
        const reportId = s.metadata?.reportId ?? "";
        const amountOk = s.amount_total === REPORT_PRICE_CENTS;
        const currencyOk = (s.currency ?? "").toLowerCase() === REPORT_CURRENCY;
        if (s.mode === "payment" && s.payment_status === "paid" && REPORT_ID_RE.test(reportId)) {
          if (!amountOk || !currencyOk) {
            console.error("stripe amount/currency mismatch", event.id, reportId, s.amount_total, s.currency);
            break;
          }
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
        }
        break;
      }
      case "charge.refunded": {
        const c = event.data.object;
        if (c.refunded || c.amount_refunded > 0) {
          const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id ?? null;
          await revokeReportByPayment(pi, null, "refunded");
        }
        break;
      }
      case "charge.dispute.created": {
        const d = event.data.object;
        const pi = typeof d.payment_intent === "string" ? d.payment_intent : d.payment_intent?.id ?? null;
        await revokeReportByPayment(pi, null, "disputed");
        break;
      }
      default:
        break;
    }
    return NextResponse.json({ received: true });
  } catch (e) {
    await releaseStripeEvent(event.id).catch(() => {});
    console.error("webhook handler failure", event.type, e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "Errore interno webhook." }, { status: 500 });
  }
}
