---
name: oem-quote-auditor
description: Analisi tecnica e confronto prezzi di preventivi auto in Italia.
---

# Regole Analisi Preventivi Auto
1. Suddividi ogni voce in ricambio, manodopera o materiale_consumo.
2. Estrai il codice_oem solo se leggibile nel documento o certo dal modello auto; altrimenti imposta null.
3. Assegna a ogni voce un semaforo (verde, giallo, rosso) confrontando il prezzo con la media online in Italia (manodopera media tra 35 e 55 euro/ora + IVA).
4. Usa un tono tecnico e neutro: mai "truffa" o "gonfiato", ma "prezzo superiore alla media rilevata online".
