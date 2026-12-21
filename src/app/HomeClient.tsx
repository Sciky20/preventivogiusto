"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ReportView, Semaforo, VoceAnalizzata } from "@/lib/types";

const MAX_SIDE = 1400;
const MAX_PDF_BYTES = 8 * 1024 * 1024;

/** Ridimensiona (max 1400px) e ricodifica in JPEG via Canvas: elimina EXIF/GPS. */
async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas non disponibile");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  if (!blob) throw new Error("Compressione fallita");
  return new File([blob], "preventivo.jpg", { type: "image/jpeg" });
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
          <p className="mt-2 text-sm text-zinc-500">Prezzo medio online stimato: 000,00 € · Preventivo: 000,00 €</p>
        </div>
      </li>
    );
  }
  return (
    <li className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${s.dot}`} />
          <div>
            <p className="font-medium leading-snug">{voce.descrizione}</p>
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
      {voce.nota && <p className="mt-2 text-sm text-zinc-600">{voce.nota}</p>}
      {voce.link && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a
            href={voce.link.ebay}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="rounded-lg bg-blue-600 px-3 py-3 text-center text-sm font-semibold text-white active:bg-blue-700"
          >
            Confronta su eBay
          </a>
          <a
            href={voce.link.amazon}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="rounded-lg bg-amber-400 px-3 py-3 text-center text-sm font-semibold text-zinc-900 active:bg-amber-500"
          >
            Vedi su Amazon
          </a>
        </div>
      )}
    </li>
  );
}

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReportView | null>(null);
  const [paying, setPaying] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState("");

  // Ritorno da checkout (o ricarica pagina): recupera il report dal server e cattura UTM.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const utmSource = q.get("utm_source");
    const utmMedium = q.get("utm_medium");
    const utmCampaign = q.get("utm_campaign");
    if (utmSource || utmMedium || utmCampaign) {
      sessionStorage.setItem("pg_utm_source", utmSource ?? "");
      sessionStorage.setItem("pg_utm_medium", utmMedium ?? "");
      sessionStorage.setItem("pg_utm_campaign", utmCampaign ?? "");
    }
    const id = q.get("report");
    if (!id) return;
    const sid = q.get("session_id");
    fetch(`/api/report/${id}${sid ? `?session_id=${encodeURIComponent(sid)}` : ""}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d?.error ?? "Report non trovato.");
        setResult(d as ReportView);
        setStatus("done");
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Errore imprevisto.");
        setStatus("idle");
        window.history.replaceState(null, "", "/");
      });
  }, []);

  // Beta gratuita: sblocco in cambio dell'email (nessun pagamento).
  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (!result) return;
    setPaying(true);
    setError(null);
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: result.reportId, email , utmSource: typeof window !== 'undefined' ? sessionStorage.getItem('pg_utm_source') || '' : '', utmMedium: typeof window !== 'undefined' ? sessionStorage.getItem('pg_utm_medium') || '' : '', utmCampaign: typeof window !== 'undefined' ? sessionStorage.getItem('pg_utm_campaign') || '' : '' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Impossibile sbloccare il report.");
      setResult(data as ReportView);
      setShowEmail(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore imprevisto.");
    } finally {
      setPaying(false);
    }
  }

  async function handleFile(file: File) {
    setError(null);
    setStatus("loading");
    try {
      let toSend = file;
      if (file.type === "application/pdf") {
        if (file.size > MAX_PDF_BYTES) throw new Error("Il PDF supera gli 8 MB.");
      } else if (["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toSend = await compressImage(file);
      } else {
        throw new Error("Formato non supportato. Usa JPG, PNG, WebP o PDF.");
      }
      const fd = new FormData();
      fd.append("file", toSend);
      const res = await fetch("/api/analyze-quote", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Errore durante l'analisi.");
      setResult(data as ReportView);
      window.history.replaceState(null, "", `/?report=${(data as ReportView).reportId}`);
      setStatus("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Errore imprevisto.");
      setStatus("idle");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function reset() {
    setResult(null);
    setStatus("idle");
    setError(null);
    window.history.replaceState(null, "", "/");
  }

  const locked = result?.voci.filter((v) => v.locked).length ?? 0;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 bg-zinc-50 px-4 py-6 text-zinc-900">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">PreventivoGiusto Auto</h1>
        <p className="text-sm text-zinc-600">
          Carica foto o PDF del preventivo: confrontiamo ricambi e manodopera con le fasce di riferimento online in Italia, voce per voce.
        </p>
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700">
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">Anteprima gratuita</span>
            <span>Accesso completo gratuito in fase beta · nessuna carta richiesta</span>
          </div>
          <details className="mt-2.5">
            <summary className="cursor-pointer list-none text-xs font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900">
              Vedi un esempio di report (fac-simile)
            </summary>
            <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
              <p className="font-semibold text-slate-900">
                Fac-simile illustrativo · Tagliando e freni anteriori
              </p>
              <div className="flex items-start justify-between gap-2 border-t border-slate-100 pt-2">
                <span>Olio 5W-30 e filtro olio</span>
                <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">In media</span>
              </div>
              <div className="flex items-start justify-between gap-2 border-t border-slate-100 pt-2">
                <span>Dischi e pastiglie ant. (marca non indicata)</span>
                <span className="shrink-0 rounded bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800">Da chiarire</span>
              </div>
              <div className="flex items-start justify-between gap-2 border-t border-slate-100 pt-2">
                <span>Manodopera stimata</span>
                <span className="shrink-0 rounded bg-rose-50 px-1.5 py-0.5 font-medium text-rose-700">Sopra media</span>
              </div>
              <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                Nel report completo vedi ogni voce sbloccata con prezzo di confronto e link per verificare i ricambi.
              </p>
            </div>
          </details>
        </div>
      </header>

      {status !== "done" && (
        <section className="flex flex-col gap-3">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <strong>Privacy:</strong> prima di caricare, oscura il tuo <strong>nome</strong> e la{" "}
            <strong>targa</strong>. Le foto vengono ridimensionate e ripulite da metadati EXIF/GPS direttamente sul tuo
            dispositivo. I PDF vengono inviati così come sono: assicurati che non contengano dati personali.
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <button
            type="button"
            disabled={status === "loading"}
            onClick={() => inputRef.current?.click()}
            className="rounded-2xl bg-zinc-900 px-4 py-5 text-base font-semibold text-white disabled:opacity-60 active:bg-zinc-700"
          >
            {status === "loading" ? "Analisi in corso…" : "Carica foto o PDF del preventivo"}
          </button>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
        </section>
      )}

      {status === "done" && result && (
        <section className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-xs text-zinc-500">Totale preventivo</p>
              <p className="text-xl font-bold">{eur(result.totale_preventivo)}</p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-xs text-zinc-500">Risparmio potenziale stimato</p>
              <p className="text-xl font-bold text-green-700">{eur(result.risparmio_potenziale)}</p>
            </div>
          </div>
          {result.veicolo && <p className="text-sm text-zinc-600">Veicolo rilevato: {result.veicolo}</p>}

          <h2 className="text-lg font-semibold">Verifica voce per voce</h2>
          <ul className="flex flex-col gap-3">
            {result.voci.map((v, i) => (
              <Row key={i} voce={v} />
            ))}
          </ul>

          {result.unlocked && (
            <p className="rounded-xl bg-green-50 p-3 text-sm font-medium text-green-800">
              Report completo sbloccato: tutte le voci e i link ai ricambi sono visibili.
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {locked > 0 && (
            <div className="sticky bottom-3 rounded-2xl bg-white p-4 shadow-lg ring-1 ring-zinc-200">
              <p className="mb-3 text-sm text-zinc-700">
                Altre {locked} voci analizzate: prezzi di confronto, semafori e link ai ricambi.
              </p>
              {!showEmail ? (
                <button
                  type="button"
                  onClick={() => setShowEmail(true)}
                  className="w-full rounded-xl bg-green-600 px-4 py-4 text-base font-bold text-white active:bg-green-700"
                >
                  Sblocca tutte le voci (gratis in beta)
                </button>
              ) : (
                <form onSubmit={handleUnlock} className="flex flex-col gap-3">
                  <div className="rounded-lg bg-green-50 p-3 text-sm text-green-900">
                    <strong>Fase beta gratuita:</strong> inserisci la tua email per sbloccare tutte le voci e i link ai ricambi. Nessuna carta richiesta.
                  </div>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="la.tua@email.it"
                    value={email}
                    onChange={(ev) => setEmail(ev.target.value)}
                    className="rounded-lg border border-zinc-300 px-3 py-3 text-base"
                  />
                  <button
                    type="submit"
                    disabled={paying}
                    className="w-full rounded-xl bg-green-600 px-4 py-4 text-base font-bold text-white disabled:opacity-60 active:bg-green-700"
                  >
                    {paying ? "Sblocco in corso…" : "Sblocca gratis il report"}
                  </button>
                  <p className="text-xs text-zinc-500">
                    L&apos;email è conservata al massimo 30 giorni insieme al report e usata solo per questo test Beta.
                    Vedi la <Link href="/privacy" className="underline">Privacy</Link>.
                  </p>
                </form>
              )}
            </div>
          )}

          <button type="button" onClick={reset} className="text-sm text-zinc-600 underline">
            Analizza un altro preventivo
          </button>
        </section>
      )}

      <footer className="mt-auto pt-8 text-xs leading-relaxed text-zinc-500 space-y-4 border-t border-zinc-200 w-full max-w-2xl">
        <div className="space-y-1">
          <p className="font-semibold text-zinc-700">Guide Prezzi Riparazioni e Manutenzione:</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/preventivo/rifacimento-frizione" className="hover:underline text-blue-600">Costo Frizione</Link>
            <Link href="/preventivo/cinghia-distribuzione" className="hover:underline text-blue-600">Cinghia Distribuzione</Link>
            <Link href="/preventivo/dischi-pastiglie-freni" className="hover:underline text-blue-600">Freni</Link>
            <Link href="/preventivo/sostituzione-turbina" className="hover:underline text-blue-600">Turbina</Link>
            <Link href="/preventivo/tagliando-completo" className="hover:underline text-blue-600">Tagliando Auto</Link>
            <Link href="/preventivo/batteria-robot-aspirapolvere" className="hover:underline text-blue-600">Batteria Robot Aspirapolvere</Link>
          </div>
        </div>
        <p>
          {result?.disclaimer ??
            "Analisi generata da intelligenza artificiale a scopo puramente indicativo. I prezzi di confronto sono stime basate su medie rilevate online in Italia e non sostituiscono la valutazione di un professionista."}{" "}
          I link ai negozi possono essere link di affiliazione: se acquisti, potremmo ricevere una commissione senza costi
          aggiuntivi per te.
        </p>
        <span className="block">
          <Link href="/privacy" className="underline">Privacy</Link> ·{" "}
          <Link href="/termini" className="underline">Termini</Link>
        </span>
      </footer>
    </main>
  );
}
