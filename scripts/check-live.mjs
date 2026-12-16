import assert from "node:assert";

const TARGETS = [
  { name: "RicambiAutoCheck Homepage", url: "https://ricambiautocheck.it", checkUtm: true },
  { name: "PreventivoGiusto Homepage", url: "https://preventivogiusto.vercel.app/", checkStatus: 200 },
  { name: "PreventivoGiusto Privacy", url: "https://preventivogiusto.vercel.app/privacy", checkStatus: 200 },
  { name: "PreventivoGiusto Termini", url: "https://preventivogiusto.vercel.app/termini", checkStatus: 200 },
  { name: "PreventivoGiusto SEO Frizione", url: "https://preventivogiusto.vercel.app/preventivo/rifacimento-frizione", checkStatus: 200 },
  { name: "PreventivoGiusto Sitemap", url: "https://preventivogiusto.vercel.app/sitemap.xml", checkStatus: 200 },
];

async function runLiveCheck() {
  console.log("AVVIO QA LIVE (0 Token / 3 secondi)...");
  let failed = 0;

  for (const t of TARGETS) {
    try {
      const res = await fetch(t.url, {
        headers: { "User-Agent": "PreventivoGiusto-QALive/1.0" },
      });
      if (res.status !== (t.checkStatus ?? 200)) {
        console.error(`[FAIL] ${t.name}: status ${res.status} (atteso ${t.checkStatus ?? 200})`);
        failed++;
        continue;
      }
      const html = await res.text();
      if (t.checkUtm) {
        const hasNavbar = html.includes("utm_medium=navbar");
        if (!hasNavbar) {
          console.error(`[FAIL] ${t.name}: Manca parametro UTM richiesto (utm_medium=navbar)`);
          failed++;
          continue;
        }
      }
      console.log(`[PASS] ${t.name} (${res.status})`);
    } catch (e) {
      console.error(`[FAIL] ${t.name}: Errore di rete`, e.message);
      failed++;
    }
  }

  // Verifica API error validation su preventivogiusto
  try {
    const apiRes = await fetch("https://preventivogiusto.vercel.app/api/analyze-quote", {
      method: "POST",
    });
    const json = await apiRes.json();
    if (apiRes.status === 400 && json.error) {
      console.log("[PASS] PreventivoGiusto API Error Validation (400)");
    } else {
      console.error("[FAIL] PreventivoGiusto API Error Validation non conforme", apiRes.status, json);
      failed++;
    }
  } catch (e) {
    console.error("[FAIL] PreventivoGiusto API check error:", e.message);
    failed++;
  }

  if (failed > 0) {
    console.error(`\nQA LIVE FALLITA: ${failed} controlli non superati.`);
    process.exit(1);
  } else {
    console.log("\nTUTTI I CONTROLLI QA LIVE SUPERATI CON SUCCESSO (0 token consumati).");
    process.exit(0);
  }
}

runLiveCheck();
