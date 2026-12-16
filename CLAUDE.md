# PreventivoGiusto Auto

## Regole di isolamento (assolute)
- Lavorare SOLO dentro `~/Desktop/sciky-labs/preventivogiusto`.
- Vietato leggere/modificare `~/.zshrc`, `~/Desktop/impero-affiliazione` o qualsiasi cosa fuori da questa cartella.
- Usare esclusivamente `process.env.PG_GEMINI_API_KEY` (mai `GEMINI_API_KEY`).
- Prima di ogni `npm`/`npx`: `export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"` (Node 20, Node 26 non è compatibile con questo macOS).
- Mai committare `.env.local`.

## Stack
Next.js (App Router) + TypeScript + Tailwind CSS. Modello AI: `gemini-2.5-flash`.

## Regole di dominio
Vedi `.claude/skills/oem-quote-auditor/SKILL.md`: tono tecnico e neutro, mai "truffa"/"gonfiato".

## Variabili d'ambiente (solo PG_*)
`PG_GEMINI_API_KEY`, `PG_GEMINI_MODEL`, `PG_DATABASE_URL` (Neon), `PG_STRIPE_SECRET_KEY`, `PG_STRIPE_WEBHOOK_SECRET`.
Senza `PG_DATABASE_URL` si usa uno store in memoria (solo dev). Senza `PG_STRIPE_SECRET_KEY` il checkout è in modalità demo (solo fuori produzione).
