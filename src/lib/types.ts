export type TipoVoce = "ricambio" | "manodopera" | "materiale_consumo";
export type Semaforo = "verde" | "giallo" | "rosso";

export interface AffiliateLinks {
  ebay: string;
  amazon: string;
}

export interface VoceAnalizzata {
  descrizione: string;
  tipo: TipoVoce;
  codice_oem: string | null;
  quantita: number;
  /** Prezzo totale della voce in euro (IVA inclusa se indicata nel documento). */
  prezzo: number | null;
  /** Prezzo medio stimato online in Italia per la stessa voce. */
  prezzo_medio_stimato: number | null;
  semaforo: Semaforo;
  nota: string;
  /** Link affiliati: solo per i ricambi sbloccati. */
  link?: AffiliateLinks;
  /** true = voce riservata al report completo (dettagli rimossi lato server). */
  locked: boolean;
}

export interface AnalisiPreventivo {
  veicolo: string | null;
  totale_preventivo: number;
  risparmio_potenziale: number;
  voci: VoceAnalizzata[];
  /** Numero totale di voci rilevate (incluse quelle bloccate). */
  totale_voci: number;
  disclaimer: string;
}

/** Report completo, come salvato sul server (mai inviato al client se non sbloccato). */
export interface FullReport {
  veicolo: string | null;
  totale_preventivo: number;
  risparmio_potenziale: number;
  voci: Omit<VoceAnalizzata, "locked">[];
  disclaimer: string;
}

/** Vista restituita al client. */
export interface ReportView extends AnalisiPreventivo {
  reportId: string;
  unlocked: boolean;
}
