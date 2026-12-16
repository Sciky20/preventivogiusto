# Safe Deploy Skill

## Instructions
Single-step autonomous deployment procedure:
1. Run local automated test suite with mocked AI: `npm test`
2. Run production build check: `npm run build`
3. Stage changes: `git add -A`
4. Commit changes: `git commit -m "Auto deploy & QA update"`
5. Deploy to Vercel production: `npx vercel --prod`

## Trigger
Triggered autonomously when user inputs the keyword **"pubblica"**.
