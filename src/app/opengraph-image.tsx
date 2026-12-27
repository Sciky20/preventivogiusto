import { ImageResponse } from "next/og";

export const alt = "Quotlyx — Controllo Preventivi Auto";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#141413",
          color: "#FAFAF9",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "#262624",
                border: "2px solid #D97706",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
                fontWeight: 800,
                color: "#FAFAF9",
              }}
            >
              Q
            </div>
            <span style={{ fontSize: "32px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Quotlyx
            </span>
          </div>
          <div
            style={{
              background: "rgba(16,185,129,0.16)",
              border: "1px solid rgba(52,211,153,0.4)",
              color: "#6EE7B7",
              padding: "10px 22px",
              borderRadius: "999px",
              fontSize: "22px",
              fontWeight: 600,
            }}
          >
            Analisi in 15 secondi · Gratis in Beta
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: "64px", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            <span>Ti sembra caro quel preventivo?</span>
            <span style={{ color: "#F59E0B" }}>Controlliamolo insieme.</span>
          </div>
          <div style={{ fontSize: "28px", color: "#A8A29E", lineHeight: 1.4 }}>
            Carica foto o PDF del meccanico: semaforo voce per voce su ricambi e manodopera + messaggio WhatsApp pronto per trattare.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "20px", fontSize: "22px", color: "#D6D3D1" }}>
          <span style={{ color: "#34D399" }}>● In media</span>
          <span style={{ color: "#FBBF24" }}>● Da chiarire</span>
          <span style={{ color: "#FB7185" }}>● Sopra media</span>
          <span style={{ marginLeft: "auto", color: "#78716C" }}>www.quotlyx.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
