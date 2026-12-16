import { NextResponse } from "next/server";
import { buildAffiliateLinks } from "@/lib/affiliate";
import { saveReport } from "@/lib/db";
import { toView } from "@/lib/report";
import type {
  FullReport,
  Semaforo,
  TipoVoce,
  VoceAnalizzata,
} from "@/lib/types";

export const maxDuration = 60;

// gemini-2.5-flash non è più disponibile ai nuovi utenti (404): default sul successore.
const MODEL = process.env.PG_GEMINI_MODEL || "gemini-3.5-flash-lite";
const GEMINI_BASE = process.env.PG_GEMINI_API_BASE || "https://generativelanguage.googleapis.com";
const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const DISCLAIMER =
  "Analisi generata da intelligenza artificiale a scopo puramente indicativo. I prezzi di confronto sono stime basate su medie rilevate online in Italia e non sostituiscono la valutazione di un professionista.";

// Regole da .claude/skills/oem-quote-auditor/SKILL.md
const SYSTEM_PROMPT = `Sei un perito tecnico che analizza preventivi di officine auto in Italia.
Regole:
1. Suddividi ogni voce in "ricambio", "manodopera" o "materiale_consumo".
2. Estrai il codice_oem solo se leggibile nel documento o certo dal modello auto; altrimenti null.
3. Assegna a ogni voce un semaforo ("verde", "giallo", "rosso") confrontando il prezzo con la media online in Italia (manodopera media tra 35 e 55 euro/ora + IVA). Verde = in linea o sotto la media; giallo = leggermente superiore; rosso = nettamente superiore.
4. Tono tecnico e neutro: mai "truffa" o "gonfiato"; usa formule come "prezzo superiore alla media rilevata online".
Indica in prezzo_medio_stimato la media online stimata per la voce (stessa quantità, stessa IVA del documento), oppure null se non stimabile.
"prezzo" è il totale della riga. Ignora e non riportare dati personali (nome, targa, indirizzo). Rispondi solo con JSON conforme allo schema, in italiano.`;

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    veicolo: { type: "STRING", nullable: true },
    voci: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          descrizione: { type: "STRING" },
          tipo: {
            type: "STRING",
            enum: ["ricambio", "manodopera", "materiale_consumo"],
          },
          codice_oem: { type: "STRING", nullable: true },
          quantita: { type: "NUMBER" },
          prezzo: { type: "NUMBER", nullable: true },
          prezzo_medio_stimato: { type: "NUMBER", nullable: true },
          semaforo: { type: "STRING", enum: ["verde", "giallo", "rosso"] },
          nota: { type: "STRING" },
        },
        required: ["descrizione", "tipo", "quantita", "semaforo", "nota"],
      },
    },
  },
  required: ["voci"],
};

const TIPI: TipoVoce[] = ["ricambio", "manodopera", "materiale_consumo"];
const SEMAFORI: Semaforo[] = ["verde", "giallo", "rosso"];

const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= 0
    ? Math.round(v * 100) / 100
    : null;

interface RawVoce {
  descrizione?: unknown;
  tipo?: unknown;
  codice_oem?: unknown;
  quantita?: unknown;
  prezzo?: unknown;
  prezzo_medio_stimato?: unknown;
  semaforo?: unknown;
  nota?: unknown;
}

export async function POST(req: Request) {
  const apiKey = process.env.PG_GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Servizio non configurato: manca PG_GEMINI_API_KEY." },
      { status: 500 },
    );
  }

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("file");
    if (f instanceof File) file = f;
  } catch {
    return NextResponse.json(
      { error: "Richiesta non valida." },
      { status: 400 },
    );
  }
  if (!file)
    return NextResponse.json(
      { error: "Nessun file ricevuto." },
      { status: 400 },
    );
  if (!ALLOWED_MIME.includes(file.type)) {
    return NextResponse.json(
      { error: "Formato non supportato. Usa JPG, PNG, WebP o PDF." },
      { status: 415 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File troppo grande (max 8 MB)." },
      { status: 413 },
    );
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  let raw: { veicolo?: unknown; voci?: RawVoce[] };
  try {
    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType: file.type, data: base64 } },
            { text: "Analizza questo preventivo di riparazione auto." },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });
    // Retry con backoff su sovraccarico temporaneo (429/503)
    let res: Response | undefined;
    for (let attempt = 0; attempt < 4; attempt++) {
      res = await fetch(
        `${GEMINI_BASE}/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: payload,
        },
      );
      if (res.status !== 429 && res.status !== 503) break;
      await new Promise((r) => setTimeout(r, 1500 * 2 ** attempt));
    }
    if (!res || !res.ok) {
      console.error("Gemini error", res?.status, await res?.text());
      return NextResponse.json(
        {
          error:
            "Il servizio di analisi non è al momento disponibile. Riprova.",
        },
        { status: 502 },
      );
    }
    const data = await res.json();
    const text: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Risposta vuota");
    raw = JSON.parse(text);
  } catch (e) {
    console.error("analyze-quote failure", e);
    return NextResponse.json(
      {
        error:
          "Impossibile leggere il documento. Prova con una foto più nitida.",
      },
      { status: 502 },
    );
  }

  const veicolo =
    typeof raw.veicolo === "string" && raw.veicolo.trim()
      ? raw.veicolo.trim()
      : null;

  const voci = (Array.isArray(raw.voci) ? raw.voci : [])
    .filter((v) => typeof v?.descrizione === "string")
    .map((v): Omit<VoceAnalizzata, "locked"> => {
      const tipo = TIPI.includes(v.tipo as TipoVoce)
        ? (v.tipo as TipoVoce)
        : "ricambio";
      const oem =
        typeof v.codice_oem === "string" && v.codice_oem.trim()
          ? v.codice_oem.trim()
          : null;
      const descrizione = String(v.descrizione).trim();
      return {
        descrizione,
        tipo,
        codice_oem: oem,
        quantita: num(v.quantita) ?? 1,
        prezzo: num(v.prezzo),
        prezzo_medio_stimato: num(v.prezzo_medio_stimato),
        semaforo: SEMAFORI.includes(v.semaforo as Semaforo)
          ? (v.semaforo as Semaforo)
          : "giallo",
        nota: typeof v.nota === "string" ? v.nota : "",
        link:
          tipo === "ricambio"
            ? buildAffiliateLinks(descrizione, oem, veicolo)
            : undefined,
      };
    });

  // Totali calcolati lato server (non delegati al modello)
  const totale = voci.reduce((s, v) => s + (v.prezzo ?? 0), 0);
  const risparmio = voci.reduce(
    (s, v) =>
      v.prezzo != null && v.prezzo_medio_stimato != null
        ? s + Math.max(0, v.prezzo - v.prezzo_medio_stimato)
        : s,
    0,
  );

  const full: FullReport = {
    veicolo,
    totale_preventivo: Math.round(totale * 100) / 100,
    risparmio_potenziale: Math.round(risparmio * 100) / 100,
    voci,
    disclaimer: DISCLAIMER,
  };

  // Il report completo resta sul server; al client arriva solo la vista oscurata
  // finché il pagamento non sblocca il report (webhook Stripe).
  const reportId = crypto.randomUUID();
  try {
    await saveReport(reportId, full);
  } catch (e) {
    console.error("saveReport failure", e);
    return NextResponse.json({ error: "Impossibile salvare il report. Riprova." }, { status: 500 });
  }
  return NextResponse.json(toView(reportId, full, false));
}
