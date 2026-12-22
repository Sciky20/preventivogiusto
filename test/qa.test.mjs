import test from "node:test";
import assert from "node:assert";
import http from "node:http";
import { spawn } from "node:child_process";

const PORT = 3000;
const MOCK_AI_PORT = 4001;
const BASE_URL = `http://localhost:${PORT}`;

let mockAiServer;
let nextProcess;

// Mock AI Server responding with structured JSON matching RESPONSE_SCHEMA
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
                        voci: [
                          {
                            descrizione: "Cambio Olio Motore 5W40",
                            tipo: "ricambio",
                            codice_oem: "OIL5W40",
                            quantita: 4,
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
      if (nextProcess && !nextProcess.killed) {
        resolve();
      }
    }, 4000);
  });
}

test("QA Automated Test Suite", async (t) => {
  await startMockAiServer();
  await startNextServer();

  try {
    await t.test("1. Homepage loading and UTM parameters (utm_source, utm_medium)", async () => {
      const res = await fetch(`${BASE_URL}/?utm_source=google_ads&utm_medium=cpc`);
      assert.strictEqual(res.status, 200, "Homepage should return status 200");
      const html = await res.text();
      assert.ok(html.includes("PreventivoGiusto Auto"), "Homepage should contain title");
      assert.ok(html.includes("Carica foto o PDF"), "Homepage should contain upload CTA");
    });

    await t.test("2. API Input Validation: Missing file in form", async () => {
      const form = new FormData();
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, {
        method: "POST",
        body: form,
      });
      assert.strictEqual(res.status, 400, "Missing file should return 400");
      const json = await res.json();
      assert.strictEqual(json.error, "Nessun file ricevuto.");
    });

    await t.test("2b. API Input Validation: Empty body", async () => {
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, {
        method: "POST",
      });
      assert.strictEqual(res.status, 400, "Empty body should return 400");
      const json = await res.json();
      assert.strictEqual(json.error, "Richiesta non valida.");
    });

    await t.test("2c. API Input Validation: Invalid format", async () => {
      const form = new FormData();
      form.append("file", new Blob(["hello"], { type: "text/plain" }), "test.txt");
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, {
        method: "POST",
        body: form,
      });
      assert.strictEqual(res.status, 415, "Invalid file format should return 415");
      const json = await res.json();
      assert.strictEqual(json.error, "Formato non supportato. Usa JPG, PNG, WebP o PDF.");
    });

    await t.test("3. API Structured JSON Response & Mock AI Analysis", async () => {
      const form = new FormData();
      form.append(
        "file",
        new Blob(["fake pdf content"], { type: "application/pdf" }),
        "preventivo.pdf",
      );
      const res = await fetch(`${BASE_URL}/api/analyze-quote`, {
        method: "POST",
        body: form,
      });
      assert.strictEqual(res.status, 200, "Valid quote analysis should return 200");
      const data = await res.json();
      assert.ok(data.reportId, "Response should include reportId UUID");
      assert.strictEqual(data.veicolo, "Fiat Panda 1.2");
      assert.strictEqual(data.totale_preventivo, 105.0);
      assert.ok(Array.isArray(data.voci), "Response should include voci array");
      assert.strictEqual(data.voci.length, 2);
      // Server-side masking verification
      assert.strictEqual(data.voci[0].locked, false, "First item should be unlocked");
      assert.strictEqual(data.voci[1].locked, true, "Second item should be locked server-side");
      assert.ok(data.voci[0].link?.ebay, "Unlocked ricambio should have affiliate eBay link");
      assert.ok(data.voci[0].link?.amazon, "Unlocked ricambio should have affiliate Amazon link");
    });

    await t.test("4. Responsive layout viewports and static pages check", async () => {
      // Check mobile viewport simulation headers / responsive rendering
      const homeRes = await fetch(BASE_URL, {
        headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1" },
      });
      assert.strictEqual(homeRes.status, 200);

      // Check desktop viewport
      const desktopRes = await fetch(BASE_URL, {
        headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" },
      });
      assert.strictEqual(desktopRes.status, 200);

      // Check legal pages
      const privacyRes = await fetch(`${BASE_URL}/privacy`);
      assert.strictEqual(privacyRes.status, 200);

      const terminiRes = await fetch(`${BASE_URL}/termini`);
      assert.strictEqual(terminiRes.status, 200);

      // Check SEO vertical page /preventivo/rifacimento-frizione
      const seoRes = await fetch(`${BASE_URL}/preventivo/rifacimento-frizione`);
      assert.strictEqual(seoRes.status, 200, "SEO vertical page should return 200");
      const seoHtml = await seoRes.text();
      assert.ok(seoHtml.includes("Costo Rifacimento Frizione Auto"), "SEO page should contain title");
      assert.ok(seoHtml.includes("FAQPage"), "SEO page should contain FAQPage JSON-LD schema");
      assert.ok(seoHtml.includes("utm_source=seo_verticale"), "SEO page should contain utm_source");
      assert.ok(seoHtml.includes("rifacimento-frizione"), "SEO page should contain correct slug in UTM/links");

      // Check sitemap.xml
      const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
      assert.strictEqual(sitemapRes.status, 200, "sitemap.xml should return 200");
      const sitemapXml = await sitemapRes.text();
      assert.ok(sitemapXml.includes("/preventivo/rifacimento-frizione"), "sitemap should include vertical pages");

      // Check robots.txt
      const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
      assert.strictEqual(robotsRes.status, 200, "robots.txt should return 200");
      const robotsTxt = await robotsRes.text();
      assert.ok(robotsTxt.includes("sitemap.xml"), "robots.txt should point to sitemap");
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
