import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.quotlyx.com"),
  title: {
    default: "PreventivoGiusto Auto: Controllo Preventivo Meccanico Gratis",
    template: "%s | PreventivoGiusto Auto",
  },
  description:
    "Ti sembra caro il preventivo del meccanico? Carica foto o PDF e confronta gratis ricambi e manodopera con i prezzi medi reali in Italia, voce per voce.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "it_IT",
    url: "https://www.quotlyx.com",
    siteName: "PreventivoGiusto Auto",
    title: "PreventivoGiusto Auto: Controlla il Preventivo del Meccanico Gratis",
    description:
      "Carica foto o PDF del preventivo auto: semaforo voce per voce su ricambi e manodopera in 15 secondi.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreventivoGiusto Auto: Controllo Preventivo Meccanico Gratis",
    description:
      "Confronta subito il preventivo del meccanico con le medie reali in Italia, voce per voce.",
  },
  verification: {
    google: "Jj90UeGt2jQZfjYwdgl3wPty_rJhjAkRii7kWKICWVk",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="it"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}
      </body>
    </html>
  );
}
