# 🌍 TripFlow

**TripFlow** è una piattaforma digitale progettata per semplificare e organizzare la pianificazione dei viaggi, offrendo in un unico ambiente gli strumenti necessari per gestire destinazioni, itinerari, alloggi, trasporti e spese.

L'obiettivo del progetto è realizzare un'applicazione intuitiva e moderna che permetta agli utenti di pianificare i propri viaggi in modo ordinato, tenendo sotto controllo ogni dettaglio, dalla scelta della destinazione fino alla gestione del budget.

Il progetto nasce con l'idea di riunire diverse funzionalità utili per chi viaggia, evitando di dover utilizzare numerosi servizi separati per organizzare un singolo viaggio.

---

## ✨ Funzionalità principali

TripFlow è progettato per offrire diverse funzionalità dedicate alla pianificazione e alla gestione dei viaggi.

### 🧭 Gestione dei viaggi
- Creazione e organizzazione di nuovi viaggi.
- Inserimento della destinazione e delle relative informazioni.
- Definizione delle date di partenza e ritorno.
- Visualizzazione dei viaggi pianificati.

### 📍 Destinazioni e luoghi
- Ricerca e consultazione delle destinazioni.
- Visualizzazione delle località su una mappa.
- Individuazione di punti di interesse e luoghi da visitare.
- Possibilità di salvare luoghi interessanti all'interno del proprio viaggio.

### 🏨 Alloggi e strutture
- Registrazione degli hotel e degli alloggi selezionati.
- Memorizzazione di indirizzi, prezzi e informazioni utili.
- Organizzazione delle strutture associate a ogni viaggio.

### 🗓️ Pianificazione degli itinerari
- Creazione di itinerari organizzati giorno per giorno.
- Inserimento delle attività e delle attrazioni da visitare.
- Organizzazione delle tappe del viaggio.
- Consultazione del programma giornaliero.

### 💰 Gestione del budget
- Definizione di un budget complessivo.
- Registrazione delle spese sostenute.
- Suddivisione delle spese per categoria.
- Monitoraggio del budget disponibile.
- Possibilità di organizzare le spese per persona.

### 🚆 Trasporti e spostamenti
- Consultazione delle possibili soluzioni di trasporto.
- Confronto tra spostamenti in automobile e in treno.
- Valutazione di tempi e costi di percorrenza.
- Organizzazione dei collegamenti tra stazioni, alloggi e destinazioni.

### 👥 Viaggi condivisi
- Possibilità di sviluppare strumenti per organizzare viaggi con altre persone.
- Condivisione delle informazioni relative a un viaggio.
- Gestione collaborativa degli itinerari e delle spese.

---

## 🛠️ Tecnologie utilizzate

Il progetto utilizza tecnologie web e strumenti di sviluppo moderni.

| Tecnologia | Utilizzo |
|---|---|
| **Go** | Sviluppo del backend e delle API REST |
| **HTML5** | Struttura delle pagine web |
| **CSS3** | Stile grafico e layout responsive |
| **JavaScript** | Interattività e gestione delle funzionalità frontend |
| **SQLite** | Memorizzazione e gestione dei dati |
| **Git e GitHub** | Versionamento e gestione del codice sorgente |

### Architettura del progetto

TripFlow segue un'architettura client-server.

Il backend, sviluppato in Go, gestisce la logica applicativa, i dati e le richieste attraverso API REST.

Il frontend, realizzato con HTML, CSS e JavaScript, permette agli utenti di interagire con la piattaforma attraverso un'interfaccia web.

SQLite viene utilizzato come database per conservare le informazioni relative agli utenti e ai viaggi.

In prospettiva, la stessa API REST potrà essere utilizzata anche da un'applicazione mobile sviluppata con Flutter.

---

## 📁 Struttura del progetto

La struttura iniziale del repository è organizzata nel seguente modo:

```text
TripFlow/
│
├── backend/
│   └── main.go
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │
│   ├── assets/
│   │
│   └── index.html
│
├── database/
│
├── go.mod
│
└── README.md
```

Le cartelle sono organizzate per separare il backend, il frontend e la gestione dei dati, rendendo il progetto più semplice da mantenere ed espandere.

---

## 🎨 Design e interfaccia

TripFlow utilizza uno stile grafico moderno, pulito e intuitivo, ispirato al mondo dei viaggi.

La palette ufficiale del progetto è composta da:

| Colore | Codice | Utilizzo |
|---|---|---|
| Blu Oceano | `#005F73` | Header, menu e titoli |
| Turchese | `#0A9396` | Icone, link e sezioni |
| Arancione Tramonto | `#EE9B00` | Pulsanti e azioni principali |
| Bianco Caldo | `#F8F9FA` | Sfondo principale |
| Grigio Antracite | `#212529` | Testi |

L'interfaccia è progettata per essere responsive, adattandosi a computer, tablet e smartphone.

---

## 🚀 Obiettivi del progetto

TripFlow è un progetto in evoluzione, sviluppato progressivamente attraverso diverse fasi.

Gli obiettivi principali sono:

1. Realizzare l'interfaccia web principale.
2. Sviluppare il backend in Go.
3. Implementare le API REST per la comunicazione tra frontend e backend.
4. Integrare il database SQLite.
5. Aggiungere la gestione dei viaggi e degli itinerari.
6. Integrare mappe e informazioni sui luoghi.
7. Implementare strumenti per il confronto dei trasporti.
8. Sviluppare funzionalità per la gestione degli utenti e dei viaggi condivisi.
9. Valutare lo sviluppo di un'applicazione mobile con Flutter.

---

## ▶️ Avvio del progetto

### Requisiti

Per avviare il progetto in ambiente locale sono necessari:

- [Go](https://go.dev/dl/)
- [Visual Studio Code](https://code.visualstudio.com/)
- Un browser web moderno.

### Avvio del backend

Clonare il repository:

```bash
git clone https://github.com/alessandroalzati-boop/tripflow.git
```

Entrare nella cartella del progetto:

```bash
cd tripflow
```

Avviare il server Go:

```bash
go run ./backend
```

Una volta avviato il server, la piattaforma sarà raggiungibile all'indirizzo:

```text
http://localhost:8080
```

---

## 📌 Stato del progetto

**TripFlow è attualmente in fase di sviluppo.**

La prima fase è dedicata alla realizzazione della struttura del progetto e dell'interfaccia web principale. Le funzionalità verranno implementate progressivamente, integrando frontend, backend e database.

Le funzionalità descritte rappresentano gli obiettivi progettuali e non necessariamente funzionalità già disponibili nella versione attuale.

---

## 👨‍💻 Autore

**Alessandro Alzati**

Progetto personale sviluppato utilizzando Go e tecnologie web, con l'obiettivo di approfondire lo sviluppo backend, la progettazione di API REST, la gestione dei database e la realizzazione di applicazioni web.

---

*TripFlow – Plan your journey, enjoy the experience.*
