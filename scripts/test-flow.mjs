// Test end-to-end del flusso blocco/sblocco. Uso: node scripts/test-flow.mjs [file.pdf]
import { readFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const pdf = readFileSync(process.argv[2] ?? "/tmp/test-preventivo.pdf");
let failed = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} - ${name}${ok ? "" : " " + extra}`);
  if (!ok) failed++;
};

// 1. Analisi
const fd = new FormData();
fd.append("file", new Blob([pdf], { type: "application/pdf" }), "p.pdf");
const a = await fetch(`${BASE}/api/analyze-quote`, { method: "POST", body: fd });
check("analyze-quote -> 200", a.status === 200, `(${a.status})`);
const r = await a.json();
check("reportId UUID presente", /^[0-9a-f-]{36}$/.test(r.reportId ?? ""));
check("unlocked=false all'inizio", r.unlocked === false);
const lockedN = r.voci.filter((v) => v.locked).length;
check("prima voce sbloccata con link", !r.voci[0].locked && !!r.voci[0].link?.ebay && !!r.voci[0].link?.amazon);
check("voci successive oscurate lato server", lockedN >= 1 && r.voci.filter((v) => v.locked).every((v) => v.prezzo == null && !v.link && v.descrizione.startsWith("Voce riservata")));
const id = r.reportId;

// 2. Rilettura da DB: ancora bloccato
const g1 = await (await fetch(`${BASE}/api/report/${id}`)).json();
check("GET report prima del pagamento: resta bloccato", g1.unlocked === false && g1.voci.filter((v) => v.locked).length === lockedN);
check("falso session_id non sblocca", (await (await fetch(`${BASE}/api/report/${id}?session_id=cs_fake`)).json()).unlocked === false);

// 3. Sicurezza
check("report inesistente -> 404", (await fetch(`${BASE}/api/report/00000000-0000-4000-8000-000000000000`)).status === 404);
check("reportId malformato -> 404", (await fetch(`${BASE}/api/report/abc`)).status === 404);
const bad = await fetch(`${BASE}/api/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reportId: "00000000-0000-4000-8000-000000000000" }) });
check("checkout su report inesistente -> 404", bad.status === 404);
const wh = await fetch(`${BASE}/api/webhook/stripe`, { method: "POST", headers: { "stripe-signature": "t=1,v1=bad" }, body: "{}" });
check("webhook con firma falsa rifiutato (400/503)", [400, 503].includes(wh.status), `(${wh.status})`);
const g1b = await (await fetch(`${BASE}/api/report/${id}`)).json();
check("webhook falso non ha sbloccato nulla", g1b.unlocked === false);

// 4. Sblocco Beta con email
const post = (body) => fetch(`${BASE}/api/unlock`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
check("unlock senza email valida -> 400", (await post({ reportId: id, email: "non-una-email" })).status === 400);
check("unlock report inesistente -> 404", (await post({ reportId: "00000000-0000-4000-8000-000000000000", email: "a@b.it" })).status === 404);
check("report ancora bloccato dopo tentativi invalidi", (await (await fetch(`${BASE}/api/report/${id}`)).json()).unlocked === false);
const EMAIL = `test-${Date.now()}@example.com`;
const u = await post({ reportId: id, email: EMAIL });
const uj = await u.json();
check("unlock con email valida -> 200", u.status === 200, JSON.stringify(uj));

// 5. Dopo lo sblocco
const g2 = await (await fetch(`${BASE}/api/report/${id}`)).json();
check("dopo sblocco: unlocked=true (persistito)", g2.unlocked === true);
check("tutte le voci visibili con prezzo", g2.voci.every((v) => !v.locked && v.prezzo != null));
const ric = g2.voci.filter((v) => v.tipo === "ricambio");
check("link affiliati su tutti i ricambi", ric.length > 0 && ric.every((v) => v.link?.ebay && v.link?.amazon));
check("codici affiliati reali nei link", ric.every((v) => v.link.ebay.includes("campid=5339253914") && v.link.amazon.includes("tag=ricambirobot-21")));
check("totale invariato", g2.totale_preventivo === r.totale_preventivo);
console.log("  voci sbloccate:", g2.voci.map((v) => `${v.descrizione} (${v.prezzo} €, ${v.semaforo})`).join(" | "));

// 5b. Verifica diretta su Postgres (solo se PG_DATABASE_URL è impostata: node --env-file=.env.local ...)
if (process.env.PG_DATABASE_URL) {
  const { neon } = await import("@neondatabase/serverless");
  const db = neon(process.env.PG_DATABASE_URL);
  const rows = await db`SELECT unlocked, user_email FROM reports WHERE id = ${id}`;
  check("Neon: riga presente con unlocked=true ed email", rows[0]?.unlocked === true && rows[0]?.user_email === EMAIL);
  const old = "11111111-1111-4111-8111-111111111111";
  await db`INSERT INTO reports (id, data, created_at) VALUES (${old}, '{}'::jsonb, now() - interval '31 days') ON CONFLICT DO NOTHING`;
  const fd2 = new FormData();
  fd2.append("file", new Blob([pdf], { type: "application/pdf" }), "p.pdf");
  await fetch(`${BASE}/api/analyze-quote`, { method: "POST", body: fd2 });
  const gone = await db`SELECT 1 FROM reports WHERE id = ${old}`;
  check("Neon: report >30 giorni cancellato alla nuova creazione", gone.length === 0);
} else {
  console.log("  (PG_DATABASE_URL vuota: test su store in memoria, Neon NON verificato)");
}

// 6. Pagine legali
for (const p of ["/privacy", "/termini", "/"]) check(`pagina ${p} -> 200`, (await fetch(`${BASE}${p}`)).status === 200);

console.log(failed ? `\n${failed} TEST FALLITI` : "\nTUTTI I TEST PASSATI");
process.exit(failed ? 1 : 0);
