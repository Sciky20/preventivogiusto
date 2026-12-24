import type { FullReport, ReportView, VoceAnalizzata } from "./types";

/** Costruisce la vista per il client: oscura lato server le voci bloccate. */
export function toView(id: string, full: FullReport, unlocked: boolean): ReportView {
  const voci: VoceAnalizzata[] = full.voci.map((v, i) =>
    unlocked || i === 0
      ? { ...v, locked: false }
      : {
          descrizione: "Voce riservata al report completo",
          tipo: v.tipo,
          codice_oem: null,
          quantita: 1,
          prezzo: null,
          prezzo_medio_stimato: null,
          semaforo: v.semaforo,
          nota: "",
          locked: true,
        },
  );
  return {
    reportId: id,
    unlocked,
    veicolo: full.veicolo,
    totale_preventivo: full.totale_preventivo,
    risparmio_potenziale: full.risparmio_potenziale,
    voci,
    totale_voci: voci.length,
    ...(full.reconciliation_alerts?.length ? { reconciliation_alerts: full.reconciliation_alerts } : {}),
    disclaimer: full.disclaimer,
  };
}
