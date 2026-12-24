import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEO_VERTICALS, getSeoVertical } from "@/lib/seo-verticals";
import { safeJsonLd } from "@/lib/security";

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
  const url = `https://preventivogiusto.vercel.app/preventivo/${vertical.slug}`;
  const catLabel = vertical.categoria === "Auto" ? "Manutenzione auto" : "Robot aspirapolvere";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://preventivogiusto.vercel.app/" },
          { "@type": "ListItem", position: 2, name: catLabel, item: "https://preventivogiusto.vercel.app/" },
          { "@type": "ListItem", position: 3, name: vertical.keywordPrincipale, item: url },
        ],
      },
      {
        "@type": "Service",
        name: vertical.titolo,
        description: vertical.metaDescription,
        provider: {
          "@type": "Organization",
          name: "PreventivoGiusto",
          url: "https://preventivogiusto.vercel.app",
        },
        areaServed: { "@type": "Country", name: "Italy" },
        serviceType: "Verifica voci preventivo",
      },
      {
        "@type": "FAQPage",
        mainEntity: vertical.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.domanda,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.risposta,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="text-base font-semibold tracking-tight text-zinc-900">
            PreventivoGiusto
          </Link>
          <Link
            href={`/?utm_source=seo_verticale&utm_medium=cta_header&utm_campaign=${vertical.slug}`}
            className="rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-700"
          >
            Verifica preventivo
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 md:py-10">
        <nav aria-label="Percorso" className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
          <Link href="/" className="hover:text-zinc-900 hover:underline">Home</Link>
          <span aria-hidden>/</span>
          <span>{catLabel}</span>
          <span aria-hidden>/</span>
          <span className="font-medium text-zinc-800">{vertical.keywordPrincipale}</span>
        </nav>

        <article className="space-y-8">
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-9 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
              <span className="font-medium uppercase tracking-wide text-blue-700">
                {catLabel}
              </span>
              <span>Aggiornato: {vertical.aggiornatoAl}</span>
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-zinc-900 md:text-4xl">
              {vertical.titolo}
            </h1>

            <p className="max-w-3xl text-base leading-relaxed text-zinc-700 md:text-lg">
              {vertical.intro}
            </p>

            <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 pt-5 sm:grid-cols-2">
              <div className="rounded-xl bg-zinc-50 p-4 ring-1 ring-zinc-200/70">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Spesa indicativa (Italia)
                </p>
                <p className="mt-1.5 text-lg font-bold tabular-nums text-zinc-900">
                  {vertical.rangePrezzoMedio}
                </p>
              </div>
              <div className="rounded-xl bg-zinc-50 p-4 ring-1 ring-zinc-200/70">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Tempo di lavoro tipico
                </p>
                <p className="mt-1.5 text-lg font-bold tabular-nums text-zinc-900">
                  {vertical.tempoManodopera}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8 space-y-5">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold tracking-tight text-zinc-900 md:text-2xl">
                Scomposizione delle voci di costo
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600">
                Fasce ricavate confrontando listini online di ricambi di qualità equivalente o primo impianto e tempi medi di lavorazione in Italia. Le cifre reali cambiano in base a modello, zona geografica e regime IVA indicato in preventivo.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    <th className="p-3">Voce</th>
                    <th className="p-3 whitespace-nowrap">Fascia tipica</th>
                    <th className="p-3">Cosa verificare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {vertical.vociCosto.map((v, i) => (
                    <tr key={i} className="align-top">
                      <td className="p-3 font-medium text-zinc-900">{v.voce}</td>
                      <td className="p-3 font-semibold tabular-nums text-blue-700 whitespace-nowrap">
                        {v.prezzoMedio}
                      </td>
                      <td className="p-3 leading-relaxed text-zinc-600">{v.nota}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-700">
              <span className="font-semibold text-zinc-900">Prima di cambiare tutto: </span>
              {vertical.quandoNonServe}
            </div>
          </section>

          <section className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-zinc-900 bg-zinc-900 p-6 text-white md:flex-row md:items-center md:p-8">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                Confronto riga per riga
              </p>
              <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                Hai già il preventivo in mano?
              </h2>
              <p className="text-sm leading-relaxed text-zinc-300">
                Carica foto o PDF: verifichiamo le singole voci di ricambio e manodopera rispetto alle fasce medie online. Anteprima gratuita.
              </p>
            </div>
            <Link
              href={`/?utm_source=seo_verticale&utm_medium=cta_banner&utm_campaign=${vertical.slug}`}
              className="shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
            >
              Carica il preventivo
            </Link>
          </section>

          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 space-y-4">
              <h2 className="text-lg font-bold tracking-tight text-zinc-900">
                Cosa controllare prima di accettare
              </h2>
              <ul className="space-y-3">
                {vertical.campanelliAllarme.map((allarme, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-zinc-800">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200/70 text-xs font-semibold text-amber-900">
                      {idx + 1}
                    </span>
                    <span>{allarme}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold tracking-tight text-zinc-900">
                Domande utili da fare al banco
              </h2>
              <ul className="space-y-3">
                {vertical.domandeAlMeccanico.map((dom, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-zinc-700">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" aria-hidden />
                    <span>&ldquo;{dom}&rdquo;</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8 space-y-5">
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 md:text-2xl">
              Domande frequenti
            </h2>
            <div className="divide-y divide-zinc-100">
              {vertical.faqs.map((faq, index) => (
                <div key={index} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-base font-semibold text-zinc-900">{faq.domanda}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{faq.risposta}</p>
                </div>
              ))}
            </div>
          </section>
        </article>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8 space-y-4">
          <h2 className="text-lg font-bold tracking-tight text-zinc-900">
            Altre guide sui costi di manutenzione
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {relatedVerticals.map((rel) => (
              <Link
                key={rel.slug}
                href={`/preventivo/${rel.slug}`}
                className="block rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 transition hover:border-zinc-400 hover:bg-white"
              >
                <span className="text-xs font-medium uppercase tracking-wide text-blue-700">
                  {rel.categoria === "Auto" ? "Auto" : "Robot"}
                </span>
                <p className="mt-1 line-clamp-2 text-sm font-semibold text-zinc-900">
                  {rel.titolo}
                </p>
                <p className="mt-2 text-xs tabular-nums text-zinc-500">{rel.rangePrezzoMedio}</p>
              </Link>
            ))}
          </div>
        </section>

        <p className="px-1 text-xs leading-relaxed text-zinc-500">
          Nota sui prezzi: le fasce pubblicate sono riferimenti orientativi basati su medie di mercato online in Italia e non sostituiscono una diagnosi tecnica dal vivo né una quotazione vincolante dell&apos;officina.
        </p>
      </main>

      <footer className="mt-12 border-t border-zinc-200 bg-white py-8 text-center text-xs text-zinc-500 space-y-3">
        <div className="mx-auto flex max-w-4xl flex-wrap justify-center gap-x-5 gap-y-2 px-4">
          <Link href="/" className="hover:text-zinc-900 hover:underline">Home</Link>
          <Link href="/preventivo/rifacimento-frizione" className="hover:text-zinc-900 hover:underline">Frizione</Link>
          <Link href="/preventivo/cinghia-distribuzione" className="hover:text-zinc-900 hover:underline">Distribuzione</Link>
          <Link href="/preventivo/dischi-pastiglie-freni" className="hover:text-zinc-900 hover:underline">Freni</Link>
          <Link href="/preventivo/sostituzione-turbina" className="hover:text-zinc-900 hover:underline">Turbina</Link>
          <Link href="/preventivo/tagliando-completo" className="hover:text-zinc-900 hover:underline">Tagliando</Link>
          <Link href="/preventivo/batteria-robot-aspirapolvere" className="hover:text-zinc-900 hover:underline">Batteria robot</Link>
          <Link href="/privacy" className="hover:text-zinc-900 hover:underline">Privacy</Link>
          <Link href="/termini" className="hover:text-zinc-900 hover:underline">Termini</Link>
        </div>
        <p>© 2026 PreventivoGiusto</p>
      </footer>
    </div>
  );
}
