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

const SEMAFORO_STYLE: Record<Semaforo, { dot: string; label: string; badge: string }> = {
  verde: { dot: "bg-green-500", label: "In linea con la media", badge: "bg-green-50 text-green-800" },
  giallo: { dot: "bg-yellow-400", label: "Leggermente superiore", badge: "bg-yellow-50 text-yellow-800" },
  rosso: { dot: "bg-red-500", label: "Superiore alla media rilevata online", badge: "bg-red-50 text-red-800" },
};

function Row({ voce }: { voce: VoceAnalizzata }) {
  const s = SEMAFORO_STYLE[voce.semaforo];
  if (voce.locked) {
    return (
      <li className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4">
        <div aria-hidden className="select-none blur-sm">
          <div className="flex items-center gap-2">
            <span className={`h-3 w-3 rounded-full ${s.dot}`} />
            <span className="font-medium">Descrizione della voce del preventivo</span>
          </div>
          <p className="mt-2 text-sm text-zinc-500">
            Prezzo medio online stimato: 000,00 € · Preventivo: 000,00 €
          </p>
        </div>
      </li>
    );
  }
  return (
    <li className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${s.dot}`} />
          <div className="min-w-0">
            <p className="break-words font-medium leading-snug">{voce.descrizione}</p>
            <p className="text-xs text-zinc-500">
              {voce.tipo.replace("_", " ")}
              {voce.codice_oem ? ` · OEM ${voce.codice_oem}` : ""}
            </p>
          </div>
        </div>
        {voce.prezzo != null && <p className="shrink-0 font-semibold">{eur(voce.prezzo)}</p>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.badge}`}>{s.label}</span>
        {voce.prezzo_medio_stimato != null && (
          <span className="text-zinc-600">Media online: {eur(voce.prezzo_medio_stimato)}</span>
        )}
      </div>
      {voce.nota && <p className="mt-2 break-words text-sm text-zinc-600">{voce.nota}</p>}
    </li>
  );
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
    <div className="flex min-h-dvh flex-col bg-zinc-50 text-zinc-900">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 md:py-10">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700">
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">Anteprima gratuita</span>
            <span>Accesso completo gratuito in fase beta · nessuna carta richiesta</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">PreventivoGiusto Auto</h1>
          <p className="max-w-2xl text-sm text-zinc-600 sm:text-base">
            Carica foto o PDF del preventivo: confrontiamo ricambi e manodopera con le fasce di riferimento online in
            Italia, voce per voce.
          </p>
        </header>

        {showUpload && (
          <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-start">
            <section className="flex flex-col gap-4" aria-busy={isBusy}>
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                <strong>Privacy:</strong> prima di caricare, oscura il tuo <strong>nome</strong> e la{" "}
                <strong>targa</strong>. Le foto vengono ridimensionate e ripulite da metadati EXIF/GPS direttamente sul
                tuo dispositivo. I PDF vengono inviati così come sono: assicurati che non contengano dati personali.
              </div>

              <div
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:p-7 ${
                  isDragging
                    ? "border-zinc-900 bg-zinc-100"
                    : "border-zinc-300 bg-white hover:border-zinc-400"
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
                <p className="text-sm font-medium text-zinc-800">
                  {isDragging
                    ? "Rilascia qui il file per avviare il controllo"
                    : "Trascina qui foto o PDF del preventivo, oppure seleziona un file"}
                </p>
                <p id="upload-hint" className="mt-1 text-xs text-zinc-500">
                  Formati supportati: JPG, PNG, WebP o PDF · max 4 MB
                </p>

                <button
                  type="button"
                  disabled={isBusy || needsTurnstile}
                  aria-describedby="upload-hint"
                  onClick={() => inputRef.current?.click()}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-4 text-base font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-72"
                >
                  {isBusy && (
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    />
                  )}
                  {status === "preparing"
                    ? "Ottimizzazione immagine…"
                    : status === "uploading"
                      ? "Analisi in corso…"
                      : "Carica foto o PDF del preventivo"}
                </button>

                <p aria-live="polite" className="mt-3 min-h-4 text-xs text-zinc-600">
                  {status === "preparing" && "Ridimensionamento e rimozione metadati EXIF sul tuo dispositivo…"}
                  {status === "uploading" &&
                    "Lettura voci e confronto prezzi (di solito 10–30 secondi). Non chiudere la pagina."}
                  {status === "idle" &&
                    needsTurnstile &&
                    "Completa la verifica anti-bot qui sotto per abilitare il caricamento."}
                </p>
              </div>

              {TURNSTILE_SITE_KEY && (
                <div className="space-y-2">
                  <div ref={turnstileContainerRef} className="min-h-[65px]" />
                  {turnstileError && (
                    <p role="alert" className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
                      {turnstileError}
                    </p>
                  )}
                </div>
              )}

              {error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  {error}
                </p>
              )}
            </section>

            <aside className="rounded-xl border border-slate-200 bg-white p-4 text-left text-sm shadow-sm">
              <p className="font-semibold text-slate-900">Esempio di report (fac-simile)</p>
              <p className="mt-0.5 text-xs text-slate-500">Tagliando e freni anteriori</p>
              <div className="mt-3 space-y-2 text-xs text-slate-700">
                <div className="flex items-start justify-between gap-2 border-t border-slate-100 pt-2">
                  <span>Olio 5W-30 e filtro olio</span>
                  <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">
                    In media
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 border-t border-slate-100 pt-2">
                  <span>Dischi e pastiglie ant. (marca non indicata)</span>
                  <span className="shrink-0 rounded bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800">
                    Da chiarire
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 border-t border-slate-100 pt-2">
                  <span>Manodopera stimata</span>
                  <span className="shrink-0 rounded bg-rose-50 px-1.5 py-0.5 font-medium text-rose-700">
                    Sopra media
                  </span>
                </div>
                <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  Nel report completo vedi ogni voce sbloccata con prezzo di confronto e nota tecnica.
                </p>
              </div>
            </aside>
          </div>
        )}

        {status === "done" && result && (
          <section className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                <p className="text-xs text-zinc-500">Totale preventivo</p>
                <p className="mt-1 text-2xl font-bold">{eur(result.totale_preventivo)}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                <p className="text-xs text-zinc-500">Risparmio potenziale stimato</p>
                <p className="mt-1 text-2xl font-bold text-green-700">{eur(result.risparmio_potenziale)}</p>
              </div>
              {result.veicolo && (
                <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:col-span-2 lg:col-span-1">
                  <p className="text-xs text-zinc-500">Veicolo rilevato</p>
                  <p className="mt-1 break-words text-sm font-semibold text-zinc-800">{result.veicolo}</p>
                </div>
              )}
            </div>

            {alerts.length > 0 && (
              <div
                role="status"
                aria-label="Controlli aritmetici sul preventivo"
                className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
              >
                <p className="font-semibold">Controlli sui totali da verificare</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {alerts.map((msg, i) => (
                    <li key={i}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Verifica voce per voce</h2>
              <span className="text-xs text-zinc-500">{result.totale_voci} voci</span>
            </div>
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {result.voci.map((v, i) => (
                <Row key={i} voce={v} />
              ))}
            </ul>

            {result.unlocked && (
              <p className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800">
                Report completo sbloccato: tutte le voci sono visibili.
              </p>
            )}
            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                {error}
              </p>
            )}
            {locked > 0 && (
              <div className="rounded-2xl border border-green-200 bg-white p-5 shadow-md">
                <p className="mb-3 text-sm text-zinc-700">
                  Altre {locked} voci analizzate: prezzi di confronto e semafori.
                </p>
                {!showEmail ? (
                  <button
                    type="button"
                    onClick={() => setShowEmail(true)}
                    className="w-full rounded-xl bg-green-600 px-4 py-4 text-base font-bold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 sm:w-auto sm:min-w-80"
                  >
                    Sblocca tutte le voci (gratis in beta)
                  </button>
                ) : (
                  <form onSubmit={handleUnlock} className="flex max-w-md flex-col gap-3">
                    <div className="rounded-lg bg-green-50 p-3 text-sm text-green-900">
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
                      className="rounded-lg border border-zinc-300 px-3 py-3 text-base focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                    />
                    <button
                      type="submit"
                      disabled={paying}
                      className="w-full rounded-xl bg-green-600 px-4 py-4 text-base font-bold text-white hover:bg-green-700 disabled:opacity-60"
                    >
                      {paying ? "Sblocco in corso…" : "Sblocca gratis il report"}
                    </button>
                    <p className="text-xs text-zinc-500">
                      L&apos;email è conservata al massimo 30 giorni insieme al report e usata solo per questo test
                      Beta. Vedi la <Link href="/privacy" className="underline">Privacy</Link>.
                    </p>
                  </form>
                )}
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={reset}
                className="text-sm font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-900"
              >
                Analizza un altro preventivo
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-auto w-full border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 pb-8 text-xs leading-relaxed text-zinc-500 sm:px-6">
          <div className="space-y-1">
            <p className="font-semibold text-zinc-700">Guide Prezzi Riparazioni e Manutenzione:</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              <Link href="/preventivo/rifacimento-frizione" className="text-blue-600 hover:underline">
                Costo Frizione
              </Link>
              <Link href="/preventivo/cinghia-distribuzione" className="text-blue-600 hover:underline">
                Cinghia Distribuzione
              </Link>
              <Link href="/preventivo/dischi-pastiglie-freni" className="text-blue-600 hover:underline">
                Freni
              </Link>
              <Link href="/preventivo/sostituzione-turbina" className="text-blue-600 hover:underline">
                Turbina
              </Link>
              <Link href="/preventivo/tagliando-completo" className="text-blue-600 hover:underline">
                Tagliando Auto
              </Link>
              <Link href="/preventivo/batteria-robot-aspirapolvere" className="text-blue-600 hover:underline">
                Batteria Robot Aspirapolvere
              </Link>
            </div>
          </div>
          <p>
            {result?.disclaimer ??
              "Analisi generata da intelligenza artificiale a scopo puramente indicativo. I prezzi di confronto sono stime basate su medie rilevate online in Italia e non sostituiscono la valutazione di un professionista."}
          </p>
          <span className="block">
            <Link href="/privacy" className="underline">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/termini" className="underline">
              Termini
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
