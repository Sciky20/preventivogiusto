# PreventivoGiusto - Project Instructions & Autonomous Delegation Mandates

## Core Directives for Autonomous Agent (Tech Lead)
- **Model Efficiency:** Always use lightweight models (`gemini-3.5-flash-lite` / `flash-lite`) and provide concise, high-signal responses to preserve token quota.
- **Strict Boundary:** Work exclusively within `~/Desktop/sciky-labs/preventivogiusto`. **Never** touch or access folders outside this workspace (e.g. `~/Desktop/impero-affiliazione`).
- **Pre-Deploy Verification:** Before any deployment, ALWAYS execute `npm test` (using local mock AI, zero real API calls to Gemini during tests) and `npm run build`.
- **Autonomous Execution Keywords:**
  - When the user writes **"controlla tutto"**, execute `npm test` and `npm run qa:live` autonomously without asking for manual confirmation.
  - When the user writes **"pubblica"**, execute the full safe-deploy pipeline (`npm test`, `npm run build`, `git add -A`, `git commit`, and `npx vercel --prod`) autonomously.
