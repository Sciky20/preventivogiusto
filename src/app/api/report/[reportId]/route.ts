import { NextResponse } from "next/server";
import { getReport, unlockReport } from "@/lib/db";
import { toView } from "@/lib/report";
import { getStripe } from "@/lib/stripe";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ reportId: string }> },
) {
  const { reportId } = await params;
  let row = await getReport(reportId);
  if (!row) return NextResponse.json({ error: "Report non trovato." }, { status: 404 });

  // Al ritorno da Stripe il webhook potrebbe non essere ancora arrivato:
  // verifichiamo direttamente la sessione di pagamento e sblochiamo.
  const sessionId = new URL(req.url).searchParams.get("session_id");
  if (!row.unlocked && sessionId) {
    const stripe = getStripe();
    if (stripe) {
      try {
        const s = await stripe.checkout.sessions.retrieve(sessionId);
        if (s.payment_status === "paid" && s.metadata?.reportId === reportId) {
          await unlockReport(reportId);
          row = { ...row, unlocked: true };
        }
      } catch (e) {
        console.error("session verify failure", e);
      }
    }
  }
  return NextResponse.json(toView(reportId, row.data, row.unlocked));
}
