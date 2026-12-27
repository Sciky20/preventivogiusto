import type { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://preventivogiusto.vercel.app/",
  },
};


const HOMEPAGE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "PreventivoGiusto Auto",
      "url": "https://preventivogiusto.vercel.app",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web",
      "inLanguage": "it-IT",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "EUR"
      },
      "description": "Strumento online gratuito per controllare il preventivo del meccanico: carica foto o PDF e confronta ricambi e manodopera con le medie reali in Italia."
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Come funziona il controllo del preventivo meccanico su PreventivoGiusto Auto?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Carichi una foto o un PDF del preventivo (oscurando nome e targa). Il sistema legge ricambi, codici OEM e manodopera e li confronta voce per voce con le fasce di prezzo medie rilevate online in Italia."
          }
        },
        {
          "@type": "Question",
          "name": "Il servizio è gratuito?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Sì, in fase beta l'anteprima e lo sblocco completo del report sono completamente gratuiti e non richiedono carta di credito."
          }
        },
        {
          "@type": "Question",
          "name": "I miei dati personali e la targa sono al sicuro?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Le foto caricate vengono ridimensionate e ripulite dai metadati EXIF/GPS direttamente sul tuo dispositivo prima dell'invio. Consigliamo comunque di oscurare nome e targa."
          }
        }
      ]
    }
  ]
};

export default function Page() {
  return <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOMEPAGE_JSON_LD) }}
      />
      <HomeClient />
    </>;
}
