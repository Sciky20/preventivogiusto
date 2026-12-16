"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "pg_cookie_notice_ok";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export default function CookieBanner() {
  const dismissed = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) === "1",
    () => true, // lato server: nascosto, evita mismatch di idratazione
  );
  if (dismissed) return null;
  return (
    <div
      role="dialog"
      aria-label="Informativa cookie"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md rounded-2xl bg-zinc-900 p-4 text-sm text-white shadow-xl"
    >
      <p>
        Usiamo solo archiviazione tecnica necessaria al funzionamento: nessun cookie di profilazione o analytics. I
        link a eBay e Amazon sono di affiliazione. Dettagli in{" "}
        <Link href="/privacy" className="underline">Privacy</Link>.
      </p>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(KEY, "1");
          listeners.forEach((l) => l());
        }}
        className="mt-3 w-full rounded-lg bg-white px-3 py-2 font-semibold text-zinc-900"
      >
        Ho capito
      </button>
    </div>
  );
}
