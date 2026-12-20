# TripFlow

TripFlow è una web app in italiano per organizzare i dettagli di un viaggio in un unico posto: tappe, attività, alloggi, itinerari su mappa, spese e viaggi condivisi.

Il progetto è in sviluppo e usa un backend Go, un frontend HTML/CSS/JavaScript senza framework e un database SQLite.

## Funzionalità

- **Viaggi:** crea e consulta viaggi con partenza, tappe intermedie, destinazione, date e budget.
- **Destinazioni e alloggi:** salva luoghi e sistemazioni associati a un viaggio.
- **Attività:** organizza le attività del viaggio per data e orario.
- **Itinerari su mappa:** cerca luoghi, aggiungi tappe e visualizza il percorso con OpenStreetMap.
- **Budget:** registra le spese e consulta il riepilogo del budget del viaggio.
- **Viaggi condivisi:** cerca e pubblica annunci con partenza, destinazione, data, mezzo e costo per persona.
- **Trasporti:** pagine dedicate a treno, aereo, autobus e auto.
- **Interfaccia responsive:** layout utilizzabile da desktop, tablet e smartphone.

Le pagine dedicate ai trasporti costituiscono l'interfaccia di pianificazione: non sono collegate a sistemi di prenotazione o a fornitori di orari e tariffe in tempo reale.

## Tecnologie

| Tecnologia | Utilizzo |
|---|---|
| Go | Server HTTP e API REST |
| SQLite | Persistenza dei viaggi e dei relativi dati |
| HTML, CSS e JavaScript | Interfaccia web e comportamento client |
| Leaflet | Visualizzazione delle mappe |
| OpenStreetMap e Nominatim | Piastrelle della mappa e ricerca geografica |

Il backend usa il driver SQLite `modernc.org/sqlite`. Il progetto frontend non richiede Node.js o un processo di build.

## Interfaccia

L'interfaccia è in italiano e usa un foglio di stile condiviso in `frontend/css/style.css`. Il design usa una palette ispirata ai paesaggi mediterranei, immagini locali, layout responsive e transizioni leggere; le animazioni rispettano l'impostazione di sistema per la riduzione del movimento.

## Requisiti

- Go **1.27.5**, come dichiarato in `go.mod`.
- Un browser moderno.
- Connessione Internet per caricare le mappe e usare la ricerca geografica basata sui servizi OpenStreetMap.

## Avvio in locale

Clona il repository e avvia il server dalla cartella `backend`:

```powershell
git clone https://github.com/alessandroalzati-boop/TripFlow.git
Set-Location TripFlow\backend
go run .
```

Il server stampa l'indirizzo locale all'avvio:

```text
http://localhost:8080
```

Apri l'indirizzo nel browser. Per arrestare il server, premi `Ctrl+C` nel terminale.

> **Importante:** esegui `go run .` da `backend`. Il server serve i file statici da `../frontend` e apre `tripflow.db` in base alla cartella di lavoro corrente.

Al primo avvio, TripFlow crea le tabelle SQLite necessarie se non esistono. Il database locale si trova quindi in `backend/tripflow.db`; il file e i relativi file temporanei sono esclusi da Git.

## Pagine principali

Le pagine sono file HTML autonomi dentro `frontend/`:

| Pagina | Scopo |
|---|---|
| `index.html` | Home e creazione di un viaggio |
| `destinazioni.html` | Elenco dei viaggi |
| `viaggio.html` | Dettagli e organizzazione di un viaggio |
| `hotel.html` | Alloggi |
| `itinerari.html` | Elenco degli itinerari |
| `crea-itinerario.html` | Creazione di un percorso su mappa |
| `budget.html` | Riepilogo e gestione delle spese |
| `trasporti.html` | Scelta del mezzo di trasporto |
| `treno.html`, `aereo.html`, `autobus.html`, `auto.html` | Pagine dei singoli mezzi |
| `viaggi-condivisi.html` | Ricerca e pubblicazione di viaggi condivisi |

## API HTTP

Le API sono servite dallo stesso host della web app. Gli endpoint che ricevono o restituiscono dati usano JSON.

| Metodo | Endpoint | Descrizione |
|---|---|---|
| `GET` | `/api/health` | Controllo dello stato del server |
| `GET`, `POST` | `/api/trips` | Elenco e creazione dei viaggi |
| `GET`, `DELETE` | `/api/trips/{id}` | Lettura ed eliminazione di un viaggio |
| `GET`, `POST` | `/api/destinations?tripId={id}` | Elenco e creazione delle destinazioni di un viaggio |
| `DELETE` | `/api/destinations/{id}` | Eliminazione di una destinazione |
| `GET`, `POST` | `/api/itineraries?tripId={id}` | Elenco e creazione delle attività |
| `DELETE` | `/api/itineraries/{id}` | Eliminazione di un'attività |
| `GET`, `POST` | `/api/itinerary-plans?tripId={id}` e `/api/itinerary-plans` | Elenco e creazione degli itinerari su mappa |
| `DELETE` | `/api/itinerary-plans/{id}` | Eliminazione di un itinerario su mappa |
| `GET`, `POST` | `/api/expenses?tripId={id}` | Elenco e creazione delle spese |
| `DELETE` | `/api/expenses/{id}` | Eliminazione di una spesa |
| `GET`, `POST`, `DELETE` | `/api/shared-trips` | Ricerca, pubblicazione ed eliminazione degli annunci condivisi |

La ricerca dei viaggi condivisi accetta i filtri facoltativi `origin`, `destination` e `date`, per esempio:

```text
/api/shared-trips?origin=Torino&destination=Milano&date=2026-12-20
```

Per eliminare un annuncio condiviso occorrono il parametro `id` e l'intestazione `X-Owner-Token` restituita al momento della pubblicazione.

## Struttura del repository

```text
TripFlow/
├── backend/                 # Server Go, handler API e database SQLite locale
├── frontend/
│   ├── assets/               # Immagini e risorse grafiche
│   ├── css/style.css         # Stili condivisi e layout responsive
│   ├── js/                   # Logica JavaScript delle pagine
│   └── *.html                # Pagine dell'applicazione
├── go.mod
├── go.sum
└── README.md
```

## Test e controlli

Dal percorso principale del repository:

```powershell
go test ./...
```

Il progetto non richiede un passaggio di compilazione separato per il frontend.

## Note e limiti attuali

- L'applicazione è un progetto in sviluppo, pensato per l'esecuzione locale e la sperimentazione.
- Non è presente un sistema di account o autenticazione per i viaggi personali e le relative API.
- Il numero di telefono dei viaggi condivisi viene controllato solo nel formato (da 9 a 15 cifre, con `+` facoltativo): TripFlow non verifica che esista, sia raggiungibile o appartenga davvero a chi lo inserisce.
- I viaggi condivisi sono consultabili pubblicamente; il codice proprietario protegge l'eliminazione dell'annuncio, ma non sostituisce un sistema completo di gestione degli utenti.
- Non pubblicare dati personali reali in un'istanza esposta su Internet senza prima aggiungere autenticazione, protezioni adeguate e HTTPS.
- Le mappe e la ricerca geografica dipendono da servizi esterni OpenStreetMap/Nominatim, soggetti a disponibilità e condizioni d'uso proprie.
- Il database SQLite è locale all'istanza. Prima di rimuovere o sostituire `backend/tripflow.db`, esegui una copia di sicurezza se contiene dati da conservare.

## Autore

**Alessandro Alzati**

---

*TripFlow — Pianifica il viaggio, vivi l'esperienza.*
