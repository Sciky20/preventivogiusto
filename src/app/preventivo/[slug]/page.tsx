import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEO_VERTICALS, getSeoVertical } from "@/lib/seo-verticals";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return SEO_VERTICALS.map((v) => ({
    slug: v.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const vertical = getSeoVertical(slug);
  if (!vertical) return {};

  const url = `https://preventivogiusto.vercel.app/preventivo/${vertical.slug}`;

  return {
    title: vertical.titolo,
    description: vertical.metaDescription,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: vertical.titolo,
      description: vertical.metaDescription,
      url,
      type: "article",
      siteName: "PreventivoGiusto",
      locale: "it_IT",
    },
    twitter: {
      card: "summary_large_image",
      title: vertical.titolo,
      description: vertical.metaDescription,
    },
  };
}

export default async function SeoVerticalPage({ params }: PageProps) {
  const { slug } = await params;
  const vertical = getSeoVertical(slug);

  if (!vertical) {
    notFound();
  }

  const relatedVerticals = SEO_VERTICALS.filter((v) => v.slug !== vertical.slug);

  // JSON-LD Schema for FAQPage and Service
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "name": vertical.titolo,
        "description": vertical.metaDescription,
        "provider": {
          "@type": "Organization",
          "name": "PreventivoGiusto",
          "url": "https://preventivogiusto.vercel.app"
        },
        "areaServed": "IT",
        "serviceType": "Analisi e Verifica Preventivi"
      },
      {
        "@type": "FAQPage",
        "mainEntity": vertical.faqs.map((faq) => ({
          "@type": "Question",
          "name": faq.domanda,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.risposta
          }
        }))
      }
    ]
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header / Navbar */}
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-blue-600 tracking-tight">
            PreventivoGiusto<span className="text-zinc-400 font-normal text-xs ml-1.5">AI Audit</span>
          </Link>
          <Link
            href={`/?utm_source=seo_verticale&utm_medium=${vertical.slug}`}
            className="text-sm font-semibold bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition"
          >
            Analizza Preventivo
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-10">
        {/* Breadcrumb */}
        <nav className="text-sm text-zinc-500 flex items-center gap-2">
          <Link href="/" className="hover:underline">Home</Link>
          <span>/</span>
          <span>{vertical.categoria}</span>
          <span>/</span>
          <span className="text-zinc-800 font-medium">{vertical.keywordPrincipale}</span>
        </nav>

        {/* Hero Section */}
        <section className="bg-white rounded-2xl border border-zinc-200 p-6 md:p-10 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            {vertical.categoria === "Auto" ? "🚗 Manutenzione Auto" : "🤖 Robot Aspirapolvere"} · Guida Prezzi Ufficiale
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 leading-tight">
            {vertical.titolo}
          </h1>
          <p className="text-lg text-zinc-600 leading-relaxed">
            {vertical.metaDescription}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <p className="text-xs text-zinc-500 uppercase font-semibold">Prezzo Medio Stimato (Italia)</p>
              <p className="text-xl font-bold text-blue-600 mt-1">{vertical.rangePrezzoMedio}</p>
            </div>
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
              <p className="text-xs text-zinc-500 uppercase font-semibold">Tempo Stimato Manodopera</p>
              <p className="text-xl font-bold text-zinc-800 mt-1">{vertical.tempoManodopera}</p>
            </div>
          </div>
        </section>

        {/* Main CTA Banner */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            Hai già ricevuto un preventivo per questo intervento?
            <h2 className="text-xl md:text-2xl font-bold">Scopri in 5 secondi se il prezzo è onesto</h2>
            <p className="text-blue-100 text-sm">Analisi istantanea con IA dei costi di ricambi, manodopera e anomalie.</p>
          </div>
          <Link
            href={`/?utm_source=seo_verticale&utm_medium=${vertical.slug}`}
            className="shrink-0 bg-white text-blue-600 font-bold px-6 py-3.5 rounded-xl shadow hover:bg-blue-50 transition text-center"
          >
            Carica ora il tuo preventivo e verifica se il prezzo è giusto →
          </Link>
        </section>

        {/* Cost Table Section */}
        <section className="bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">Tabella Voci di Costo e Prezzi Medi</h2>
          <p className="text-sm text-zinc-600">
            I valori sotto indicati rappresentano le stime medie aggiornate in Italia per componenti di qualità equivalente o OEM. I prezzi possono variare in base alla marca del veicolo, alla zona geografica e alle tariffe orarie dell'officina.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-semibold uppercase text-zinc-500 bg-zinc-50">
                  <th className="p-3">Voce di Intervento</th>
                  <th className="p-3">Prezzo Medio Indicativo</th>
                  <th className="p-3">Note Tecniche</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {vertical.vociCosto.map((v, i) => (
                  <tr key={i} className="hover:bg-zinc-50/50">
                    <td className="p-3 font-medium text-zinc-800">{v.voce}</td>
                    <td className="p-3 font-bold text-blue-600 whitespace-nowrap">{v.prezzoMedio}</td>
                    <td className="p-3 text-zinc-600">{v.nota}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Red Flags / Campanelli d'allarme */}
        <section className="bg-amber-50/60 rounded-2xl border border-amber-200 p-6 md:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-lg">
            <span>⚠️</span> Campanelli d'Allarme nei Preventivi Gonfiati
          </div>
          <p className="text-sm text-zinc-700">
            Fai attenzione a queste anomalie frequenti quando analizzi il preventivo del tuo meccanico o centro assistenza:
          </p>
          <ul className="space-y-3">
            {vertical.campanelliAllarme.map((allarme, idx) => (
              <li key={idx} className="flex items-start gap-3 bg-white p-4 rounded-xl border border-amber-100 shadow-xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
                  {idx + 1}
                </span>
                <span className="text-sm text-zinc-800 font-medium">{allarme}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQs Section */}
        <section className="bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">Domande Frequenti (FAQ)</h2>
          <div className="space-y-4">
            {vertical.faqs.map((faq, index) => (
              <div key={index} className="border-b border-zinc-100 pb-4 last:border-0 last:pb-0">
                <h3 className="font-semibold text-zinc-900 text-base">{faq.domanda}</h3>
                <p className="mt-1 text-sm text-zinc-600 leading-relaxed">{faq.risposta}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal Linking / Related Guides */}
        <section className="bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm space-y-4">
          <h2 className="text-xl font-bold tracking-tight">Altre Guide e Verifiche Correlate</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {relatedVerticals.map((rel) => (
              <Link
                key={rel.slug}
                href={`/preventivo/${rel.slug}`}
                className="block p-4 rounded-xl border border-zinc-200 hover:border-blue-500 hover:shadow-sm transition bg-zinc-50/50"
              >
                <span className="text-xs font-semibold text-blue-600 uppercase">{rel.categoria}</span>
                <p className="font-semibold text-zinc-800 text-sm mt-1 line-clamp-2">{rel.titolo}</p>
                <p className="text-xs text-zinc-500 mt-2">Prezzo medio: {rel.rangePrezzoMedio}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white mt-16 py-8 text-center text-xs text-zinc-500 space-y-3">
        <div className="max-w-4xl mx-auto px-4 flex flex-wrap justify-center gap-6">
          <Link href="/" className="hover:underline">Home</Link>
          <Link href="/preventivo/rifacimento-frizione" className="hover:underline">Frizione</Link>
          <Link href="/preventivo/cinghia-distribuzione" className="hover:underline">Distribuzione</Link>
          <Link href="/preventivo/dischi-pastiglie-freni" className="hover:underline">Freni</Link>
          <Link href="/preventivo/tagliando-completo" className="hover:underline">Tagliando</Link>
          <Link href="/privacy" className="hover:underline">Privacy</Link>
          <Link href="/termini" className="hover:underline">Termini</Link>
        </div>
        <p>© 2026 PreventivoGiusto. Tutti i diritti riservati.</p>
      </footer>
    </div>
  );
}
