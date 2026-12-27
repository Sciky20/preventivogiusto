"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReportView, Semaforo, VoceAnalizzata } from "@/lib/types";

const MAX_SIDE = 1400;
const MAX_SIDE_FALLBACK = 1200;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MiB (< 4.5 MB limite richiesta Vercel)
const CLIENT_TIMEOUT_MS = 55_000;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const TURNSTILE_SCRIPT_ID = "cf-turnstile-script";
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

interface TurnstileRenderOptions {
  sitekey: string;
  callback: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

async function encodeJpeg(bitmap: ImageBitmap, maxSide: number, quality: number): Promise<File> {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas non disponibile nel browser.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
  if (!blob) throw new Error("Compressione immagine fallita.");
  return new File([blob], "preventivo.jpg", { type: "image/jpeg" });
}

/** Ridimensiona e ricodifica in JPEG via Canvas: elimina EXIF/GPS e rispetta il limite di 4 MB. */
async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    let out = await encodeJpeg(bitmap, MAX_SIDE, 0.85);
    if (out.size > MAX_UPLOAD_BYTES) {
      out = await encodeJpeg(bitmap, MAX_SIDE_FALLBACK, 0.65);
    }
    if (out.size > MAX_UPLOAD_BYTES) {
      throw new Error(
        "L'immagine supera i 4 MB anche dopo la compressione. Riduci la risoluzione e riprova.",
      );
    }
    return out;
  } finally {
    bitmap.close();
  }
}

function fallbackHttpError(status: number): string {
  if (status === 413) return "File troppo grande (limite 4 MB). Comprimi il PDF o carica le foto.";
  if (status === 504 || status === 408) {
    return "L'analisi ha superato il tempo massimo. Riprova con un file più leggero.";
  }
  if (status === 429) return "Troppe richieste ravvicinate. Riprova tra qualche minuto.";
  return `Risposta non valida dal server (HTTP ${status}). Riprova tra poco.`;
}

async function parseApiJson(
  res: Response,
): Promise<{ ok: boolean; status: number; data: unknown; error: string }> {
  const ct = res.headers.get("content-type")?.toLowerCase() ?? "";
  if (!ct.includes("application/json")) {
    return { ok: false, status: res.status, data: null, error: fallbackHttpError(res.status) };
  }
  try {
    const data: unknown = await res.json();
    const errMsg =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof (data as { error?: unknown }).error === "string"
        ? (data as { error: string }).error
        : fallbackHttpError(res.status);
    return { ok: res.ok, status: res.status, data, error: errMsg };
  } catch {
    return { ok: false, status: res.status, data: null, error: fallbackHttpError(res.status) };
  }
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError");
}

const eur = (n: number) =>
  n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });

const SEMAFORO_STYLE: Record<
  Semaforo,
  { dot: string; label: string; badge: string; border: string }
> = {
  verde: {
    dot: "bg-emerald-500",
    label: "In linea con la media",
    badge: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20",
    border: "border-l-emerald-500",
  },
  giallo: {
    dot: "bg-amber-400",
    label: "Leggermente superiore",
    badge: "bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-600/20",
    border: "border-l-amber-400",
  },
  rosso: {
    dot: "bg-rose-500",
    label: "Superiore alla media rilevata online",
    badge: "bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-600/20",
    border: "border-l-rose-500",
  },
};

function Row({ voce }: { voce: VoceAnalizzata }) {
  const s = SEMAFORO_STYLE[voce.semaforo];
  if (voce.locked) {
    return (
      <li className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white/80 p-5 shadow-xs">
        <div aria-hidden className="select-none blur-[5px] opacity-60">
          <div className="flex items-center gap-2.5">
            <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
            <span className="font-semibold text-[#141413]">Descrizione della voce del preventivo</span>
          </div>
          <p className="mt-2.5 text-sm text-stone-500">
            Prezzo medio online stimato: 120,00 € · Preventivo: 165,00 €
          </p>
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gradient-to-t from-white/70 via-transparent to-transparent">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white/95 px-3 py-1 text-xs font-medium text-stone-700 shadow-xs">
            <svg className="h-3.5 w-3.5 text-amber-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                clipRule="evenodd"
              />
            </svg>
            Voce inclusa nello sblocco gratuito
          </span>
        </div>
      </li>
    );
  }
  return (
    <li
      className={`rounded-2xl border border-stone-200/90 border-l-4 ${s.border} bg-white p-5 shadow-xs transition-shadow hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${s.dot}`} />
          <div className="min-w-0">
            <p className="break-words font-semibold leading-snug text-[#141413]">
              {voce.descrizione}
            </p>
            <p className="mt-0.5 text-xs uppercase tracking-wide text-stone-500">
              {voce.tipo.replace("_", " ")}
              {voce.codice_oem ? ` · OEM ${voce.codice_oem}` : ""}
            </p>
          </div>
        </div>
        {voce.prezzo != null && (
          <p className="shrink-0 rounded-lg bg-stone-100 px-2.5 py-1 font-mono text-sm font-bold text-[#141413]">
            {eur(voce.prezzo)}
          </p>
        )}
      </div>
      <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded-full px-2.5 py-1 font-semibold ${s.badge}`}>{s.label}</span>
        {voce.prezzo_medio_stimato != null && (
          <span className="text-stone-600">
            Media online: <strong className="font-semibold text-stone-800">{eur(voce.prezzo_medio_stimato)}</strong>
          </span>
        )}
      </div>
      {voce.nota && (
        <p className="mt-3 rounded-xl bg-stone-50 p-3 text-sm leading-relaxed text-stone-700">
          {voce.nota}
        </p>
      )}
    </li>
  );
}



const DEMO_REPORT: ReportView = {
  reportId: "demo-quotlyx",
  unlocked: true,
  veicolo: "Volkswagen Golf 7 1.6 TDI (esempio)",
  totale_preventivo: 685,
  risparmio_potenziale: 195,
  totale_voci: 4,
  reconciliation_alerts: [],
  disclaimer:
    "Preventivo di esempio dimostrativo per mostrare il funzionamento di Quotlyx.",
  voci: [
    {
      descrizione: "Olio motore 5W-30 LongLife (5L) + filtro olio",
      tipo: "ricambio",
      codice_oem: "03N115562B",
      quantita: 1,
      prezzo: 115,
      prezzo_medio_stimato: 105,
      semaforo: "verde",
      nota: "Prezzo in linea con la media delle officine indipendenti in Italia.",
      locked: false,
    },
    {
      descrizione: "Kit dischi e pastiglie freno anteriori",
      tipo: "ricambio",
      codice_oem: null,
      quantita: 1,
      prezzo: 310,
      prezzo_medio_stimato: 210,
      semaforo: "rosso",
      nota: "Circa 100 € sopra la fascia media online per ricambi equivalenti (Brembo/Bosch). Chiedi la marca esatta.",
      locked: false,
    },
    {
      descrizione: "Manodopera tagliando e sostituzione freni (3,5 ore)",
      tipo: "manodopera",
      codice_oem: null,
      quantita: 3.5,
      prezzo: 225,
      prezzo_medio_stimato: 155,
      semaforo: "rosso",
      nota: "Tariffa di ~64 €/ora: sopra la media indipendente (40–50 €/ora) per questo intervento.",
      locked: false,
    },
    {
      descrizione: "Materiale di consumo e smaltimento rifiuti",
      tipo: "materiale_consumo",
      codice_oem: null,
      quantita: 1,
      prezzo: 35,
      prezzo_medio_stimato: 20,
      semaforo: "giallo",
      nota: "Leggermente alto: in genere questa voce si attesta tra 15 e 25 €.",
      locked: false,
    },
  ],
};

function buildWhatsAppMessage(report: ReportView): string {
  const rec = report as unknown as Record<string, unknown>;
  const veicolo = typeof rec.veicolo === "string" && rec.veicolo.trim() ? ` per la mia ${rec.veicolo.trim()}` : "";
  const voci = Array.isArray(report.voci) ? report.voci : [];
  const daChiarire = voci
    .filter((v) => {
      const r = v as unknown as Record<string, unknown>;
      const s = String(r.semaforo ?? r.stato ?? r.status ?? "").toLowerCase();
      return !r.locked && (s.includes("ross") || s.includes("giall") || s.includes("alt") || s.includes("warn") || s.includes("red"));
    })
    .slice(0, 3)
    .map((v) => {
      const r = v as unknown as Record<string, unknown>;
      return String(r.descrizione ?? r.voce ?? r.nome ?? r.label ?? "").trim();
    })
    .filter(Boolean);

  const elenco = daChiarire.length
    ? `\nIn particolare vorrei capire meglio queste voci: ${daChiarire.join(", ")}.`
    : "";

  return `Buongiorno, grazie per il preventivo${veicolo}. Prima di confermare l'intervento avrei solo un paio di chiarimenti:${elenco}\nPotrebbe indicarmi la marca dei ricambi previsti (originali o equivalenti) e il dettaglio delle ore di manodopera? Grazie mille!`;
}

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const dragDepthRef = useRef(0);

  const [status, setStatus] = useState<"idle" | "preparing" | "uploading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReportView | null>(null);
  const [paying, setPaying] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);

  useEffect(() => {
    if (status !== "uploading") {
      setAnalysisStep(0);
      return;
    }
    const t1 = window.setTimeout(() => setAnalysisStep(1), 2800);
    const t2 = window.setTimeout(() => setAnalysisStep(2), 6800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [status]);
  const [email, setEmail] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState<string | null>(null);

  const isBusy = status === "preparing" || status === "uploading";
  const showUpload = status !== "done";
  const needsTurnstile = Boolean(TURNSTILE_SITE_KEY) && !turnstileToken;

  const resetTurnstile = useCallback(() => {
    if (!TURNSTILE_SITE_KEY) return;
    setTurnstileToken("");
    const widgetId = turnstileWidgetIdRef.current;
    if (widgetId && window.turnstile) {
      try {
        window.turnstile.reset(widgetId);
      } catch {
        // Ignora errori di reset su widget già smontati.
      }
    }
  }, []);

  // Carica Turnstile solo se NEXT_PUBLIC_TURNSTILE_SITE_KEY è configurata.
  // Dipende da showUpload così non si smonta/rimonta durante preparing/uploading.
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !showUpload) return;
    let active = true;
    let localWidgetId: string | null = null;

    const mountWidget = () => {
      if (!active || !turnstileContainerRef.current || !window.turnstile) return;
      if (localWidgetId) return;
      turnstileContainerRef.current.innerHTML = "";
      localWidgetId = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => {
          if (!active) return;
          setTurnstileToken(token);
          setTurnstileError(null);
        },
        "expired-callback": () => {
          if (!active) return;
          setTurnstileToken("");
        },
        "error-callback": () => {
          if (!active) return;
          setTurnstileToken("");
          setTurnstileError("Verifica anti-bot non riuscita. Riprova o controlla i blocchi del browser.");
        },
      });
      turnstileWidgetIdRef.current = localWidgetId;
    };

    let script = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
    const onLoad = () => mountWidget();
    const onError = () => {
      if (!active) return;
      setTurnstileError("Impossibile caricare la verifica anti-bot. Riprova tra poco.");
    };

    if (window.turnstile) {
      mountWidget();
    } else if (script) {
      script.addEventListener("load", onLoad);
      script.addEventListener("error", onError);
    } else {
      script = document.createElement("script");
      script.id = TURNSTILE_SCRIPT_ID;
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", onLoad);
      script.addEventListener("error", onError);
      document.head.appendChild(script);
    }

    return () => {
      active = false;
      if (script) {
        script.removeEventListener("load", onLoad);
        script.removeEventListener("error", onError);
      }
      if (localWidgetId && window.turnstile) {
        try {
          window.turnstile.remove(localWidgetId);
        } catch {
          // Widget già rimosso.
        }
      }
      if (turnstileWidgetIdRef.current === localWidgetId) {
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [showUpload]);

  // Ritorno da checkout (o ricarica pagina): recupera il report dal server.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("report");
    if (!id) return;
    const sid = q.get("session_id");
    fetch(`/api/report/${encodeURIComponent(id)}${sid ? `?session_id=${encodeURIComponent(sid)}` : ""}`)
      .then(async (r) => {
        const parsed = await parseApiJson(r);
        if (!parsed.ok || !parsed.data) throw new Error(parsed.error || "Report non trovato.");
        setResult(parsed.data as ReportView);
        setStatus("done");
        if (sid) window.history.replaceState(null, "", `/?report=${encodeURIComponent(id)}`);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Errore imprevisto.");
        setStatus("idle");
        window.history.replaceState(null, "", "/");
      });
  }, []);

  // Beta gratuita: sblocco in cambio dell'email (nessun pagamento, nessuna archiviazione UTM client).
  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (!result) return;
    setPaying(true);
    setError(null);
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: result.reportId,
          email,
        }),
      });
      const parsed = await parseApiJson(res);
      if (!parsed.ok || !parsed.data) {
        throw new Error(parsed.error || "Impossibile sbloccare il report.");
      }
      setResult(parsed.data as ReportView);
      setShowEmail(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore imprevisto.");
    } finally {
      setPaying(false);
    }
  }

  async function handleFile(file: File) {
    if (isBusy) return;
    setError(null);

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setError("Completa la verifica anti-bot qui sotto prima di caricare il preventivo.");
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

    try {
      let toSend = file;
      if (file.type === "application/pdf") {
        if (file.size <= 0) throw new Error("Il PDF selezionato è vuoto.");
        if (file.size > MAX_UPLOAD_BYTES) {
          throw new Error("Il PDF supera i 4 MB. Comprimi il file o carica le foto delle singole pagine.");
        }
      } else if (ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setStatus("preparing");
        toSend = await compressImage(file);
      } else {
        throw new Error("Formato non supportato. Usa JPG, PNG, WebP o PDF.");
      }

      if (toSend.size > MAX_UPLOAD_BYTES) {
        throw new Error("Il file supera i 4 MB.");
      }

      setStatus("uploading");
      const fd = new FormData();
      fd.append("file", toSend);
      if (TURNSTILE_SITE_KEY && turnstileToken) {
        fd.append("cf-turnstile-response", turnstileToken);
      }

      const res = await fetch("/api/analyze-quote", {
        method: "POST",
        body: fd,
        signal: controller.signal,
      });
      const parsed = await parseApiJson(res);
      if (!parsed.ok || !parsed.data) {
        throw new Error(parsed.error || "Errore durante l'analisi.");
      }
      const report = parsed.data as ReportView;
      setResult(report);
      window.history.replaceState(null, "", `/?report=${encodeURIComponent(report.reportId)}`);
      setStatus("done");
    } catch (e) {
      if (isAbortError(e)) {
        setError("L'analisi ha superato il tempo massimo. Riprova con un file più leggero o una foto nitida.");
      } else {
        setError(e instanceof Error ? e.message : "Errore imprevisto.");
      }
      setStatus("idle");
    } finally {
      window.clearTimeout(timeoutId);
      resetTurnstile();
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleDragEnter(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (isBusy) return;
    dragDepthRef.current += 1;
    setIsDragging(true);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!isBusy) e.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (isBusy) return;
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) void handleFile(dropped);
  }

  function reset() {
    setResult(null);
    setStatus("idle");
    setError(null);
    setShowEmail(false);
    setEmail("");
    setTurnstileError(null);
    resetTurnstile();
    window.history.replaceState(null, "", "/");
  }

  const locked = result?.voci.filter((v) => v.locked).length ?? 0;
  const alerts = result?.reconciliation_alerts ?? [];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#FAF9F6] text-[#141413] selection:bg-amber-200 selection:text-[#141413]">
      {/* Sfumatura ambientale leggerissima in puro CSS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(217,119,6,0.10),transparent_70%)]"
      />

      {/* Top Bar minimale */}
      <nav className="relative z-10 border-b border-stone-200/70 bg-[#FAF9F6]/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#141413] text-amber-400 shadow-xs">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </span>
            <span className="text-sm font-bold tracking-tight text-[#141413] sm:text-base">
              Quotlyx <span className="font-normal text-stone-500">Auto</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Beta gratuita · 0 €
          </span>
        </div>
      </nav>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 md:py-12">
        <header className="max-w-3xl space-y-4">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-600 shadow-2xs">
            <span className="font-semibold text-amber-700">Controllo indipendente</span>
            <span aria-hidden="true" className="text-stone-300">•</span>
            <span>Analisi in 15 secondi · nessuna carta richiesta</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#141413] sm:text-5xl sm:leading-[1.1]">
            Ti sembra caro quel preventivo?{" "}
            <span className="bg-gradient-to-r from-amber-700 to-orange-600 bg-clip-text text-transparent">
              Controlliamolo insieme.
            </span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Carica la foto o il PDF del meccanico: confrontiamo ricambi e manodopera con le medie online in Italia,
            voce per voce, così sai subito se il prezzo è giusto o cosa chiedere prima di dire sì.
          </p>
        </header>

        {showUpload && (
          <>
            <div className="grid gap-6 lg:grid-cols-[1.18fr_0.82fr] lg:items-start">
              {/* Colonna sinistra: Upload + Privacy */}
              <section className="flex flex-col gap-4" aria-busy={isBusy}>
                <div
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`group relative rounded-3xl border-2 border-dashed p-6 text-center transition-all duration-200 sm:p-9 ${
                    isDragging
                      ? "scale-[1.01] border-amber-600 bg-amber-50/70 shadow-lg"
                      : "border-stone-300 bg-white shadow-sm hover:border-stone-400 hover:shadow-md"
                  }`}
                >
                  <input
                    ref={inputRef}
                    id="quote-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="sr-only"
                    onChange={(e) => {
                      const selected = e.target.files?.[0];
                      if (selected) void handleFile(selected);
                    }}
                  />

                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-[#141413] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:bg-amber-100 group-hover:text-amber-800">
                    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                    </svg>
                  </div>

                  <p className="text-base font-semibold text-[#141413]">
                    {isDragging
                      ? "Rilascia qui il file per avviare il controllo"
                      : "Trascina qui foto o PDF del preventivo"}
                  </p>
                  <p id="upload-hint" className="mt-1.5 text-xs text-stone-500">
                    JPG, PNG, WebP o PDF · fino a 4 MB · EXIF/GPS rimossi sul tuo dispositivo
                  </p>

                  <button
                    type="button"
                    disabled={isBusy || needsTurnstile}
                    aria-describedby="upload-hint"
                    onClick={() => inputRef.current?.click()}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#141413] px-6 py-4 text-base font-semibold text-white shadow-sm transition-all hover:bg-stone-800 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-72"
                  >
                    {isBusy ? (
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      />
                    ) : (
                      <svg className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                      </svg>
                    )}
                    {status === "preparing"
                      ? "Ottimizzazione immagine…"
                      : status === "uploading"
                        ? "Analisi in corso…"
                        : "Carica foto o PDF del preventivo"}
                  </button>
          {status === "idle" && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setShowEmail(false);
                  setResult(DEMO_REPORT);
                  setStatus("done");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-4 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-100 hover:text-[#141413]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Non hai un preventivo ora? Prova un esempio reale →
              </button>
            </div>
          )}
          {status === "uploading" && (
            <div className="mx-auto mt-5 max-w-md rounded-2xl border border-stone-200 bg-stone-50/90 p-4 text-left">
              {[
                "Lettura voci, codici ricambio e manodopera",
                "Confronto con le fasce di prezzo medie in Italia",
                "Calcolo margine di risparmio e messaggio WhatsApp",
              ].map((label, idx) => {
                const done = analysisStep > idx;
                const active = analysisStep === idx;
                return (
                  <div key={label} className="flex items-center gap-2.5 py-1.5 text-xs">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-bold ${
                        done
                          ? "bg-emerald-600 text-white"
                          : active
                            ? "animate-pulse bg-amber-500 text-white"
                            : "bg-stone-200 text-stone-500"
                      }`}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <span className={done || active ? "font-semibold text-[#141413]" : "text-stone-400"}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <p aria-live="polite" className="mt-4 min-h-4 text-xs font-medium text-stone-600">
                    {status === "preparing" && "Ridimensionamento e rimozione metadati EXIF sul tuo dispositivo…"}
                    {status === "uploading" &&
                      "Lettura voci e confronto prezzi (di solito 10–30 secondi). Non chiudere la pagina."}
                    {status === "idle" &&
                      needsTurnstile &&
                      "Completa la verifica anti-bot qui sotto per abilitare il caricamento."}
                  </p>
                </div>

                {/* Avviso Privacy caldo e compatto */}
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <p>
                    <strong>Privacy prima di tutto:</strong> oscura il tuo <strong>nome</strong> e la{" "}
                    <strong>targa</strong>. Le foto vengono ridimensionate e ripulite da EXIF/GPS sul tuo dispositivo;
                    per i PDF assicurati che non contengano dati personali.
                  </p>
                </div>

                {TURNSTILE_SITE_KEY && (
                  <div className="space-y-2">
                    <div ref={turnstileContainerRef} className="min-h-[65px]" />
                    {turnstileError && (
                      <p role="alert" className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                        {turnstileError}
                      </p>
                    )}
                  </div>
                )}

                {error && (
                  <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
                    {error}
                  </p>
                )}
              </section>

              {/* Colonna destra: Anteprima "Scheda Officina" stile SaaS */}
              <aside className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-md">
                <div className="bg-[#141413] px-5 py-4 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                      Esempio di report
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-stone-200">
                      Fac-simile
                    </span>
                  </div>
                  <p className="mt-1.5 text-base font-bold">Tagliando + Freni Anteriori</p>
                  <p className="text-xs text-stone-400">Confronto automatico su 3 voci principali</p>
                </div>

                <div className="divide-y divide-stone-100 px-5 py-2 text-xs">
                  <div className="flex items-center justify-between gap-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
                      <div>
                        <p className="font-semibold text-[#141413]">Olio 5W-30 + filtro olio</p>
                        <p className="text-[11px] text-stone-500">In linea con la media Italia</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      In media
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400" />
                      <div>
                        <p className="font-semibold text-[#141413]">Dischi e pastiglie ant.</p>
                        <p className="text-[11px] text-stone-500">Marca ricambio non specificata</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                      Da chiarire
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500" />
                      <div>
                        <p className="font-semibold text-[#141413]">Manodopera stimata</p>
                        <p className="text-[11px] text-stone-500">Tariffa oraria sopra fascia media</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                      Sopra media
                    </span>
                  </div>
                </div>

                <div className="border-t border-stone-100 bg-emerald-50/70 px-5 py-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-emerald-900">Risparmio potenziale rilevato</span>
                    <span className="font-mono text-sm font-bold text-emerald-700">fino a 140 €</span>
                  </div>
                  <p className="mt-1 text-[11px] text-stone-600">
                    Nel tuo report vedi ogni voce sbloccata con prezzo di confronto e nota tecnica.
                  </p>
                </div>
              </aside>
            </div>

            {/* Bento Strip "Come funziona" in 3 passi */}
            <section aria-label="Come funziona" className="grid gap-4 pt-2 sm:grid-cols-3">
              <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-2xs">
                <span className="font-mono text-xs font-bold text-amber-700">01</span>
                <h2 className="mt-2 text-sm font-bold text-[#141413]">Scatta o carica il PDF</h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Va bene anche una foto fatta al volo in officina: la comprimiamo e ripuliamo sul tuo telefono.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-2xs">
                <span className="font-mono text-xs font-bold text-amber-700">02</span>
                <h2 className="mt-2 text-sm font-bold text-[#141413]">Semaforo voce per voce</h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Confrontiamo ricambi, codici OEM e manodopera con le fasce di prezzo reali in Italia.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-2xs">
                <span className="font-mono text-xs font-bold text-amber-700">03</span>
                <h2 className="mt-2 text-sm font-bold text-[#141413]">Parli chiaro col meccanico</h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Sai subito quali voci sono oneste e dove chiedere la marca del ricambio o un chiarimento.
                </p>
              </div>
            </section>
          </>
        )}

        {status === "done" && result && (
          <section className="flex flex-col gap-6">
            {/* KPI Bento Dashboard */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs">
                <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Totale preventivo</p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-[#141413]">
                  {eur(result.totale_preventivo)}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-xs">
                <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
                  Risparmio potenziale stimato
                </p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-emerald-700">
                  {eur(result.risparmio_potenziale)}
                </p>
              </div>
              {result.veicolo && (
                <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs sm:col-span-2 lg:col-span-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Veicolo rilevato</p>
                  <p className="mt-2 break-words text-base font-bold text-[#141413]">{result.veicolo}</p>
                </div>
              )}
            </div>

            {alerts.length > 0 && (
              <div
                role="status"
                aria-label="Controlli aritmetici sul preventivo"
                className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 shadow-2xs"
              >
                <p className="font-bold">Controlli sui totali da verificare</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {alerts.map((msg, i) => (
                    <li key={i}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 border-b border-stone-200 pb-3">
              <h2 className="text-xl font-bold tracking-tight text-[#141413]">Verifica voce per voce</h2>
              <span className="rounded-full bg-stone-200/70 px-3 py-1 text-xs font-semibold text-stone-700">
                {result.totale_voci} voci
              </span>
            </div>

            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {result.voci.map((v, i) => (
                <Row key={i} voce={v} />
              ))}
            </ul>

            {result.unlocked && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-semibold text-emerald-800">
                {result.reportId === "demo-quotlyx"
                  ? "Stai vedendo un preventivo di esempio · Carica il tuo per un'analisi reale."
                  : "Report completo sbloccato: tutte le voci sono visibili."}
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="print:hidden inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-900 shadow-2xs transition-colors hover:bg-emerald-100"
              >
                Stampa / Salva PDF
              </button>
            </div>
          )}
          {result.unlocked && (() => {
            const waText = buildWhatsAppMessage(result);
            const waHref = `https://wa.me/?text=${encodeURIComponent(waText)}`;
            return (
              <div className="overflow-hidden rounded-3xl border border-stone-800 bg-[#141413] text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      Kit Negoziazione · Pronto da inviare
                    </span>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-stone-300">
                    Tono collaborativo
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold tracking-tight text-white">
                    Chiedi chiarimenti al meccanico senza imbarazzo
                  </h3>
                  <p className="mt-1 text-sm text-stone-400">
                    Copia questo messaggio su WhatsApp: chiedere marca dei ricambi e ore di manodopera porta spesso a uno sconto del 15–25%.
                  </p>
                  <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 font-sans text-sm leading-relaxed whitespace-pre-line text-stone-100">
                    {waText}
                  </div>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(waText);
                        setCopiedWa(true);
                        window.setTimeout(() => setCopiedWa(false), 2500);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-[#141413] transition-all hover:bg-stone-200 active:scale-[0.99]"
                    >
                      {copiedWa ? "✓ Messaggio copiato!" : "Copia messaggio"}
                    </button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#141413] transition-all hover:bg-emerald-400 active:scale-[0.99]"
                    >
                      Apri su WhatsApp →
                    </a>
                  </div>
                </div>
              </div>
            );
          })()}
            {error && (
              <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
                {error}
              </p>
            )}
            {locked > 0 && (
              <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-md sm:p-7">
                <p className="mb-4 text-sm font-medium text-stone-700">
                  Ci sono altre <strong className="text-[#141413]">{locked} voci analizzate</strong> con prezzi di
                  confronto e semafori pronti da vedere.
                </p>
                {!showEmail ? (
                  <button
                    type="button"
                    onClick={() => setShowEmail(true)}
                    className="w-full rounded-2xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:w-auto sm:min-w-80"
                  >
                    Sblocca tutte le voci (gratis in beta)
                  </button>
                ) : (
                  <form onSubmit={handleUnlock} className="flex max-w-md flex-col gap-3">
                    <div className="rounded-xl bg-emerald-50 p-3.5 text-sm text-emerald-950">
                      <strong>Fase beta gratuita:</strong> inserisci la tua email per sbloccare tutte le voci del
                      report. Nessuna carta richiesta.
                    </div>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="la.tua@email.it"
                      value={email}
                      onChange={(ev) => setEmail(ev.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-base focus:border-[#141413] focus:outline-none focus:ring-1 focus:ring-[#141413]"
                    />
                    <button
                      type="submit"
                      disabled={paying}
                      className="w-full rounded-2xl bg-emerald-600 px-5 py-4 text-base font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {paying ? "Sblocco in corso…" : "Sblocca gratis il report"}
                    </button>
                    <p className="text-xs text-stone-500">
                      L&apos;email è conservata al massimo 30 giorni insieme al report e usata solo per questo test
                      Beta. Vedi la <Link href="/privacy" className="underline">Privacy</Link>.
                    </p>
                  </form>
                )}
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#141413] transition-colors hover:bg-stone-100"
              >
                ← Analizza un altro preventivo
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-auto w-full border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-5xl space-y-4 px-4 py-8 text-xs leading-relaxed text-stone-500 sm:px-6">
          <div className="space-y-1.5">
            <p className="font-semibold text-stone-800">Guide Prezzi Riparazioni e Manutenzione:</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              <Link href="/preventivo/rifacimento-frizione" className="text-amber-800 hover:underline">
                Costo Frizione
              </Link>
              <Link href="/preventivo/cinghia-distribuzione" className="text-amber-800 hover:underline">
                Cinghia Distribuzione
              </Link>
              <Link href="/preventivo/dischi-pastiglie-freni" className="text-amber-800 hover:underline">
                Freni
              </Link>
              <Link href="/preventivo/sostituzione-turbina" className="text-amber-800 hover:underline">
                Turbina
              </Link>
              <Link href="/preventivo/tagliando-completo" className="text-amber-800 hover:underline">
                Tagliando Auto
              </Link>
              <Link href="/preventivo/batteria-robot-aspirapolvere" className="text-amber-800 hover:underline">
                Batteria Robot Aspirapolvere
              </Link>
            </div>
          </div>
          <p>
            {result?.disclaimer ??
              "Analisi generata da intelligenza artificiale a scopo puramente indicativo. I prezzi di confronto sono stime basate su medie rilevate online in Italia e non sostituiscono la valutazione di un professionista."}
          </p>
          <span className="block">
            <Link href="/privacy" className="underline hover:text-stone-800">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/termini" className="underline hover:text-stone-800">
              Termini
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
