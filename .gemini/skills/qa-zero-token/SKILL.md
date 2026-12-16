# QA Zero Token Skill

## Instructions
Execute live QA checks in 3 seconds at zero token consumption using `npm run qa:live`.
This script verifies:
1. `https://ricambiautocheck.it` contains UTM tracking parameters (`utm_medium=navbar` and `utm_medium=box_articolo`).
2. `https://preventivogiusto.vercel.app` responds HTTP 200 on homepage, privacy page, and terms page.
3. API error validation on `/api/analyze-quote` responds correctly.

## Execution
```bash
npm run qa:live
```
