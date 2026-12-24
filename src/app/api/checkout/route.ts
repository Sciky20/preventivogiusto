import { NextResponse } from "next/server";
import { REPORT_ID_RE, checkRateLimit, getReport } from "@/lib/db";
import {
  NO_STORE_HEADERS,
  REPORT_CURRENCY,
  REPORT_PRICE_CENTS,
  cleanUtm,
  getAppUrl,
  getClientIpHash,
} from "@/lib/security";
import { getStripe } from "@/lib/stripe";

const json = (body: unknown, status = 200, extraHeaders?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { ...NO_STORE_HEADERS, ...extraHeaders } });

export async function POST(req: Request) {
  const rl = await checkRateLimit(`checkout:10m:${getClientIpHash(req)}`, 15, 600);
  if (!rl.allowed) {
    return json({ error: "Troppi tentativi ravvicinati. Riprova tra poco." }, 429, {
      "Retry-After": String(rl.retryAfter),
    });
  }

  let reportId = "";
  let utmSource = "direct";
  let utmMedium = "none";
  let utmCampaign = "none";
  try {
    const body = await req.json();
    reportId = typeof body?.reportId === "string" ? body.reportId : "";
    utmSource = cleanUtm(body?.utmSource) ?? "direct";
    utmMedium = cleanUtm(body?.utmMedium) ?? "none";
    utmCampaign = cleanUtm(body?.utmCampaign) ?? "none";
  } catch {
    return json({ error: "Richiesta non valida." }, 400);
  }
  if (!REPORT_ID_RE.test(reportId)) {
    return json({ error: "Report non trovato." }, 404);
  }

  const row = await getReport(reportId);
  if (!row) return json({ error: "Report non trovato." }, 404);
  if (row.unlocked) return json({ url: `/?report=${reportId}` });

  const stripe = getStripe();
  if (!stripe) {
    return json({ error: "Pagamenti non configurati." }, 503);
  }

  const origin = getAppUrl();
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "it",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: REPORT_CURRENCY,
            unit_amount: REPORT_PRICE_CENTS,
            product_data: { name: "PreventivoGiusto Auto - Report completo" },
          },
        },
      ],
      metadata: {
        reportId,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
      },
      client_reference_id: reportId,
      success_url: `${origin}/?report=${reportId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?report=${reportId}`,
    });
    return json({ url: session.url });
  } catch (e) {
    console.error("checkout failure", e instanceof Error ? e.message : "unknown");
    return json({ error: "Impossibile avviare il pagamento." }, 502);
  }
}
