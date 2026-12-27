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
  aggiornatoAl: string;
  intro: string;
  quandoNonServe: string;
  vociCosto: VoceCosto[];
  campanelliAllarme: string[];
  domandeAlMeccanico: string[];
  faqs: FaqItem[];
}

export const SEO_VERTICALS: SeoVertical[] = [
  {
    slug: "rifacimento-frizione",
    titolo: "Costo Rifacimento Frizione Auto: prezzi reali, volano e ore di lavoro",
    metaDescription: "Rifare la frizione costa circa 450–750 € (800–1.400 € con volano bimassa). Scomposizione di ricambi, ore di manodopera e controlli prima di accettare.",
    keywordPrincipale: "costo rifacimento frizione",
    categoria: "Auto",
    rangePrezzoMedio: "~450 – 750 € (solo frizione) · ~800 – 1.400 € (con volano)",
    tempoManodopera: "4 – 7 ore",
    aggiornatoAl: "Dicembre 2026",
    intro:
      "La differenza vera in un preventivo frizione non sta quasi mai nella mano del meccanico, ma nel volano bimassa e nella marca del kit scelto. Prima di confrontare due cifre finali conviene verificare se entrambe includono gli stessi pezzi, lo stesso tempo di smontaggio del cambio e l'IVA.",
    quandoNonServe:
      "Non tutte le auto montano un volano bimassa, e non sempre un bimassa va sostituito d'ufficio. Ha senso farlo solo se ci sono vibrazioni evidenti allo spegnimento, gioco assiale fuori tolleranza o rumori metallici al minimo; su un cambio aperto, il meccanico dovrebbe comunque mostrartelo o spiegarti perché lo consiglia.",
    vociCosto: [
      {
        voce: "Kit frizione completo (disco, spingidisco, cuscinetto o attuatore)",
        prezzoMedio: "180 – 380 €",
        nota: "Varia molto tra marchi aftermarket di primo impianto (es. LuK, Sachs, Valeo) e ricambio originale. L'attuatore idraulico spesso va valutato a parte.",
      },
      {
        voce: "Volano bimassa (solo se presente e usurato)",
        prezzoMedio: "300 – 650 €",
        nota: "Raramente serve sulle piccole benzina aspirate con volano rigido; è invece frequente su diesel e turbo moderni.",
      },
      {
        voce: "Olio cambio e materiali di consumo",
        prezzoMedio: "25 – 50 €",
        nota: "Sostituzione o rabbocco previsto dopo lo smontaggio dei semiassi o del cambio, più bulloneria monouso e sigillante.",
      },
      {
        voce: "Manodopera (stacco e riattacco cambio)",
        prezzoMedio: "200 – 450 €",
        nota: "Dipende dal tempario del modello e dalla tariffa oraria dell'officina (in Italia spesso tra 45 e 75 €/ora IVA inclusa o esclusa: controllalo sempre).",
      },
    ],
    campanelliAllarme: [
      "Preventivo con un'unica voce forfettaria (\"Lavoro frizione\") senza separare kit, volano, olio cambio e ore di lavoro.",
      "Volano bimassa inserito senza specificare se è effettivamente presente sull'auto o in che condizioni è stato verificato.",
      "Marca e codice del kit omessi: tra un kit economico e uno di primo impianto possono esserci oltre 120 € di differenza.",
      "Mancata chiarezza sul cuscinetto reggispinta idraulico (CSC): se perde dopo sei mesi bisogna rismontare l'intero cambio.",
    ],
    domandeAlMeccanico: [
      "La mia versione monta volano bimassa o rigido? Se il bimassa va cambiato, è già stato verificato il gioco?",
      "Che marca di kit frizione montate (es. LuK, Sachs, Valeo o equivalente originale)?",
      "Nel prezzo sono inclusi paraoli, olio del cambio e l'eventuale attuatore idraulico?",
      "Il totale indicato è IVA inclusa o da ivare?",
    ],
    faqs: [
      {
        domanda: "Quanto costa mediamente rifare la frizione in Italia?",
        risposta:
          "Per il solo kit frizione con olio cambio e manodopera, la spesa si colloca di solito tra 450 e 750 € su utilitarie e berline comuni. Quando si sostituisce anche il volano bimassa (comune sui diesel), il conto sale spesso tra 800 e 1.400 €.",
      },
      {
        domanda: "Conviene cambiare comunque il volano bimassa insieme alla frizione?",
        risposta:
          "Dipende da chilometraggio e stato reale del pezzo. Poiché la manodopera per riaprire il cambio costa centinaia di euro, se il bimassa ha già gioco o vibra conviene sostituirlo nello stesso intervento; se invece rientra nelle tolleranze, non è obbligatorio.",
      },
      {
        domanda: "Quanto dura in media una frizione?",
        risposta:
          "Spesso tra 120.000 e 180.000 km, ma lo stile di guida pesa moltissimo: uso frequente in città, partenze in salita e piede appoggiato sul pedale possono ridurne la durata anche sotto gli 80.000 km.",
      },
      {
        domanda: "Posso portare i ricambi comprati online all'officina?",
        risposta:
          "Alcune officine accettano, altre no per motivi di garanzia: se il pezzo risultasse difettoso, la seconda manodopera non è coperta dal meccanico. Chiedi sempre prima e valuta se il risparmio netto compensa il rischio.",
      },
    ],
  },
  {
    slug: "cinghia-distribuzione",
    titolo: "Costo Cinghia di Distribuzione: kit completo, pompa acqua e tempi",
    metaDescription: "Sostituire la cinghia di distribuzione costa circa 350–750 € tutto compreso. Voci di costo reali, quando serve la pompa acqua e cosa chiedere in officina.",
    keywordPrincipale: "costo cinghia distribuzione",
    categoria: "Auto",
    rangePrezzoMedio: "~350 – 750 €",
    tempoManodopera: "3 – 5 ore",
    aggiornatoAl: "Dicembre 2026",
    intro:
      "La distribuzione è un lavoro di prevenzione in cui risparmiare 40 € sui ricambi ha poco senso, ma pagare due volte la stessa manodopera ne ha ancora meno. Per valutare un preventivo serve guardare se include tenditori, galoppini, pompa dell'acqua, liquido refrigerante e cinghia servizi.",
    quandoNonServe:
      "La pompa dell'acqua non va sostituita automaticamente se su quel motore specifico è trascinata dalla cinghia servizi esterna e facilmente accessibile senza toccare la distribuzione. Se invece è mossa dalla cinghia di distribuzione (caso più frequente), sostituirla subito evita di rifare lo stesso smontaggio a distanza di pochi mesi.",
    vociCosto: [
      {
        voce: "Kit distribuzione (cinghia, tenditore, galoppini)",
        prezzoMedio: "100 – 250 €",
        nota: "In linea di massima vanno cambiati tutti i rulli del kit insieme alla cinghia, mai la sola cinghia dentata.",
      },
      {
        voce: "Pompa acqua e liquido refrigerante",
        prezzoMedio: "60 – 140 €",
        nota: "Consigliata quando è azionata dalla distribuzione; il rabbocco o il cambio del liquido va sempre indicato a parte o compreso.",
      },
      {
        voce: "Cinghia servizi / accessori",
        prezzoMedio: "25 – 60 €",
        nota: "Va comunque smontata per accedere al carter distribuzione: se mostra screpolature conviene sostituirla qui.",
      },
      {
        voce: "Manodopera specializzata",
        prezzoMedio: "180 – 350 €",
        nota: "Richiede dime di fasatura specifiche sui motori recenti; sui vani motore compatti o su motori trasversali complessi i tempi salgono.",
      },
    ],
    campanelliAllarme: [
      "Preventivo basso ottenuto togliendo la pompa dell'acqua o sostituendo la sola cinghia senza tenditori.",
      "Assenza della marca del kit (riferimenti comuni di qualità sono Continental, Gates, Dayco, SKF, INA).",
      "Ore di manodopera insolitamente alte su motori 4 cilindri semplici senza spiegare difficoltà specifiche (es. supporti o climatizzatore).",
      "Mancata verifica se il proprio motore monta cinghia a bagno d'olio (richiede tempi, pulizia succhiarola e olio specifico molto diversi).",
    ],
    domandeAlMeccanico: [
      "La pompa dell'acqua su questo motore è mossa dalla distribuzione ed è inclusa nel preventivo?",
      "Sostituite anche la cinghia servizi e il liquido refrigerante?",
      "Che marca di kit distribuzione utilizzate e quale garanzia applicate sul lavoro?",
      "Il mio motore ha cinghia a secco oppure a bagno d'olio (e in quel caso è previsto il controllo della coppa)?",
    ],
    faqs: [
      {
        domanda: "Quanto costa fare la cinghia di distribuzione completa?",
        risposta:
          "Su berline e utilitarie con distribuzione a secco, la spesa completa con kit, pompa acqua, liquido e manodopera varia in genere tra 350 e 750 €. Sui motori con cinghia a bagno d'olio o vani motore molto complessi la cifra può salire sensibilmente.",
      },
      {
        domanda: "Ogni quanto va cambiata la cinghia di distribuzione?",
        risposta:
          "La scadenza dipende sempre dal libretto di manutenzione del singolo motore: valori comuni sono 100.000–150.000 km oppure 5–7 anni, quale delle due soglie arriva prima. L'invecchiamento della gomma vale anche con pochi chilometri percorsi.",
      },
      {
        domanda: "Perché si cambia anche la pompa dell'acqua?",
        risposta:
          "Quando è azionata dalla cinghia di distribuzione, una perdita futura costringerebbe a smontare di nuovo distribuzione e carter, raddoppiando la manodopera. Per il costo relativamente contenuto del ricambio, conviene farla nello stesso intervento.",
      },
      {
        domanda: "La mia auto ha la catena invece della cinghia: cambia tutto?",
        risposta:
          "Sì. La catena di distribuzione non ha la stessa scadenza fissa della cinghia e si controlla o sostituisce in caso di rumorosità a freddo, allungamento o problemi ai tenditori idraulici; i costi di intervento sono di norma più alti.",
      },
    ],
  },
  {
    slug: "dischi-pastiglie-freni",
    titolo: "Costo Dischi e Pastiglie Freni: prezzi per asse e controlli",
    metaDescription: "Sostituire dischi e pastiglie su un asse costa circa 200–500 €. Come distinguere quando bastano le pastiglie, fasce ricambi e verifiche sul preventivo.",
    keywordPrincipale: "costo dischi e pastiglie freni",
    categoria: "Auto",
    rangePrezzoMedio: "~200 – 500 € per asse",
    tempoManodopera: "1,5 – 2,5 ore",
    aggiornatoAl: "Dicembre 2026",
    intro:
      "I freni sono uno degli interventi più facili da confrontare perché le fasce dei ricambi online sono molto trasparenti. La prima domanda da chiarire è sempre se servono davvero anche i dischi oppure solo le pastiglie, e su quale asse (anteriore o posteriore).",
    quandoNonServe:
      "Non è obbligatorio sostituire i dischi ogni volta che si cambiano le pastiglie. Se lo spessore residuo misurato con calibro o micrometro è sopra il limite minimo stampato dal costruttore (e non ci sono rigature profonde, crepature o vibrazioni in frenata), possono bastare le sole pastiglie.",
    vociCosto: [
      {
        voce: "Set pastiglie freno (asse anteriore o posteriore)",
        prezzoMedio: "45 – 110 €",
        nota: "Varia in base alla categoria del veicolo, presenza di sensori di usura e marca (es. Brembo, ATE, Ferodo, Bosch, TRW).",
      },
      {
        voce: "Coppia dischi freno (stesso asse)",
        prezzoMedio: "80 – 220 €",
        nota: "Dischi pieni posteriori costano in genere meno degli autoventilati anteriori di grande diametro.",
      },
      {
        voce: "Liquido freni (eventuale spurgo/sostituzione)",
        prezzoMedio: "15 – 30 €",
        nota: "Il liquido freni è igroscopico: il controllo o la sostituzione periodica ha senso soprattutto ogni 2–3 anni.",
      },
      {
        voce: "Manodopera officina",
        prezzoMedio: "70 – 150 €",
        nota: "Include smontaggio pinza, pulizia sedi, eventuale arretramento pistone elettronico sui freni posteriori e controllo su strada.",
      },
    ],
    campanelliAllarme: [
      "Sostituzione dischi proposta senza indicare lo spessore residuo rilevato rispetto al minimo ammesso.",
      "Prezzi dei ricambi molto distanti dalle fasce tipiche senza specificare marca o codice (i soli ricambi posteriori di una utilitaria raramente superano i 150 € online).",
      "Mancata menzione del sensore usura pastiglie quando l'auto lo prevede, poi fatturato come sorpresa finale.",
      "Preventivo generico \"freni completi\" che non chiarisce se riguarda un solo asse o tutte e quattro le ruote.",
    ],
    domandeAlMeccanico: [
      "Quanto spessore residuo hanno ancora i dischi rispetto al minimo previsto per il modello?",
      "Il preventivo include il sensore di usura (se presente) e la pulizia/lubrificazione delle guide pinza?",
      "Sull'asse posteriore serve la diagnosi per arretrare il freno di stazionamento elettrico?",
      "Che marca di dischi e pastiglie è prevista (pieni o autoventilati)?",
    ],
    faqs: [
      {
        domanda: "Quanto costa cambiare dischi e pastiglie su un asse?",
        risposta:
          "Per un asse completo (coppia dischi, set pastiglie e manodopera), i preventivi più comuni in Italia stanno tra 200 e 500 €. Se si sostituiscono solo le pastiglie, la spesa si riduce di norma attorno a 100–200 €.",
      },
      {
        domanda: "Ogni quanti chilometri si cambiano pastiglie e dischi?",
        risposta:
          "Indicativamente le pastiglie durano 30.000–50.000 km e i dischi il doppio (60.000–100.000 km), ma traffico urbano, peso dell'auto e cambio automatico possono anticipare molto l'usura.",
      },
      {
        domanda: "Ha senso montare ricambi molto economici sui freni?",
        risposta:
          "Risparmiare poche decine di euro su materiale d'attrito non certificato o di qualità scarsa porta spesso a fischi, maggiore usura del disco o spazi d'arresto peggiori. Restare su marchi noti conformi ECE R90 è la scelta più equilibrata.",
      },
      {
        domanda: "I dischi posteriori costano sempre meno degli anteriori?",
        risposta:
          "Spesso sì perché più piccoli, tranne quando integrano il cuscinetto ruota o la pista magnetica ABS (frequente su alcuni modelli francesi): in quel caso il ricambio singolo può costare di più dell'anteriore.",
      },
    ],
  },
  {
    slug: "sostituzione-turbina",
    titolo: "Costo Sostituzione Turbina Auto: rigenerata, nuova e kit obbligatori",
    metaDescription: "Sostituire una turbina costa circa 800–1.800 € con unità rigenerata e kit montaggio (fino a ~2.500 € nuova OEM). Cosa non deve mai mancare nel lavoro.",
    keywordPrincipale: "costo sostituzione turbina",
    categoria: "Auto",
    rangePrezzoMedio: "~800 – 1.800 € (rigenerata) · fino a ~2.500 € (nuova OEM)",
    tempoManodopera: "5 – 8 ore",
    aggiornatoAl: "Dicembre 2026",
    intro:
      "Sul preventivo di un turbocompressore il rischio maggiore non è solo il prezzo iniziale, ma risparmiare sui lavori accessori che causano la rottura della nuova turbina dopo poche centinaia di chilometri. Un buon preventivo include sempre causa del guasto, kit lubrificazione e pulizia circuito.",
    quandoNonServe:
      "Un fischio leggero o un calo di potenza non significano sempre turbina da buttare: un manicotto intercooler crepato, un attuatore pneumatico o un sensore di pressione guasto costano una frazione del turbocompressore. Prima di autorizzare l'ordine, chiedi la diagnosi precisa che conferma il gioco sull'alberino o la perdita d'olio.",
    vociCosto: [
      {
        voce: "Turbocompressore (rigenerato certificato o nuovo)",
        prezzoMedio: "400 – 1.000 €",
        nota: "Una rigenerata con core-assy bilanciato e reso del vecchio corpo costa molto meno della nuova originale (che da sola può superare 1.200 €).",
      },
      {
        voce: "Kit tubi olio, prigionieri e guarnizioni",
        prezzoMedio: "50 – 120 €",
        nota: "Sostituire il tubo di mandata olio evita residui carboniosi che grippano subito la nuova unità.",
      },
      {
        voce: "Pulizia intercooler, condotti e cambio olio/filtro",
        prezzoMedio: "80 – 150 €",
        nota: "Necessaria dopo rotture con trafilamento d'olio o detriti metallici nel circuito di aspirazione.",
      },
      {
        voce: "Manodopera meccanica",
        prezzoMedio: "300 – 600 €",
        nota: "Accesso spesso stretto tra collettore di scarico e paratia; include adescamento olio e verifica pressione.",
      },
    ],
    campanelliAllarme: [
      "Preventivo che cambia il solo turbocompressore senza includere cambio olio/filtro motore e sostituzione tubi lubrificazione.",
      "Mancato lavaggio dell'intercooler quando la vecchia turbina ha sparato olio nell'aspirazione.",
      "Nessuna indicazione scritta sulla durata della garanzia o sul fatto che il pezzo sia nuovo, rigenerato o revisionato.",
      "Sostituzione senza spiegare cosa ha rotto la turbina precedente (scarsa lubrificazione, FAP intasato, sovrapressione).",
    ],
    domandeAlMeccanico: [
      "Avete già escluso perdite sui manicotti, valvola EGR o sensore di pressione prima di confermare la turbina?",
      "Il preventivo include cambio olio motore, filtro olio, guarnizioni e tubo di mandata olio?",
      "L'unità proposta è rigenerata certificata o nuova? Qual è la garanzia scritta in mesi?",
      "È previsto il lavaggio dell'intercooler e il controllo della causa che ha danneggiato la turbina vecchia?",
    ],
    faqs: [
      {
        domanda: "Quanto costa sostituire la turbina di un'auto diesel o turbo benzina?",
        risposta:
          "Con turbina rigenerata certificata, kit montaggio, pulizia e manodopera, il totale si colloca di solito tra 800 e 1.800 € (spesso 800–1.300 € sulle motorizzazioni più diffuse). Con ricambio nuovo originale si può arrivare a 1.800–2.500 €.",
      },
      {
        domanda: "Una turbina rigenerata è affidabile?",
        risposta:
          "Se proviene da un centro attrezzato che bilancia il gruppo rotante su banco e rilascia garanzia scritta (almeno 12 mesi), offre in genere un'affidabilità molto vicina al nuovo con un risparmio sensibile rispetto al listino OEM.",
      },
      {
        domanda: "Perché una turbina nuova può rompersi di nuovo subito?",
        risposta:
          "Nella maggior parte dei casi la colpa non è della turbina ma del contorno non corretto: tubo mandata olio ostruito, morchie in coppa, filtro aria sporco o mancate verifiche della contropressione del filtro antiparticolato.",
      },
      {
        domanda: "Si può circolare con la turbina rotta?",
        risposta:
          "È rischioso: oltre alla perdita di potenza, un passaggio massiccio d'olio in aspirazione sui diesel può provocare l'autocombustione del motore, oppure detriti metallici possono danneggiare motore e catalizzatore.",
      },
    ],
  },
  {
    slug: "tagliando-completo",
    titolo: "Costo Tagliando Auto Completo: olio, filtri, controlli e garanzia",
    metaDescription: "Un tagliando auto completo costa circa 150–370 €. Prezzi medi di olio sintetico, 4 filtri, manodopera e controlli da fare prima di pagare.",
    keywordPrincipale: "costo tagliando auto completo",
    categoria: "Auto",
    rangePrezzoMedio: "~150 – 370 €",
    tempoManodopera: "1 – 2 ore",
    aggiornatoAl: "Dicembre 2026",
    intro:
      "Due preventivi chiamati entrambi \"tagliando completo\" possono differire di oltre 150 € solo perché uno include il filtro carburante e l'olio con specifica esatta della casa, mentre l'altro si ferma a olio e filtro olio. Confronta sempre l'elenco dei quattro filtri e i litri fatturati.",
    quandoNonServe:
      "Spesso non serve sostituire tutti i filtri a ogni singolo tagliando annuale: il filtro aria e quello carburante seguono scadenze proprie sul libretto di manutenzione (spesso ogni 2 tagliandi o 30.000–60.000 km), mentre additivi di pulizia iniettori o lavaggi motore proposti di default vanno valutati solo se c'è un sintomo reale.",
    vociCosto: [
      {
        voce: "Olio motore sintetico (4 – 5 L, specifica costruttore)",
        prezzoMedio: "50 – 120 €",
        nota: "Le specifiche recenti (es. low-SAPS per motori con filtro antiparticolato o oli dedicati alle cinghie a bagno d'olio) incidono molto sul prezzo al litro.",
      },
      {
        voce: "Set filtri (olio, aria, abitacolo, carburante)",
        prezzoMedio: "40 – 110 €",
        nota: "Il filtro gasolio con riscaldatore o sensore acqua può da solo valere metà dell'importo rispetto a un semplice filtro benzina.",
      },
      {
        voce: "Controlli di sicurezza e diagnosi OBD",
        prezzoMedio: "20 – 50 €",
        nota: "Verifica spessori freni, pneumatici, batteria, livelli liquidi e azzeramento spia service.",
      },
      {
        voce: "Manodopera tagliando e smaltimento olio",
        prezzoMedio: "40 – 90 €",
        nota: "Include il piccolo contributo per smaltimento filtri e olio esausto, più la registrazione sul libretto tagliandi.",
      },
    ],
    campanelliAllarme: [
      "Litri d'olio fatturati superiori alla capacità della coppa motore dichiarata dal costruttore (spesso arrotondati per eccesso a 5–6 L senza spiegazione).",
      "Assenza della specifica esatta dell'olio (es. 0W-20, 5W-30 e norma ACEA/costruttore): essenziale per la durata di DPF e turbina.",
      "Voci aggiuntive non richieste prima (additivi carburante, igienizzazione abitacolo, spazzole tergicristallo o lampadine).",
      "Prezzi esagerati sul filtro abitacolo, che su molte auto richiede pochi minuti di montaggio.",
    ],
    domandeAlMeccanico: [
      "Quali filtri sono esattamente compresi (olio, aria, abitacolo, carburante) e servono tutti a questo chilometraggio?",
      "Che specifica di olio utilizzate e quanti litri prevede esattamente il mio motore?",
      "Il contributo di smaltimento e l'azzeramento del service sono già nel totale?",
      "Mi chiamate prima di eseguire eventuali extra come freni, batteria o spazzole?",
    ],
    faqs: [
      {
        domanda: "Quanto costa un tagliando auto completo in Italia?",
        risposta:
          "Su utilitarie e berline comuni il prezzo medio di un tagliando completo (olio e 4 filtri) si colloca tra 150 e 370 €. Su SUV, ibride/plug-in o modelli premium con oli specialistici e manodopera ufficiale i listini salgono spesso oltre i 400 €.",
      },
      {
        domanda: "Posso fare il tagliando da un meccanico indipendente senza perdere la garanzia?",
        risposta:
          "Sì: il Regolamento UE n. 461/2010 (noto come Regolamento Monti) tutela il diritto a eseguire la manutenzione ordinaria fuori dalla rete ufficiale, a patto che vengano rispettate scadenze e procedure della casa, utilizzati ricambi di qualità equivalente e conservata fattura dettagliata.",
      },
      {
        domanda: "Ogni quanto va fatto il tagliando se uso poco l'auto?",
        risposta:
          "Molti costruttori indicano una scadenza doppia: 15.000–25.000 km oppure ogni 12 mesi (24 su alcuni piani long-life), perché l'olio si degrada anche con il tempo e la condensa dei tragitti brevi.",
      },
      {
        domanda: "Conviene accettare additivi per pulizia motore o iniettori?",
        risposta:
          "Nella normale manutenzione preventiva di un motore che gira bene spesso non sono indispensabili; possono avere senso solo in presenza di sintomi specifici o su motori diesel usati quasi esclusivamente in città.",
      },
    ],
  },
  {
    slug: "batteria-robot-aspirapolvere",
    titolo: "Costo Batteria Robot Aspirapolvere: ricambio fai-da-te o assistenza",
    metaDescription: "Cambiare la batteria di un robot aspirapolvere costa circa 25–70 € fai-da-te e 45–120 € in assistenza. Come capire se il guasto è davvero la batteria.",
    keywordPrincipale: "costo batteria robot aspirapolvere",
    categoria: "Robot",
    rangePrezzoMedio: "~25 – 70 € (fai-da-te) · ~45 – 120 € (centro assistenza)",
    tempoManodopera: "20 – 40 minuti",
    aggiornatoAl: "Dicembre 2026",
    intro:
      "Prima di pagare un intervento di laboratorio o cambiare l'intero robot, verifica due cose semplici: se la batteria è accessibile svitando il coperchio inferiore e se la colpa è davvero delle celle oppure dei contatti di ricarica sporchi sulla base.",
    quandoNonServe:
      "Se il robot non si ricarica affatto o si ferma dopo due minuti con errore di carica, controlla prima i piedini metallici sulla base e sotto il robot (basta un panno asciutto o un po' di alcol isopropilico a spina staccata). A volte basta questo per risolvere senza comprare alcuna batteria.",
    vociCosto: [
      {
        voce: "Pacco batteria litio-ione o NiMH specifico",
        prezzoMedio: "25 – 70 €",
        nota: "Il prezzo varia tra compatibile di qualità (verificare voltaggio, capacità in mAh e connettore esatto) e ricambio originale del produttore.",
      },
      {
        voce: "Pulizia contatti, sensori e vano ruote",
        prezzoMedio: "10 – 20 €",
        nota: "Molti centri includono questa operazione nel forfait minimo di diagnosi.",
      },
      {
        voce: "Manodopera installazione in assistenza",
        prezzoMedio: "10 – 30 €",
        nota: "Su Roomba, Roborock e molti Xiaomi il montaggio richiede 10–15 minuti; sui modelli con scocca sigillata il tempo può aumentare.",
      },
    ],
    campanelliAllarme: [
      "Proposta di sostituire la scheda madre quando il solo sintomo è un calo progressivo dell'autonomia dopo 2–3 anni.",
      "Ricambio quotato oltre il doppio del prezzo tipico senza specificare se si tratta di pacco originale del produttore.",
      "Assenza di garanzia scritta sulla batteria nuova (molti laboratori e venditori seri offrono almeno 6–12 mesi).",
      "Mancato controllo preventivo della base di ricarica e dell'alimentatore.",
    ],
    domandeAlMeccanico: [
      "Avete già escluso un problema della base di ricarica o dell'alimentatore?",
      "La batteria proposta è originale o compatibile? Quali sono voltaggio, capacità (mAh) e mesi di garanzia?",
      "La manodopera e la pulizia dei contatti sono già comprese nel forfait indicato?",
      "Se poi il guasto non fosse la batteria, addebitate comunque una quota di diagnosi?",
    ],
    faqs: [
      {
        domanda: "Quanto costa cambiare la batteria di un robot aspirapolvere?",
        risposta:
          "Acquistando il pacco batteria e montandolo da soli si spende di solito tra 25 e 70 €. Rivolgendosi a un centro assistenza con pulizia e installazione, il conto tipico sale tra 45 e 120 € in base a marca e modello.",
      },
      {
        domanda: "Posso sostituire la batteria da solo?",
        risposta:
          "Sulla maggior parte dei modelli (inclusi molti Roomba, Roborock, Ecovacs e Xiaomi) basta rimuovere 2–4 viti del coperchio inferiore, scollegare il connettore senza tirare i fili e inserire il nuovo pacco. Controlla prima lo schema del tuo modello esatto.",
      },
      {
        domanda: "Come riconoscere una batteria compatibile sicura?",
        risposta:
          "Verifica corrispondenza esatta di tensione (V), forma del connettore, presenza di circuito di protezione (BMS) sulle celle al litio e garanzie del venditore. Diffida di capacità dichiarate enormemente superiori all'originale a prezzi stracciati.",
      },
      {
        domanda: "Quando non conviene più riparare il robot?",
        risposta:
          "Se la riparazione supera circa metà del valore attuale di un modello nuovo equivalente — e il robot mostra già altri guasti (ruote, LiDAR, motore aspirazione) — spesso conviene fermarsi; per la sola batteria invece quasi sempre conviene sostituirla.",
      },
    ],
  },
  {
    slug: "sostituzione-ammortizzatori",
    titolo: "Costo Sostituzione Ammortizzatori Auto: prezzi anteriori, posteriori e manodopera",
    metaDescription: "Cambiare gli ammortizzatori costa circa 250-550 € a coppia (500-950 € tutti e 4). Fasce di prezzo ricambi, tamponi, convergenza e controlli sul preventivo.",
    keywordPrincipale: "costo sostituzione ammortizzatori",
    categoria: "Auto",
    rangePrezzoMedio: "~250 - 550 € (a coppia) · ~500 - 950 € (tutti e 4)",
    tempoManodopera: "2 - 4 ore",
    aggiornatoAl: "Dicembre 2026",
    intro: "Gli ammortizzatori vanno sempre sostituiti a coppie sullo stesso asse per mantenere stabile la frenata. Nel preventivo controlla sempre se sono inclusi i tamponi parapolvere, i supporti superiori (cuscinetti) e la convergenza finale.",
    quandoNonServe: "Se l'auto fa solo un rumore secco sulle buche ma non rimbalza, spesso il problema sono le biellette della barra stabilizzatrice o i silent-block (spesa molto inferiore) e non gli ammortizzatori scarichi.",
    vociCosto: [
      { voce: "Coppia ammortizzatori anteriori (es. Sachs, Bilstein, KYB, Monroe)", prezzoMedio: "130 - 280 €", nota: "Prezzo per auto compatte e medie; più alto per SUV o elettronici" },
      { voce: "Kit tamponi parapolvere + supporti superiori", prezzoMedio: "40 - 95 €", nota: "Consigliato cambiarli insieme per non pagare due volte la manodopera" },
      { voce: "Manodopera smontaggio, compressione molle e montaggio", prezzoMedio: "90 - 180 €", nota: "2 - 3 ore a seconda dell'accesso ai duomi" },
      { voce: "Convergenza / assetto ruote", prezzoMedio: "35 - 60 €", nota: "Sempre consigliata dopo aver toccato le sospensioni anteriori" },
    ],
    campanelliAllarme: [
      "Preventivo senza indicazione della marca degli ammortizzatori proposti",
      "Sostituzione di un solo ammortizzatore invece della coppia sullo stesso asse",
      "Voce 'kit fissaggio/materiale di consumo' generica oltre i 40 € senza dettaglio",
    ],
    domandeAlMeccanico: [
      "Che marca di ammortizzatori monterete (Sachs, KYB, Bilstein, originali)?",
      "La convergenza finale è già compresa nel totale o va fatta a parte?",
      "I tamponi parapolvere e i cuscinetti superiori sono inclusi nel preventivo?",
    ],
    faqs: [
      { domanda: "Quanto costa cambiare tutti e 4 gli ammortizzatori?", risposta: "Su una utilitaria o berlina media si spendono in media tra 500 € e 950 € tutto compreso (ricambi di marca, tamponi, manodopera e convergenza). Su SUV o auto con sospensioni attive il costo sale sensibilmente." },
      { domanda: "È obbligatorio fare la convergenza dopo aver cambiato gli ammortizzatori?", risposta: "Sì, soprattutto sugli anteriori: smontare il montante altera leggermente gli angoli e rischi di consumare male le gomme in poche migliaia di chilometri." },
    ],
  },
  {
    slug: "sostituzione-volano-bimassa",
    titolo: "Costo Volano Bimassa Auto: prezzi reali, kit frizione e ore di lavoro",
    metaDescription: "Sostituire il volano bimassa costa circa 750-1.450 € insieme al kit frizione. Quando serve davvero cambiarlo, prezzi ricambi LuK/Sachs/Valeo e manodopera.",
    keywordPrincipale: "costo volano bimassa",
    categoria: "Auto",
    rangePrezzoMedio: "~750 - 1.450 € (kit volano + frizione completo)",
    tempoManodopera: "4,5 - 7 ore",
    aggiornatoAl: "Dicembre 2026",
    intro: "Il volano bimassa assorbe le vibrazioni del motore (soprattutto sui diesel e turbo benzina). Siccome per raggiungerlo bisogna tirare giù il cambio, nel 95% dei casi si sostituisce insieme al kit frizione completo.",
    quandoNonServe: "Non va cambiato a prescindere se non ci sono vibrazioni allo spegnimento, battiti metallici al minimo o gioco eccessivo misurato a cambio smontato.",
    vociCosto: [
      { voce: "Kit completo volano bimassa + frizione + cuscinetto (LuK / Sachs / Valeo)", prezzoMedio: "420 - 850 €", nota: "Il solo volano incide spesso per 300-550 €" },
      { voce: "Manodopera stacco/riattacco cambio e centraggio", prezzoMedio: "240 - 450 €", nota: "4,5 - 7 ore; leggermente di più su 4x4 o cambi automatici" },
      { voce: "Olio cambio e bulloni volano nuovi", prezzoMedio: "40 - 90 €", nota: "I bulloni del volano vanno sempre sostituiti perché a snervamento" },
    ],
    campanelliAllarme: [
      "Prezzo del kit volano + frizione oltre il doppio del listino online senza giustificazione (es. ricambio casa madre)",
      "Mancata sostituzione del cuscinetto reggispinta idraulico con cambio già aperto",
      "Proposta di conversione a volano monomassa senza spiegare le possibili vibrazioni",
    ],
    domandeAlMeccanico: [
      "Il preventivo include il kit completo 4 pezzi (volano, disco, spingidisco, cuscinetto)?",
      "Sostituirete anche i bulloni del volano e l'olio del cambio?",
      "Il ricambio è aftermarket di primo impianto (LuK, Sachs, Valeo) o originale?",
    ],
    faqs: [
      { domanda: "Posso cambiare solo la frizione senza cambiare il volano bimassa?", risposta: "Solo se il meccanico, a cambio smontato, verifica che il volano rientra nelle tolleranze di gioco della casa. Se ha già oltre 150.000 km o vibra, conviene cambiarlo subito per non ripagare 5 ore di manodopera pochi mesi dopo." },
      { domanda: "Quanto dura mediamente un volano bimassa?", risposta: "In genere tra 130.000 e 220.000 km, ma la guida molto urbana a bassi giri o le ripartenze brusche ne accorciano la durata." },
    ],
  },
  {
    slug: "sostituzione-alternatore",
    titolo: "Costo Sostituzione Alternatore Auto: prezzi nuovo, rigenerato e manodopera",
    metaDescription: "Cambiare l'alternatore costa circa 280-650 € (meno se rigenerato). Confronto prezzi Bosch/Valeo, cinghia servizi e tempi di lavoro in officina.",
    keywordPrincipale: "costo sostituzione alternatore",
    categoria: "Auto",
    rangePrezzoMedio: "~280 - 650 € (rigenerato o nuovo di marca)",
    tempoManodopera: "1,5 - 3,5 ore",
    aggiornatoAl: "Dicembre 2026",
    intro: "Quando si accende la spia rossa della batteria in marcia, spesso il colpevole è l'alternatore che non ricarica più. La differenza di prezzo sul preventivo dipende quasi tutta dalla scelta tra ricambio rigenerato garantito e nuovo.",
    quandoNonServe: "Prima di cambiare tutto l'alternatore, fai controllare lo stato della batteria, della cinghia servizi e della puleggia ruota libera: se è bloccata solo la puleggia o il regolatore di tensione, la spesa scende drasticamente.",
    vociCosto: [
      { voce: "Alternatore nuovo o rigenerato (Bosch, Valeo, Denso)", prezzoMedio: "160 - 420 €", nota: "I modelli con sistema Start&Stop o raffreddati a liquido costano di più" },
      { voce: "Cinghia servizi (se usurata)", prezzoMedio: "25 - 55 €", nota: "Va comunque smontata per estrarre l'alternatore" },
      { voce: "Manodopera e test carica impianto", prezzoMedio: "80 - 190 €", nota: "Da 1,5 ore sui vani spaziosi fino a 3,5 ore dove va smontato il muso" },
    ],
    campanelliAllarme: [
      "Alternatore rigenerato venduto al prezzo di uno nuovo di primo impianto",
      "Nessun test di carica/batteria menzionato prima della sostituzione",
      "Garanzia sul ricambio non chiarita (per legge almeno 24 mesi sul nuovo, 12-24 sul rigenerato)",
    ],
    domandeAlMeccanico: [
      "L'alternatore in preventivo è nuovo o rigenerato con reso del vecchio?",
      "Avete già verificato che non sia solo la puleggia o la cinghia servizi?",
      "La batteria attuale ha retto lo scaricamento o va sostituita anche quella?",
    ],
    faqs: [
      { domanda: "Conviene un alternatore rigenerato?", risposta: "Sì, se rigenerato da produttori seri (Bosch eXchange, Valeo, Hella) con garanzia: costa il 25-40% in meno del nuovo e offre un'affidabilità equivalente." },
      { domanda: "Quanto tempo serve per cambiare un alternatore?", risposta: "In media tra 1,5 e 3 ore di lavoro, a seconda di quanto è accessibile nel vano motore." },
    ],
  },
  {
    slug: "sostituzione-batteria-auto",
    titolo: "Costo Sostituzione Batteria Auto: prezzi standard, EFB, AGM e codifica",
    metaDescription: "Cambiare la batteria auto costa 90-170 € (standard) o 170-320 € (Start&Stop EFB/AGM con codifica). Scopri se il preventivo dell'officina è onesto.",
    keywordPrincipale: "costo sostituzione batteria auto",
    categoria: "Auto",
    rangePrezzoMedio: "~90 - 170 € (standard) · ~170 - 320 € (Start&Stop AGM)",
    tempoManodopera: "20 - 45 minuti",
    aggiornatoAl: "Dicembre 2026",
    intro: "Il prezzo della batteria cambia radicalmente tra una classica al piombo e una AGM per auto con Start&Stop. Sulle auto moderne va considerata anche la codifica BMS in centralina per evitare che l'auto continui a caricarla come se fosse vecchia.",
    quandoNonServe: "Se la batteria si è scaricata per una luce dimenticata accesa ma ha meno di 2-3 anni, spesso basta una ricarica lenta e un test con strumento professionale prima di comprarne una nuova.",
    vociCosto: [
      { voce: "Batteria standard 45-74 Ah (Varta, Bosch, Exide, Fiamm)", prezzoMedio: "75 - 140 €", nota: "Per auto senza Start&Stop" },
      { voce: "Batteria Start&Stop EFB o AGM 60-95 Ah", prezzoMedio: "140 - 270 €", nota: "Obbligatoria se l'auto monta AGM di serie" },
      { voce: "Installazione, mantenimento memorie e codifica BMS", prezzoMedio: "20 - 50 €", nota: "Smaltimento vecchia batteria incluso per legge" },
    ],
    campanelliAllarme: [
      "Batteria standard montata su un'auto che richiede EFB o AGM (durerà pochissimi mesi)",
      "Manodopera superiore a 60 € per una batteria posizionata nel vano motore accessibile",
      "Addebito extra per smaltimento della batteria esausta",
    ],
    domandeAlMeccanico: [
      "È una batteria AGM o EFB esattamente come quella prevista dalla casa?",
      "È inclusa la registrazione/codifica della batteria in centralina?",
      "Quanti mesi di garanzia ha la batteria proposta?",
    ],
    faqs: [
      { domanda: "Perché le batterie Start&Stop costano quasi il doppio?", risposta: "Le batterie EFB e soprattutto AGM hanno piastre rinforzate e fibra di vetro assorbente per reggere migliaia di riavvii e la frenata rigenerativa." },
      { domanda: "Serve sempre la codifica quando si cambia la batteria?", risposta: "Sulle auto con sensore IBS/BMS sul polo negativo sì: informa l'alternatore che la batteria è nuova e ne prolunga la vita." },
    ],
  },
  {
    slug: "sostituzione-iniettori",
    titolo: "Costo Sostituzione o Revisione Iniettori Auto: diesel, benzina e codifica",
    metaDescription: "Revisionare o cambiare gli iniettori costa 180-450 € l'uno (800-1.900 € tutti e 4). Confronto tra nuovi, rigenerati, pulizia ultrasuoni e manodopera.",
    keywordPrincipale: "costo sostituzione iniettori",
    categoria: "Auto",
    rangePrezzoMedio: "~180 - 450 € (singolo) · ~800 - 1.900 € (tutti e 4)",
    tempoManodopera: "2 - 5 ore",
    aggiornatoAl: "Dicembre 2026",
    intro: "Gli iniettori (soprattutto sui diesel common-rail) sono tra i ricambi più costosi. Prima di sostituirli tutti e 4 nuovi, vale quasi sempre la pena valutare la revisione al banco da un pompista o gli iniettori rigenerati certificati.",
    quandoNonServe: "Se il motore gira leggermente irregolare ma non ci sono errori gravi in diagnosi, a volte basta cambiare il filtro gasolio e fare una pulizia professionale o sostituire solo l'iniettore fuori tolleranza.",
    vociCosto: [
      { voce: "Iniettore revisionato/rigenerato con certificato banco prova", prezzoMedio: "140 - 280 € cad.", nota: "Ottimo compromesso qualità/prezzo" },
      { voce: "Iniettore nuovo (Bosch, Delphi, Continental/VDO, Denso)", prezzoMedio: "260 - 500 € cad.", nota: "Richiede codifica IMA in centralina" },
      { voce: "Rondelle parafiamma, guarnizioni, manodopera e codifica", prezzoMedio: "140 - 300 €", nota: "Più tempo se gli iniettori sono bloccati/inchiodati nella testata" },
    ],
    campanelliAllarme: [
      "Sostituzione di tutti e 4 gli iniettori senza stampata della diagnosi o prova al banco",
      "Mancata sostituzione delle rondelle parafiamma in rame (causano sfiatamento e morchia)",
      "Assenza di codifica in centralina dopo il montaggio sui diesel moderni",
    ],
    domandeAlMeccanico: [
      "Sono guasti tutti e 4 o si può intervenire solo su quello fuori tolleranza?",
      "Avete valutato gli iniettori revisionati al banco con garanzia rispetto ai nuovi?",
      "Nel preventivo sono incluse le rondelle parafiamma, il filtro carburante e la codifica?",
    ],
    faqs: [
      { domanda: "Meglio revisionare gli iniettori o comprarli nuovi?", risposta: "Sui diesel common-rail la revisione presso un centro specializzato (o l'acquisto di rigenerati Bosch/Delphi) permette di risparmiare il 35-50% con risultati affidabili." },
      { domanda: "Quanto costa la sola pulizia degli iniettori?", risposta: "Una pulizia professionale smontata a ultrasuoni costa in media 120 - 220 € per 4 iniettori, esclusa la manodopera di smontaggio." },
    ],
  },
  {
    slug: "sostituzione-motorino-avviamento",
    titolo: "Costo Sostituzione Motorino di Avviamento Auto: ricambio e manodopera",
    metaDescription: "Cambiare il motorino di avviamento costa circa 220-520 € tutto compreso. Prezzi ricambio nuovo o rigenerato, tempi di lavoro e controlli preliminari.",
    keywordPrincipale: "costo motorino di avviamento",
    categoria: "Auto",
    rangePrezzoMedio: "~220 - 520 € (tutto compreso)",
    tempoManodopera: "1,5 - 3 ore",
    aggiornatoAl: "Dicembre 2026",
    intro: "Se girando la chiave senti solo un 'clack' secco ma batteria e luci sono forti, il motorino di avviamento è il primo sospettato. È un intervento lineare dove il costo varia soprattutto in base alla posizione del motorino nel vano motore.",
    quandoNonServe: "Prima di sostituirlo, va sempre testata la batteria sotto carico e controllato il cavo di massa del motore: una massa ossidata simula esattamente un motorino guasto.",
    vociCosto: [
      { voce: "Motorino di avviamento nuovo o rigenerato (Bosch, Valeo, Denso)", prezzoMedio: "120 - 320 €", nota: "I modelli per auto Start&Stop rinforzati costano di più" },
      { voce: "Manodopera smontaggio e rimontaggio", prezzoMedio: "80 - 180 €", nota: "1,5 - 3 ore a seconda dell'accessibilità" },
    ],
    campanelliAllarme: [
      "Nessun test della batteria e della massa prima di ordinare il motorino",
      "Ricambio rigenerato fatturato a prezzo di listino del nuovo originale",
    ],
    domandeAlMeccanico: [
      "Avete già verificato che batteria e cavo di massa non siano la causa del mancato avvio?",
      "Il motorino in preventivo è nuovo o rigenerato con reso?",
    ],
    faqs: [
      { domanda: "Quanto costa cambiare il motorino di avviamento di un'utilitaria?", risposta: "Su auto diffuse come Panda, Punto, Clio o Fiesta si spendono in media 220 - 380 € tra ricambio di marca e manodopera." },
    ],
  },
  {
    slug: "ricarica-aria-condizionata-auto",
    titolo: "Costo Ricarica Aria Condizionata Auto: gas R134a vs R1234yf e perdite",
    metaDescription: "Ricaricare il clima auto costa 50-90 € (gas R134a) o 140-260 € (nuovo gas R1234yf). Scopri perché il prezzo cambia e quando serve il tracciante.",
    keywordPrincipale: "costo ricarica aria condizionata auto",
    categoria: "Auto",
    rangePrezzoMedio: "~50 - 90 € (R134a) · ~140 - 260 € (R1234yf)",
    tempoManodopera: "45 - 60 minuti",
    aggiornatoAl: "Dicembre 2026",
    intro: "Il prezzo della ricarica clima oggi dipende quasi esclusivamente dal tipo di gas montato sull'auto: le auto più datate usano il gas R134a (economico), mentre quasi tutte le auto omologate dal 2017 in poi usano l'ecologico R1234yf, che costa molto di più al chilo.",
    quandoNonServe: "Se il clima si è scaricato completamente in poche settimane, fare una ricarica 'al buio' senza test di tenuta e tracciante UV significa buttare i soldi del gas.",
    vociCosto: [
      { voce: "Ricarica completa con gas R134a + vuoto impianto", prezzoMedio: "50 - 90 €", nota: "Include recupero vecchio gas, vuoto e olio compressore" },
      { voce: "Ricarica completa con gas R1234yf + vuoto impianto", prezzoMedio: "140 - 260 €", nota: "Il prezzo varia in base ai grammi effettivamente mancanti" },
      { voce: "Inserimento tracciante UV / ricerca perdite con azoto", prezzoMedio: "20 - 50 €", nota: "Fondamentale se l'impianto era completamente vuoto" },
    ],
    campanelliAllarme: [
      "Prezzo fisso altissimo senza distinguere tra gas R134a e R1234yf",
      "Ricarica fatta su impianto totalmente scarico senza verificare perdite dal condensatore",
    ],
    domandeAlMeccanico: [
      "Quale tipo di gas usa la mia auto (R134a o R1234yf)?",
      "Fate prima la prova di tenuta del vuoto e mettete il tracciante UV?",
    ],
    faqs: [
      { domanda: "Perché la ricarica col gas R1234yf costa così tanto?", risposta: "Il gas R1234yf ha un costo all'ingrosso molto superiore al vecchio R134a e richiede stazioni di ricarica dedicate. Se mancano solo pochi grammi, alcune officine fanno pagare a peso invece che a forfait." },
    ],
  },
  {
    slug: "sostituzione-radiatore-auto",
    titolo: "Costo Sostituzione Radiatore Auto: prezzi ricambio, liquido e manodopera",
    metaDescription: "Cambiare il radiatore acqua costa circa 280-650 € tutto compreso. Prezzi ricambi Nissens/Valeo/Mahle, liquido refrigerante, spurgo e ore di lavoro.",
    keywordPrincipale: "costo sostituzione radiatore auto",
    categoria: "Auto",
    rangePrezzoMedio: "~280 - 650 € (tutto compreso)",
    tempoManodopera: "2 - 4,5 ore",
    aggiornatoAl: "Dicembre 2026",
    intro: "Una perdita dal radiatore acqua va sistemata subito per evitare di surriscaldare il motore e bruciare la guarnizione della testata. Il costo varia in base a quanto va smontato del paraurti anteriore.",
    quandoNonServe: "Se trovi liquido a terra, fai prima mettere l'impianto in pressione: spesso perde solo un manicotto, la vaschetta di espansione o il termostato (spesa tra 60 e 150 €).",
    vociCosto: [
      { voce: "Radiatore motore (Nissens, Valeo, Mahle, NRF)", prezzoMedio: "110 - 280 €", nota: "Ricambi di ottima qualità equivalente all'originale" },
      { voce: "Liquido refrigerante specifico + spurgo impianto", prezzoMedio: "25 - 50 €", nota: "Usare sempre la specifica colore/formula prevista dalla casa" },
      { voce: "Manodopera smontaggio frontale e montaggio", prezzoMedio: "120 - 280 €", nota: "2 - 4,5 ore a seconda dell'auto" },
    ],
    campanelliAllarme: [
      "Mancata prova in pressione dell'impianto prima di cambiare il radiatore",
      "Riempimento con acqua di rubinetto o liquido generico invece del refrigerante corretto",
    ],
    domandeAlMeccanico: [
      "Avete messo l'impianto in pressione per confermare che perde il radiatore e non un manicotto?",
      "Il liquido refrigerante nuovo e lo spurgo sono già inclusi nel preventivo?",
    ],
    faqs: [
      { domanda: "Posso usare un turafalle invece di cambiare il radiatore?", risposta: "È solo una soluzione di emergenza temporanea: i turafalle possono intasare il radiatorino del riscaldamento abitacolo e la valvola termostatica, creando danni più cari." },
    ],
  },
  {
    slug: "sostituzione-guarnizione-testata",
    titolo: "Costo Guarnizione Testata Auto: prezzi reali, rettifica, distribuzione e lavoro",
    metaDescription: "Rifare la guarnizione della testata costa circa 800-1.800 € (anche di più su diesel/SUV). Scomposizione di rettifica, serie smeriglio, distribuzione e manodopera.",
    keywordPrincipale: "costo guarnizione testata",
    categoria: "Auto",
    rangePrezzoMedio: "~800 - 1.800 € (a seconda del motore)",
    tempoManodopera: "8 - 16 ore",
    aggiornatoAl: "Dicembre 2026",
    intro: "Rifare la guarnizione della testata è un lavoro importante dove la manodopera e la rettifica pesano molto più del costo della sola guarnizione. Un preventivo serio elenca sempre la rettifica/prova idraulica, i bulloni nuovi, l'olio, il liquido e la cinghia di distribuzione.",
    quandoNonServe: "Prima di aprire il motore, pretendi il test chimico CO2 nella vaschetta refrigerante e la prova di compressione: una perdita di liquido o fumo bianco possono dipendere anche da uno scambiatore EGR o olio.",
    vociCosto: [
      { voce: "Kit serie smeriglio + guarnizione testata + bulloni nuovi", prezzoMedio: "140 - 350 €", nota: "I bulloni testata vanno sempre sostituiti" },
      { voce: "Rettifica piano testata e prova idraulica in rettifica", prezzoMedio: "150 - 350 €", nota: "Indispensabile per verificare che la testata non sia crepata" },
      { voce: "Kit distribuzione, olio motore, filtro e refrigerante", prezzoMedio: "180 - 380 €", nota: "La cinghia va comunque smontata" },
      { voce: "Manodopera smontaggio, pulizia, rimontaggio e messa in fase", prezzoMedio: "400 - 850 €", nota: "8 - 16 ore di lavoro specializzato" },
    ],
    campanelliAllarme: [
      "Preventivo 'a corpo' senza separare rettifica, ricambi e ore di manodopera",
      "Rifacimento guarnizione senza spianatura/controllo in rettifica (rischio di rifare il lavoro dopo pochi mesi)",
      "Nessun test CO2 effettuato prima di diagnosticare la testata bruciata",
    ],
    domandeAlMeccanico: [
      "Avete già eseguito il test CO2 nella vaschetta per essere certi che sia la testata?",
      "Nel preventivo sono incluse la rettifica/prova idraulica e la sostituzione dei bulloni?",
      "Conviene fare anche la cinghia di distribuzione e la pompa acqua visto che il motore è aperto?",
    ],
    faqs: [
      { domanda: "Conviene rifare la guarnizione della testata su un'auto vecchia?", risposta: "Dipende dal valore dell'auto e dalle condizioni generali: se il preventivo supera 1.200-1.500 € su un'auto con oltre 250.000 km e altri lavori imminenti, conviene confrontare la spesa con il valore residuo del veicolo." },
    ],
  },
  {
    slug: "costo-manodopera-meccanico",
    titolo: "Costo Manodopera Meccanico all'Ora in Italia: tariffe reali 2026 e tempari",
    metaDescription: "Quanto costa un meccanico all'ora in Italia? Da 40-60 €/ora (officine indipendenti) fino a 75-110 €/ora (concessionarie ufficiali). Come verificare le ore in preventivo.",
    keywordPrincipale: "costo manodopera meccanico all ora",
    categoria: "Auto",
    rangePrezzoMedio: "40 - 60 €/ora (indipendente) · 75 - 110 €/ora (ufficiale)",
    tempoManodopera: "Secondo tempario casa madre",
    aggiornatoAl: "Dicembre 2026",
    intro: "Capire se la manodopera sul preventivo è onesta richiede due controlli: la tariffa oraria applicata (che varia molto tra Nord, Centro, Sud e tra officina generica e concessionaria ufficiale) e il numero di ore addebitate rispetto al tempario ufficiale.",
    quandoNonServe: "Non fissarti solo sulla tariffa oraria più bassa: un'officina a 45 €/ora che ti mette 6 ore per un lavoro da 3 ore ti costa più di un'officina a 60 €/ora che applica correttamente il tempario.",
    vociCosto: [
      { voce: "Officina generica / indipendente (Sud e provincia)", prezzoMedio: "35 - 50 €/ora + IVA", nota: "Tariffe medie su interventi meccanici standard" },
      { voce: "Officina generica / indipendente (Nord e grandi città)", prezzoMedio: "45 - 65 €/ora + IVA", nota: "Include attrezzatura diagnosi multimarca" },
      { voce: "Officina autorizzata / Concessionaria ufficiale", prezzoMedio: "75 - 110 €/ora + IVA", nota: "Fino a 120-140 €/ora su marchi premium o elettriche/ibride" },
    ],
    campanelliAllarme: [
      "Voce 'Manodopera a forfait' molto alta senza indicare né il numero di ore né la tariffa oraria",
      "Ore addebitate doppie quando due lavori condividono lo stesso smontaggio (es. frizione + volano)",
      "Diagnosi elettronica fatturata a 80-100 € anche quando il lavoro viene poi eseguito nella stessa officina",
    ],
    domandeAlMeccanico: [
      "Qual è la vostra tariffa oraria e quante ore da tempario sono previste per questo intervento?",
      "I prezzi indicati nel preventivo sono già IVA inclusa o esclusa?",
      "Facendo insieme questi due lavori, le ore di smontaggio in comune vengono scalate?",
    ],
    faqs: [
      { domanda: "Il meccanico deve esporre la tariffa oraria?", risposta: "Sì, per trasparenza verso il consumatore la tariffa oraria della manodopera dovrebbe essere chiaramente esposta in officina e indicata in modo leggibile su preventivo e fattura." },
      { domanda: "Cos'è il tempario ufficiale?", risposta: "È la tabella fornita dalle case automobilistiche che indica il tempo standard (in ore e centesimi) necessario per sostituire ogni singolo componente su quel preciso modello d'auto." },
    ],
  },
];

export function getSeoVertical(slug: string): SeoVertical | undefined {
  return SEO_VERTICALS.find((v) => v.slug === slug);
}
