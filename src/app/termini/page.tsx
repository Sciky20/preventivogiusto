import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termini di servizio - PreventivoGiusto Auto",
  description: "Termini e condizioni di utilizzo del servizio PreventivoGiusto Auto per la verifica dei preventivi officina.",
  alternates: {
    canonical: "https://preventivogiusto.vercel.app/termini",
  },
};

export default function Termini() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-8 text-sm leading-relaxed text-zinc-800">
      <Link href="/" className="text-zinc-600 underline">← Torna al servizio</Link>
      <h1 className="text-2xl font-bold">Termini e condizioni di servizio</h1>
      <p className="text-zinc-500">Ultimo aggiornamento: dicembre 2026.</p>

      <h2 className="pt-2 text-lg font-semibold">1. Il servizio</h2>
      <p>
        PreventivoGiusto Auto confronta le voci di un preventivo di riparazione auto con prezzi medi rilevati online in
        Italia. Gestito da Simone Scicchitani, persona fisica, a titolo non professionale durante la fase Beta.
      </p>

      <h2 className="pt-2 text-lg font-semibold">2. Natura dell&apos;analisi (AI)</h2>
      <p>
        L&apos;analisi è <strong>generata da intelligenza artificiale a scopo statistico e orientativo</strong>. I
        prezzi di confronto sono stime e i semafori un&apos;indicazione di massima: non costituiscono perizia, parere
        tecnico o accusa nei confronti di alcuna officina. Eventuali scostamenti possono dipendere da qualità dei
        ricambi, manodopera, area geografica e altri fattori non rilevabili. Verifica sempre con un professionista
        prima di prendere decisioni.
      </p>

      <h2 className="pt-2 text-lg font-semibold">3. Uso corretto e dati personali</h2>
      <p>
        Carica solo documenti di cui hai diritto di disporre e <strong>oscura targa, nome e altri dati personali</strong>.
        I file sono elaborati in memoria e non archiviati in modo permanente (vedi{" "}
        <Link href="/privacy" className="underline">Privacy</Link>). È vietato un uso illecito o abusivo del servizio.
      </p>

      <h2 className="pt-2 text-lg font-semibold">4. Beta gratuita</h2>
      <p>
        Il servizio è in <strong>Beta gratuita</strong>: l&apos;analisi e lo sblocco del report completo sono offerti
        senza costi, previo inserimento di un indirizzo email. Nessun pagamento è richiesto né attivo. Il servizio può
        cambiare, essere sospeso o interrotto in qualsiasi momento; report ed email sono conservati al massimo 30 giorni.
      </p>

      <h2 className="pt-2 text-lg font-semibold">5. Link di affiliazione</h2>
      <p>
        I link verso eBay e Amazon possono essere di affiliazione: possiamo ricevere una commissione sugli acquisti
        senza costi aggiuntivi per te. Non siamo parte dei contratti di vendita conclusi su tali siti.
      </p>

      <h2 className="pt-2 text-lg font-semibold">6. Limitazione di responsabilità</h2>
      <p>
        Il servizio è fornito &quot;così com&apos;è&quot;. Nei limiti di legge, non rispondiamo di decisioni prese
        sulla base dell&apos;analisi né di errori, omissioni o indisponibilità del servizio. Restano salvi i diritti
        inderogabili del consumatore.
      </p>

      <h2 className="pt-2 text-lg font-semibold">7. Legge applicabile</h2>
      <p>Legge italiana. Per i consumatori è competente il foro del luogo di residenza o domicilio.</p>

      <p className="rounded-lg bg-zinc-100 p-3 text-zinc-600">Contatti: simosciky@gmail.com</p>
    </main>
  );
}
