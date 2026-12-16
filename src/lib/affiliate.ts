import type { AffiliateLinks } from "./types";

const EBAY_CATEGORY_RICAMBI = "131090";

/** Costruisce la query di ricerca: preferisce il codice OEM, altrimenti descrizione + veicolo. */
function buildQuery(descrizione: string, codiceOem: string | null, veicolo?: string | null) {
  const base = codiceOem?.trim() || [descrizione, veicolo].filter(Boolean).join(" ");
  return base.replace(/\s+/g, " ").trim().slice(0, 120);
}

export function ebayLink(query: string): string {
  const params = new URLSearchParams({
    _nkw: query,
    _sacat: EBAY_CATEGORY_RICAMBI,
    LH_BIN: "1",
  });
  const campaignId = process.env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID;
  if (campaignId) {
    params.set("mkcid", "1");
    params.set("mkrid", "724-53478-19255-0"); // rotation id eBay Italia
    params.set("siteid", "101");
    params.set("campid", campaignId);
    params.set("toolid", "10001");
    params.set("mkevt", "1");
  }
  return `https://www.ebay.it/sch/i.html?${params.toString()}`;
}

export function amazonLink(query: string): string {
  const params = new URLSearchParams({ k: query, i: "automotive" });
  const tag = process.env.NEXT_PUBLIC_AMAZON_TAG;
  if (tag) params.set("tag", tag);
  return `https://www.amazon.it/s?${params.toString()}`;
}

export function buildAffiliateLinks(
  descrizione: string,
  codiceOem: string | null,
  veicolo?: string | null,
): AffiliateLinks {
  const query = buildQuery(descrizione, codiceOem, veicolo);
  return { ebay: ebayLink(query), amazon: amazonLink(query) };
}
