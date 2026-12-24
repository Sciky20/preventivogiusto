import { NextResponse } from "next/server";
import { cleanupExpiredRecords } from "@/lib/db";
import { NO_STORE_HEADERS, timingSafeBearerMatch } from "@/lib/security";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET?.trim() ?? "";
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET non configurato." }, { status: 503, headers: NO_STORE_HEADERS });
  }
  if (!timingSafeBearerMatch(req.headers.get("authorization"), secret)) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401, headers: NO_STORE_HEADERS });
  }
  const counts = await cleanupExpiredRecords();
  return NextResponse.json({ ok: true, ...counts }, { headers: NO_STORE_HEADERS });
}
