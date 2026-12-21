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
];

export function getSeoVertical(slug: string): SeoVertical | undefined {
  return SEO_VERTICALS.find((v) => v.slug === slug);
}
