export interface VoceCosto {
  voce: string;
  prezzoMedio: string;
  nota: string;
}

export interface FaqItem {
  domanda: string;
  risposta: string;
}

export interface SeoVertical {
  slug: string;
  titolo: string;
  metaDescription: string;
  keywordPrincipale: string;
  categoria: "Auto" | "Robot";
  rangePrezzoMedio: string;
  tempoManodopera: string;
  vociCosto: VoceCosto[];
  campanelliAllarme: string[];
  faqs: FaqItem[];
}

export const SEO_VERTICALS: SeoVertical[] = [
  {
    slug: "rifacimento-frizione",
    titolo: "Costo Rifacimento Frizione Auto: Prezzi Medi, Volano e Manodopera",
    metaDescription: "Quanto costa rifare la frizione dell'auto? Scopri i prezzi medi di kit frizione e volano bimassa, tempi di manodopera e verifica se il tuo preventivo è onesto.",
    keywordPrincipale: "costo rifacimento frizione",
    categoria: "Auto",
    rangePrezzoMedio: "~450 € - 950 €",
    tempoManodopera: "4 - 7 ore",
    vociCosto: [
      { voce: "Kit Frizione Completo (Disco + Spingidisco + Cuscinetto)", prezzoMedio: "180 € - 380 €", nota: "Varia in base alla marca (OEM o aftermarket) e alla presenza di volano bimassa." },
      { voce: "Volano Bimassa (se da sostituire)", prezzoMedio: "300 € - 650 €", nota: "Spesso sostituito insieme alla frizione per usura condivisa." },
      { voce: "Olio cambio e materiali di consumo", prezzoMedio: "25 € - 50 €", nota: " Rabbocco o sostituzione olio trasmissione obbligatoria." },
      { voce: "Manodopera meccanica", prezzoMedio: "200 € - 450 €", nota: "Richiede lo smontaggio del cambio e del telaio ausiliario." }
    ],
    campanelliAllarme: [
      "Sostituzione obbligatoria del volano bimassa senza prove oggettive di usura o gioco eccessivo.",
      "Margini esagerati sui ricambi rispetto ai listini ufficiali dei distributori di autoricambi.",
      "Addebito di ore di manodopera superiori allo standard previsto dalla casa madre (tempario ufficiale)."
    ],
    faqs: [
      {
        domanda: "Quanto costa mediamente rifare la frizione?",
        risposta: "Il costo medio per la sola frizione oscilla tra i 450€ e i 750€. Se si deve sostituire anche il volano bimassa, la spesa complessiva sale solitamente tra gli 800€ e i 1.400€ compresa manodopera."
      },
      {
        domanda: "Come capire se il preventivo del meccanico è gonfiato?",
        risposta: "Confronta il costo dei ricambi con i prezzi medi online e verifica che non vengano addebitati interventi non concordati. Puoi caricare il tuo preventivo su PreventivoGiusto per un'analisi dettagliata istantanea."
      },
      {
        domanda: "Ogni quanti chilometri va cambiata la frizione?",
        risposta: "In media la frizione dura tra i 120.000 e i 180.000 km, a seconda dello stile di guida (prevalenza di traffico cittadino o extraurbano)."
      }
    ]
  },
  {
    slug: "cinghia-distribuzione",
    titolo: "Costo Sostituzione Cinghia di Distribuzione: Prezzi e Kit Pompa Acqua",
    metaDescription: "Qual è il costo per cambiare la cinghia di distribuzione? Analisi prezzi kit distribuzione completo, pompa acqua, manodopera e come evitare preventivi scorretti.",
    keywordPrincipale: "costo cinghia distribuzione",
    categoria: "Auto",
    rangePrezzoMedio: "~350 € - 750 €",
    tempoManodopera: "3 - 5 ore",
    vociCosto: [
      { voce: "Kit Distribuzione (Cinghia + Tenditori + Pulegge)", prezzoMedio: "100 € - 250 €", nota: "Componenti essenziali da sostituire sempre in blocco." },
      { voce: "Pompa Acqua e liquido refrigerante", prezzoMedio: "60 € - 140 €", nota: "Consigliato il cambio contestuale per evitare guasti futuri." },
      { voce: "Cinghia servizi / accessori", prezzoMedio: "25 € - 60 €", nota: "Cinghia ausiliaria per alternatore e servosterzo." },
      { voce: "Manodopera specializzata", prezzoMedio: "180 € - 350 €", nota: "Richiede precisione millimetrica nella messa in fase del motore." }
    ],
    campanelliAllarme: [
      "Mancata sostituzione della pompa dell'acqua quando mossa dalla distribuzione.",
      "Addebito di ore di manodopera eccessive per motori a 4 cilindri standard.",
      "Utilizzo di ricambi di marca sconosciuta senza alcuna garanzia documentata."
    ],
    faqs: [
      {
        domanda: "Quanto costa cambiare la cinghia di distribuzione?",
        risposta: "Il costo varia solitamente tra i 350€ e i 750€ tutto compreso (kit, pompa acqua, liquido e manodopera) a seconda del modello di auto e della complessità del vano motore."
      },
      {
        domanda: "Perché è obbligatorio cambiare anche la pompa acqua?",
        risposta: "Perché la pompa è mossa dalla stessa cinghia; se si rompesse in seguito, bisognerebbe rifare tutto il lavoro di smontaggio con costi di manodopera doppi."
      },
      {
        domanda: "Ogni quanti anni o chilometri va sostituita?",
        risposta: "Generalmente ogni 100.000 - 150.000 km o ogni 5-7 anni, anche se l'auto ha percorso pochi chilometri (per evitare l'invecchiamento della gomma)."
      }
    ]
  },
  {
    slug: "dischi-pastiglie-freni",
    titolo: "Costo Cambio Dischi e Pastiglie Freni: Prezzi e Manodopera",
    metaDescription: "Scopri quanto costa sostituire dischi e pastiglie dei freni anteriori e posteriori. Verifica i prezzi dei ricambi e smaschera preventivi troppo alti.",
    keywordPrincipale: "costo dischi e pastiglie freni",
    categoria: "Auto",
    rangePrezzoMedio: "~200 € - 500 €",
    tempoManodopera: "1.5 - 2.5 ore",
    vociCosto: [
      { voce: "Set Pastiglie Freno (Asse anteriore o posteriore)", prezzoMedio: "45 € - 110 €", nota: "Materiale d'attrito di qualità OEM o equivalente." },
      { voce: "Coppia Dischi Freno", prezzoMedio: "80 € - 220 €", nota: "Dischi pieni o autovventilati a seconda dell'asse." },
      { voce: "Liquido freni (eventuale spurgo)", prezzoMedio: "15 € - 30 €", nota: "Controllo o rabbocco consigliato durante l'intervento." },
      { voce: "Manodopera officina", prezzoMedio: "70 € - 150 €", nota: "Operazione rapida con attrezzatura pneumatica." }
    ],
    campanelliAllarme: [
      "Sostituzione non necessaria dei dischi quando sono ancora entro lo spessore minimo di sicurezza.",
      "Prezzi dei ricambi raddoppiati rispetto al prezzo di mercato al pubblico.",
      "Mancata pulizia e lubrificazione delle guide pinza freno."
    ],
    faqs: [
      {
        domanda: "Quanto costa cambiare dischi e pastiglie su un asse?",
        risposta: "Il costo medio per asse (anteriore o posteriore) si attesta tra i 200€ e i 500€ compresi ricambi di qualità e manodopera."
      },
      {
        domanda: "Quando vanno cambiati i dischi rispetto alle pastiglie?",
        risposta: "Le pastiglie si cambiano solitamente ogni 30.000-50.000 km, mentre i dischi durano il doppio (circa 70.000-100.000 km) o quando raggiungono lo spessore minimo indicato dal costruttore."
      },
      {
        domanda: "Come verificare se il preventivo è corretto?",
        risposta: "Carica la foto del preventivo su PreventivoGiusto e analizza immediatamente se il costo dei ricambi e delle ore di lavoro rispetta i parametri di mercato."
      }
    ]
  },
  {
    slug: "sostituzione-turbina",
    titolo: "Costo Sostituzione Turbina Auto: Prezzi, Kit Montaggio e Revisione",
    metaDescription: "Quanto costa sostituire o revisionare la turbina dell'auto? Prezzi di turbine nuove o rigenerate, kit tubi olio e manodopera specializzata.",
    keywordPrincipale: "costo sostituzione turbina",
    categoria: "Auto",
    rangePrezzoMedio: "~800 € - 1.800 €",
    tempoManodopera: "5 - 8 ore",
    vociCosto: [
      { voce: "Turbocompressore (Nuovo o Rigenerato garantito)", prezzoMedio: "400 € - 1.000 €", nota: "Le turbine rigenerate certificate offrono ottimo risparmio." },
      { voce: "Kit tubi olio e guarnizioni", prezzoMedio: "50 € - 120 €", nota: "Sostituzione obbligatoria per evitare grippaggi immediati." },
      { voce: "Pulizia intercooler e condotti", prezzoMedio: "80 € - 150 €", nota: "Rimozione residui di olio e impurità." },
      { voce: "Manodopera meccanica avanzata", prezzoMedio: "300 € - 600 €", nota: "Intervento complesso nel vano motore." }
    ],
    campanelliAllarme: [
      "Installazione di una turbina nuova senza lavaggio dell'intercooler e controllo della pressione olio.",
      "Mancata sostituzione dei tubi di lubrificazione (causa primaria di rottura precoce).",
      "Preventivi senza garanzia scritta di almeno 12 mesi sul compressore."
    ],
    faqs: [
      {
        domanda: "Quanto costa sostituire la turbina dell'auto?",
        risposta: "Una sostituzione completa con turbina rigenerata e manodopera costa tra gli 800€ e i 1.300€. Con turbina completamente nuova originale si può arrivare a 1.800€ - 2.500€."
      },
      {
        domanda: "Perché si rompe la turbina?",
        risposta: "Le cause principali sono la scarsa lubrificazione, l'olio motore esausto, la presenza di corpi estranei o lo spegnimento immediato del motore dopo una tirata autostradale."
      },
      {
        domanda: "Conviene una turbina rigenerata?",
        risposta: "Sì, se acquistata da produttori certificati con garanzia, consente di risparmiare fino al 50% ottenendo affidabilità pari al nuovo."
      }
    ]
  },
  {
    slug: "tagliando-completo",
    titolo: "Costo Tagliando Auto Completo: Prezzi Filtri, Olio e Controlli",
    metaDescription: "Qual è il costo di un tagliando auto completo? Prezzi medi per olio motore, filtro olio, aria, abitacolo, carburante e manodopera in officina.",
    keywordPrincipale: "costo tagliando auto completo",
    categoria: "Auto",
    rangePrezzoMedio: "~150 € - 350 €",
    tempoManodopera: "1 - 2 ore",
    vociCosto: [
      { voce: "Olio Motore Sintetico (5L)", prezzoMedio: "50 € - 120 €", nota: "Gradazione specifica approvata dalla casa costruttrice." },
      { voce: "Set Filtri (Olio, Aria, Abitacolo, Carburante)", prezzoMedio: "40 € - 110 €", nota: "Kit completo di filtrazione." },
      { voce: "Controlli di sicurezza e diagnostica OBD", prezzoMedio: "20 € - 50 €", nota: "Verifica livelli, usura e azzeramento spia service." },
      { voce: "Manodopera tagliando", prezzoMedio: "40 € - 90 €", nota: "Sostituzione oli e filtri." }
    ],
    campanelliAllarme: [
      "Addebito di litri d'olio in quantità superiore alla capienza effettiva della coppa motore.",
      "Sostituzione non concordata di componenti extra (es. spazzole tergicristallo o lampadine) a prezzi gonfiati.",
      "Filtri di pessima qualità fatturati come componenti originali."
    ],
    faqs: [
      {
        domanda: "Quanto costa un tagliando auto completo?",
        risposta: "Il prezzo varia solitamente tra i 150€ e i 350€ per utilitarie e berline standard, mentre sale per SUV o auto sportive con oli speciali."
      },
      {
        domanda: "Ogni quanto tempo va fatto il tagliando?",
        risposta: "Ogni 15.000 - 25.000 km o almeno una volta all'anno, anche se non si è raggiunto il chilometraggio limite."
      },
      {
        domanda: "Posso fare il tagliando fuori dalla rete ufficiale senza perdere la garanzia?",
        risposta: "Sì, grazie al Regolamento Monti (UE 461/2010), puoi effettuare i tagliandi presso qualsiasi officina indipendente purché vengano usati ricambi di qualità equivalente e rispettati i piani manutentivi."
      }
    ]
  },
  {
    slug: "batteria-robot-aspirapolvere",
    titolo: "Costo Sostituzione Batteria Robot Aspirapolvere: Prezzi e Ricambi",
    metaDescription: "Quanto costa sostituire la batteria del robot aspirapolvere (Roomba, Roborock, Conga, Ecovacs)? Prezzi celle di ricambio e manodopera.",
    keywordPrincipale: "costo batteria robot aspirapolvere",
    categoria: "Robot",
    rangePrezzoMedio: "~35 € - 90 €",
    tempoManodopera: "20 - 40 minuti",
    vociCosto: [
      { voce: "Batteria Litio-Ione / NiMH ad alta capacità", prezzoMedio: "25 € - 70 €", nota: "Batteria compatibile o originale specifica per il modello." },
      { voce: "Pulizia interna contatti e sensori", prezzoMedio: "10 € - 20 €", nota: "Rimozione polvere residua e verifica contatti di ricarica." },
      { voce: "Manodopera / Installazione", prezzoMedio: "10 € - 30 €", nota: "Molti centri assistenza applicano un forfait minimo." }
    ],
    campanelliAllarme: [
      "Richiesta di riparazioni complete o schede madri quando il robot mostra solo problemi di autonomia.",
      "Prezzi della batteria di ricambio maggiorati del 300% rispetto al valore online.",
      "Mancata garanzia di almeno 6 mesi sulla nuova batteria installata."
    ],
    faqs: [
      {
        domanda: "Quanto costa cambiare la batteria a un robot aspirapolvere?",
        risposta: "Il costo del ricambio e della sostituzione oscilla tra i 35€ e i 90€ in base alla marca (es. iRobot Roomba, Roborock, Xiaomi)."
      },
      {
        domanda: "Come capire se la batteria è da sostituire?",
        risposta: "Se il robot si scarica dopo pochi minuti di pulizia, torna alla base continuamente o non si accende più, la batteria ha esaurito i cicli di carica."
      },
      {
        domanda: "Posso sostituire la batteria da solo?",
        risposta: "Sì, nella maggior parte dei modelli basta svitare 2-4 viti del coperchio inferiore per scollegare la vecchia batteria e inserire quella nuova."
      }
    ]
  }
];

export function getSeoVertical(slug: string): SeoVertical | undefined {
  return SEO_VERTICALS.find((v) => v.slug === slug);
}
