import { NextResponse } from "next/server";
import { getReport, unlockReport } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  let reportId = "";
  let utmSource = "direct";
  let utmMedium = "none";
  let utmCampaign = "none";
  try {
    const body = await req.json();
    reportId = typeof body?.reportId === "string" ? body.reportId : "";
    utmSource = typeof body?.utmSource === "string" && body.utmSource.trim() ? body.utmSource.trim().slice(0, 64) : "direct";
    utmMedium = typeof body?.utmMedium === "string" && body.utmMedium.trim() ? body.utmMedium.trim().slice(0, 64) : "none";
    utmCampaign = typeof body?.utmCampaign === "string" && body.utmCampaign.trim() ? body.utmCampaign.trim().slice(0, 64) : "none";
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }
  const row = await getReport(reportId);
  if (!row) return NextResponse.json({ error: "Report non trovato." }, { status: 404 });
  if (row.unlocked) return NextResponse.json({ url: `/?report=${reportId}` });

  const stripe = getStripe();
  if (!stripe) {
    // Modalità demo: sblocco immediato, mai in produzione.
    if (false) {
      return NextResponse.json({ error: "Pagamenti non configurati." }, { status: 503 });
    }
    await unlockReport(reportId);
    return NextResponse.json({ url: `/?report=${reportId}&demo=1`, demo: true });
  }

  const origin = new URL(req.url).origin;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "it",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: 399,
            product_data: { name: "PreventivoGiusto Auto - Report completo" },
          },
        },
      ],
      metadata: { reportId, utm_source: utmSource, utm_medium: utmMedium, utm_campaign: utmCampaign },
      client_reference_id: reportId,
      success_url: `${origin}/?report=${reportId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?report=${reportId}`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("checkout failure", e);
    return NextResponse.json({ error: "Impossibile avviare il pagamento." }, { status: 502 });
  }
}
