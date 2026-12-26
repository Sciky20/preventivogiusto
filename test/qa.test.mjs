import test from "node:test";
import assert from "node:assert";
import http from "node:http";
import { spawn } from "node:child_process";

const PORT = 3000;
const MOCK_AI_PORT = 4001;
const BASE_URL = `http://localhost:${PORT}`;
const VALID_PDF = "%PDF-1.4\n1 0 obj<< /Type /Catalog >>endobj\n2 0 obj<< /Type /Page >>endobj\ntrailer<<>>\n%%EOF";

let mockAiServer;
let nextProcess;

function startMockAiServer() {
  return new Promise((resolve) => {
    mockAiServer = http.createServer((req, res) => {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        res.setHeader("Content-Type", "application/json");
        res.writeHead(200);
        res.end(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        veicolo: "Fiat Panda 1.2",
                        totale_stampato: 105.0,
                        voci: [
                          {
                            descrizione: "Cambio Olio Motore 5W40",
                            tipo: "ricambio",
                            codice_oem: "OIL5W40",
                            quantita: 4,
                            prezzo_unitario: 15.0,
                            prezzo: 60.0,
                            prezzo_medio_stimato: 50.0,
                            semaforo: "giallo",
                            nota: "Prezzo leggermente superiore alla media.",
                          },
                          {
                            descrizione: "Manodopera Tagliando",
                            tipo: "manodopera",
                            codice_oem: null,
                            quantita: 1,
                            prezzo_unitario: 45.0,
                            prezzo: 45.0,
                            prezzo_medio_stimato: 40.0,
                            semaforo: "verde",
                            nota: "In linea con la media di mercato.",
                          },
                        ],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
        );
      });
    });
    mockAiServer.listen(MOCK_AI_PORT, resolve);
  });
}

function startNextServer() {
  return new Promise((resolve) => {
    nextProcess = spawn("npm", ["run", "start"], {
      detached: process.platform !== "win32",
      env: {
        ...process.env,
        PORT: String(PORT),
        PG_GEMINI_API_KEY: "test-api-key",
        PG_GEMINI_API_BASE: `http://localhost:${MOCK_AI_PORT}`,
        PG_ALLOW_MEMORY_STORE: "1",
        PG_DATABASE_URL: "",
        PG_RL_ANALYZE_10M: "12",
        PG_STRIPE_SECRET_KEY: "",
        CRON_SECRET: "",
      },
      stdio: "pipe",
    });

    let output = "";
    nextProcess.stdout.on("data", (d) => {
      output += d.toString();
      if (output.includes("Local:") || output.includes("Ready in") || output.includes("started server")) {
        resolve();
      }
    });
    nextProcess.stderr.on("data", (d) => {
      output += d.toString();
    });

    setTimeout(() => {
      if (nextProcess && !nextProcess.killed) resolve();
    }, 4000);
  });
}

test("QA Automated Test Suite", async (t) => {
  await startMockAiServer();
  await startNextServer();

  try {
    await t.test("1. Homepage loading, UTM parameters and security headers", async () => {
      const res = await fetch(`${BASE_URL}/?utm_source=google_ads&utm_medium=cpc`);
      assert.strictEqual(res.status, 200, "Homepage should return status 200");
      assert.strictEqual(res.headers.get("x-content-type-options"), "nosniff");
      assert.strictEqual(res.headers.get("x-frame-options"), "DENY");
      assert.ok(res.headers.get("content-security-policy")?.includes("frame-ancestors 'none'"));
      const html = await res.text();
      assert.ok(html.includes("PreventivoGiusto Auto"), "Homepage should contain title");
      assert.ok(html.includes("Carica foto o PDF"), "Homepage should contain upload CTA");
      assert.ok(!/affiliazi/i.test(html), "Homepage must not contain commercial partner clauses");
      assert.ok(!html.includes("Informativa cookie") && !html.includes("pg_cookie_notice_ok"), "Cookie banner must be removed");
      const mainClose = html.indexOf("</main>");
      const footerOpen = html.indexOf("<footer");
      assert.ok(mainClose > 0 && footerOpen > mainClose, "Footer should be placed outside <main>");
    });

    await t.test("2. API Input Validation: Missing file in form", async () => {
      const form = new FormData();
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 400, "Missing file should return 400");
      const json = await res.json();
      assert.strictEqual(json.error, "Nessun file ricevuto.");
    });

    await t.test("2b. API Input Validation: Empty body", async () => {
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST" });
      assert.strictEqual(res.status, 400, "Empty body should return 400");
      const json = await res.json();
      assert.strictEqual(json.error, "Richiesta non valida.");
    });

    await t.test("2c. API Input Validation: Invalid MIME format", async () => {
      const form = new FormData();
      form.append("file", new Blob(["hello"], { type: "text/plain" }), "test.txt");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 415, "Invalid file format should return 415");
      const json = await res.json();
      assert.strictEqual(json.error, "Formato non supportato. Usa JPG, PNG, WebP o PDF.");
    });

    await t.test("2d. API Security: Reject fake PDF magic bytes", async () => {
      const form = new FormData();
      form.append("file", new Blob(["fake pdf content"], { type: "application/pdf" }), "fake.pdf");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 415, "Spoofed PDF must return 415");
    });

    await t.test("2e. API Security: Reject encrypted PDF", async () => {
      const form = new FormData();
      form.append("file", new Blob(["%PDF-1.4\n/Encrypt 1 0 R\n"], { type: "application/pdf" }), "enc.pdf");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 415, "Encrypted PDF must return 415");
    });

    await t.test("2f. API Security: Reject PDF with embedded JavaScript", async () => {
      const form = new FormData();
      form.append("file", new Blob(["%PDF-1.4\n/JavaScript (alert(1))\n"], { type: "application/pdf" }), "js.pdf");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 415, "JS PDF must return 415");
    });

    await t.test("2g. API Security: Reject PDF exceeding page limit", async () => {
      const pages = Array.from({ length: 11 }, (_, i) => `${i + 2} 0 obj<< /Type /Page >>endobj`).join("\n");
      const form = new FormData();
      form.append("file", new Blob([`%PDF-1.4\n${pages}\n%%EOF`], { type: "application/pdf" }), "big.pdf");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 413, "Oversized page count must return 413");
    });

    await t.test("2h. API Security: Reject PDF larger than 4 MiB (413)", async () => {
      const oversize = Buffer.alloc(4 * 1024 * 1024 + 100, 0x20);
      Buffer.from("%PDF-1.4\n").copy(oversize, 0);
      const form = new FormData();
      form.append("file", new Blob([oversize], { type: "application/pdf" }), "over4mb.pdf");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 413, "PDF over 4 MiB must return 413");
      const json = await res.json();
      assert.strictEqual(json.error, "File troppo grande (max 4 MB).");
    });

    await t.test("2i. API Security: Reject image larger than 4 MiB (413)", async () => {
      const oversize = Buffer.alloc(4 * 1024 * 1024 + 100, 0x00);
      oversize[0] = 0xff;
      oversize[1] = 0xd8;
      oversize[2] = 0xff;
      const form = new FormData();
      form.append("file", new Blob([oversize], { type: "image/jpeg" }), "over4mb.jpg");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 413, "Image over 4 MiB must return 413");
      const json = await res.json();
      assert.strictEqual(json.error, "File troppo grande (max 4 MB).");
    });

    let createdReportId = "";
    await t.test("3. API Structured JSON Response, Server Masking & No-Store Headers", async () => {
      const form = new FormData();
      form.append("file", new Blob([VALID_PDF], { type: "application/pdf" }), "preventivo.pdf");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST", body: form });
      assert.strictEqual(res.status, 200, "Valid quote analysis should return 200");
      assert.ok(res.headers.get("cache-control")?.includes("no-store"));
      const data = await res.json();
      assert.ok(data.reportId, "Response should include reportId UUID");
      createdReportId = data.reportId;
      assert.strictEqual(data.veicolo, "Fiat Panda 1.2");
      assert.strictEqual(data.totale_preventivo, 105.0);
      assert.ok(Array.isArray(data.voci), "Response should include voci array");
      assert.strictEqual(data.voci.length, 2);
      assert.strictEqual(data.voci[0].locked, false, "First item should be unlocked");
      assert.strictEqual(data.voci[1].locked, true, "Second item should be locked server-side");
      assert.strictEqual(data.voci[0].link, undefined, "Quote items must not include external link field");
      assert.strictEqual(data.reconciliation_alerts, undefined, "Matching totals should have no alerts");
    });

    await t.test("3b. Report headers, checkout fail-closed (503) & cron fail-closed (503)", async () => {
      const repRes = await fetch(`${BASE_URL}/api/report/${createdReportId}`);
      assert.strictEqual(repRes.status, 200);
      assert.ok(repRes.headers.get("cache-control")?.includes("no-store"));
      assert.strictEqual(repRes.headers.get("referrer-policy"), "no-referrer");

      const coRes = await fetch(`${BASE_URL}/api/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: createdReportId }),
      });
      assert.strictEqual(coRes.status, 503, "Missing Stripe key must return 503");

      const cronRes = await fetch(`${BASE_URL}/api/cron/cleanup`);
      assert.strictEqual(cronRes.status, 503, "Missing CRON_SECRET must return 503");
    });

    await t.test("3c. API Rate Limiting on analyze-quote (429)", async () => {
      let hit429 = false;
      let retryAfter = null;
      for (let i = 0; i < 6; i++) {
        const res = await fetch(`${BASE_URL}/api/analyze-quote`, { method: "POST" });
        if (res.status === 429) {
          hit429 = true;
          retryAfter = res.headers.get("retry-after");
          break;
        }
      }
      assert.ok(hit429, "Rate limit should return 429 after configured threshold");
      assert.ok(Number(retryAfter) >= 1, "429 should include Retry-After header");
    });

    await t.test("4. Responsive layout viewports and static pages check", async () => {
      const homeRes = await fetch(BASE_URL, {
        headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1" },
      });
      assert.strictEqual(homeRes.status, 200);

      const desktopRes = await fetch(BASE_URL, {
        headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" },
      });
      assert.strictEqual(desktopRes.status, 200);

      const privacyRes = await fetch(`${BASE_URL}/privacy`);
      assert.strictEqual(privacyRes.status, 200);
      const privacyHtml = await privacyRes.text();
      assert.ok(!/affiliazi/i.test(privacyHtml), "Privacy must not contain commercial partner clauses");

      const terminiRes = await fetch(`${BASE_URL}/termini`);
      assert.strictEqual(terminiRes.status, 200);

      const seoRes = await fetch(`${BASE_URL}/preventivo/rifacimento-frizione`);
      assert.strictEqual(seoRes.status, 200, "SEO vertical page should return 200");
      const seoHtml = await seoRes.text();
      assert.ok(seoHtml.includes("Costo Rifacimento Frizione Auto"));
      assert.ok(seoHtml.includes("FAQPage"));
      assert.ok(seoHtml.includes("utm_source=seo_verticale"));
      assert.ok(seoHtml.includes("rifacimento-frizione"));

      const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
      assert.strictEqual(sitemapRes.status, 200);
      assert.ok((await sitemapRes.text()).includes("/preventivo/rifacimento-frizione"));

      const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
      assert.strictEqual(robotsRes.status, 200);
      assert.ok((await robotsRes.text()).includes("sitemap.xml"));
    });
  } finally {
    if (nextProcess && nextProcess.pid) {
      const killTree = (sig) => {
        try {
          if (process.platform !== "win32") process.kill(-nextProcess.pid, sig);
          else nextProcess.kill(sig);
        } catch {}
      };
      killTree("SIGTERM");
      await new Promise((res) => {
        if (nextProcess.exitCode !== null || nextProcess.signalCode !== null) return res();
        const timer = setTimeout(() => { killTree("SIGKILL"); res(); }, 1500);
        timer.unref();
        nextProcess.once("exit", () => { clearTimeout(timer); res(); });
      });
      nextProcess.stdout?.destroy();
      nextProcess.stderr?.destroy();
      nextProcess.stdin?.destroy();
      nextProcess.unref();
    }
    if (mockAiServer) {
      mockAiServer.closeAllConnections?.();
      await new Promise((res) => {
        const t = setTimeout(res, 1000);
        t.unref();
        mockAiServer.close(() => { clearTimeout(t); res(); });
      });
    }
  }
});
