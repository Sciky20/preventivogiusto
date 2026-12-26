import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy - PreventivoGiusto Auto",
  description: "Informativa sulla privacy di PreventivoGiusto Auto: trattamento dei dati, cookie e diritti dell'utente.",
  alternates: {
    canonical: "https://preventivogiusto.vercel.app/privacy",
  },
};

export default function Privacy() {
  return (
    <div className="min-h-dvh w-full bg-white text-zinc-800">
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-8 text-sm leading-relaxed">
      <Link href="/" className="text-zinc-600 underline">← Torna al servizio</Link>
      <h1 className="text-2xl font-bold">Informativa sulla privacy</h1>
      <p className="text-zinc-500">Ai sensi degli artt. 13-14 del Regolamento (UE) 2016/679 (GDPR). Ultimo aggiornamento: dicembre 2026.</p>

      <h2 className="pt-2 text-lg font-semibold">1. Titolare del trattamento</h2>
      <p>Simone Scicchitani (persona fisica, servizio in Beta gratuita), e-mail: simosciky@gmail.com.</p>

      <h2 className="pt-2 text-lg font-semibold">2. Analisi generata da intelligenza artificiale</h2>
      <p>
        L&apos;analisi del preventivo è generata automaticamente da un sistema di intelligenza artificiale (modello
        Google Gemini). Il risultato ha <strong>finalità esclusivamente statistica e orientativa</strong>, può
        contenere errori o stime imprecise e non costituisce perizia, consulenza tecnica né valutazione professionale.
        Non viene presa alcuna decisione automatizzata con effetti giuridici nei tuoi confronti.
      </p>

      <h2 className="pt-2 text-lg font-semibold">3. Quali dati trattiamo</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>Il file caricato</strong> (foto o PDF del preventivo): viene elaborato <strong>in memoria</strong> per
          ottenere l&apos;analisi e <strong>non viene archiviato in modo permanente</strong> dai nostri sistemi. Le foto
          vengono ridimensionate e private di metadati EXIF/GPS sul tuo dispositivo prima dell&apos;invio.
        </li>
        <li>
          <strong>Il report generato</strong> (veicolo, voci, prezzi, esiti del semaforo, totali) viene salvato sul
          nostro database associato a un identificativo casuale, per consentirti di rivederlo e sbloccarlo. Non è
          collegato a un account né al tuo nome.
        </li>
        <li>
          <strong>Il tuo indirizzo email</strong>, se scegli di sbloccare il report completo durante la Beta
          gratuita. Non è richiesto alcun pagamento né la registrazione di un account.
        </li>
        <li>Dati tecnici di navigazione (es. indirizzo IP, log del server) per sicurezza e funzionamento del servizio.</li>
      </ul>
      <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
        <strong>Ti invitiamo a oscurare targa, nome e ogni altro dato personale</strong> prima di caricare il documento.
        Il servizio non ne ha bisogno per funzionare. Per i file PDF la rimozione dei dati personali è a tua cura.
      </p>

      <h2 className="pt-2 text-lg font-semibold">4. Finalità e basi giuridiche</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Erogazione del servizio di analisi e dello sblocco del report in Beta gratuita - esecuzione di misure richieste dall&apos;utente (art. 6.1.b GDPR). L&apos;email è usata solo per questo test di mercato; non la useremo per comunicazioni promozionali senza un tuo consenso specifico.</li>
        <li>Sicurezza e prevenzione abusi - legittimo interesse (art. 6.1.f).</li>
      </ul>

      <h2 className="pt-2 text-lg font-semibold">5. Destinatari e trasferimenti</h2>
      <p>
        I dati sono trattati da fornitori che agiscono come responsabili del trattamento: Google (elaborazione AI), Neon (database), Vercel (hosting) e Stripe (gestione pagamenti, quando attivi). Alcuni possono trattare dati al di fuori
        dello Spazio Economico Europeo, sulla base di decisioni di adeguatezza o clausole contrattuali standard.
      </p>

      <h2 className="pt-2 text-lg font-semibold">6. Conservazione</h2>
      <p>
        I file caricati non sono conservati. Il servizio è in <strong>Beta gratuita</strong>: i report (e l&apos;eventuale
        email associata) sono conservati <strong>al massimo 30 giorni</strong> e poi cancellati automaticamente.
      </p>

      <h2 className="pt-2 text-lg font-semibold">7. Cookie e archiviazione locale</h2>
      <p>
        Il sito non utilizza cookie di profilazione, analytics né archiviazione locale (localStorage o
        sessionStorage) per tracciamento o attribuzione pubblicitaria. Eventuali meccanismi tecnici sono limitati
        allo stretto necessario per funzionamento e sicurezza del servizio (inclusa la verifica anti-bot
        Cloudflare Turnstile, quando attiva).
      </p>

      <h2 className="pt-2 text-lg font-semibold">8. I tuoi diritti</h2>
      <p>
        Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opporti al trattamento scrivendo a
        simosciky@gmail.com. Hai diritto di proporre reclamo al Garante per la protezione dei dati personali
        (garanteprivacy.it).
      </p>
      </main>
    </div>
  );
}
