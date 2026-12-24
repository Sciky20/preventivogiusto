import { createHash, timingSafeEqual } from "node:crypto";

export const REPORT_PRICE_CENTS = 399;
export const REPORT_CURRENCY = "eur";
export const MAX_PDF_PAGES = (() => {
  const n = Number(process.env.PG_MAX_PDF_PAGES);
  return Number.isInteger(n) && n >= 1 && n <= 50 ? n : 10;
})();

export const ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type AllowedMime = (typeof ALLOWED_MIME)[number];

export const NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PDF_ENCRYPT_RE = /\/Encrypt(?=\s|[<\[(0-9/])/;
const PDF_ACTIVE_RE = /\/(JavaScript|JS|XFA|Launch|RichMedia)(?=\s|[<\[(>/])/;
const PDF_PAGE_RE = /\/Type\s*\/Page(?![a-zA-Z0-9])/g;
const PDF_PAGES_COUNT_A_RE = /\/Type\s*\/Pages\b[\s\S]{0,300}?\/Count\s+(\d+)/g;
const PDF_PAGES_COUNT_B_RE = /\/Count\s+(\d+)[\s\S]{0,300}?\/Type\s*\/Pages\b/g;

function normalizeOrigin(raw: string | undefined, requireHttps: boolean): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "https:" && (requireHttps || u.protocol !== "http:")) return null;
    return u.origin;
  } catch {
    return null;
  }
}

export function getAppUrl(): string {
  const onVercel = Boolean(process.env.VERCEL);
  const explicit = normalizeOrigin(process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL, onVercel);
  if (explicit) return explicit;
  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) {
    const u = normalizeOrigin(`https://${prodHost}`, true);
    if (u) return u;
  }
  const previewHost = process.env.VERCEL_URL?.trim();
  if (previewHost) {
    const u = normalizeOrigin(`https://${previewHost}`, true);
    if (u) return u;
  }
  const port = /^\d+$/.test(process.env.PORT ?? "") ? process.env.PORT : "3000";
  return `http://localhost:${port}`;
}

export function getClientIp(req: Request): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd ? fwd.slice(0, 64) : "unknown";
}

export function getClientIpHash(req: Request): string {
  const salt = process.env.PG_RATE_LIMIT_SALT || process.env.PG_GEMINI_API_KEY || "pg-rl-local";
  return createHash("sha256").update(`${salt}:${getClientIp(req)}`).digest("hex").slice(0, 32);
}

export function detectAllowedMime(buf: Buffer): AllowedMime | null {
  if (buf.length >= 5 && buf.subarray(0, 5).toString("latin1") === "%PDF-") {
    return "application/pdf";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  if (buf.length >= 8 && buf.subarray(0, 8).equals(PNG_SIG)) {
    return "image/png";
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("latin1") === "RIFF" &&
    buf.subarray(8, 12).toString("latin1") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export type PdfCheckResult = "ok" | "encrypted" | "active_content" | "too_many_pages";

/** Controllo binario conservativo (i PDF con object stream compressi richiedono parser dedicato nell'MVP B2B). */
export function inspectPdfBuffer(buf: Buffer, maxPages: number = MAX_PDF_PAGES): PdfCheckResult {
  const text = buf.toString("latin1");
  if (PDF_ENCRYPT_RE.test(text)) return "encrypted";
  if (PDF_ACTIVE_RE.test(text)) return "active_content";

  const pageMatches = text.match(PDF_PAGE_RE)?.length ?? 0;
  if (pageMatches > maxPages) return "too_many_pages";

  for (const re of [PDF_PAGES_COUNT_A_RE, PDF_PAGES_COUNT_B_RE]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const count = Number(m[1]);
      if (Number.isFinite(count) && count > maxPages) return "too_many_pages";
    }
  }
  return "ok";
}

export async function verifyTurnstile(
  req: Request,
  token: string | null,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const secret = process.env.PG_TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (process.env.PG_REQUIRE_TURNSTILE === "1") {
      return { ok: false, status: 503, error: "Verifica anti-bot non configurata." };
    }
    return { ok: true };
  }
  const clean = token?.trim() ?? "";
  if (!clean || clean.length > 2048) {
    return { ok: false, status: 403, error: "Completa la verifica anti-bot e riprova." };
  }
  try {
    const body = new URLSearchParams({ secret, response: clean });
    const ip = getClientIp(req);
    if (ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return { ok: false, status: 503, error: "Verifica anti-bot temporaneamente non disponibile." };
    }
    const data = (await res.json()) as { success?: unknown };
    if (data.success !== true) {
      return { ok: false, status: 403, error: "Verifica anti-bot non valida." };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 503, error: "Verifica anti-bot temporaneamente non disponibile." };
  }
}

export function cleanUtm(v: unknown, maxLen = 64): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().slice(0, maxLen);
  return s ? s.replace(/[^\w.\-]/g, "_") : null;
}

export function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export function toCents(v: unknown): number | null {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 10_000_000) return null;
  return Math.round(v * 100);
}

export function timingSafeBearerMatch(authHeader: string | null, secret: string): boolean {
  if (!secret || !authHeader?.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7);
  if (!token) return false;
  const a = createHash("sha256").update(token).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}
