import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import CookieBanner from "./cookie-banner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PreventivoGiusto Auto",
  description: "Confronta ricambi e manodopera di un preventivo auto o robot aspirapolvere con fasce di riferimento online e domande pratiche prima di accettare.",
  verification: {
    google: "QThR9LMl1lDEI9PuwgSgYpiZTmHbEW6xzN4OLgYa2zs",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="it"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}
        <CookieBanner /><p className="text-center text-xs text-slate-500 py-4 px-4 border-t border-slate-200">In qualità di Affiliato Amazon io ricevo un guadagno dagli acquisti idonei.</p>
      </body>
    </html>
  );
}
