# TripFlow

TripFlow is an Italian-language web application designed to organize all the details of a trip in one place: destinations, activities, accommodations, map-based itineraries, expenses, and shared trips.

The project is under development and uses a Go backend, a framework-free HTML/CSS/JavaScript frontend, and an SQLite database.

## Features

- **Trips:** Create and view trips with departure locations, intermediate stops, destinations, dates, and budgets.
- **Destinations and accommodations:** Save places and accommodations associated with a trip.
- **Activities:** Organize trip activities by date and time.
- **Map-based itineraries:** Search for places, add stops, and view routes using OpenStreetMap.
- **Budget:** Record expenses and view a summary of the trip budget.
- **Shared trips:** Search for and publish listings with departure locations, destinations, dates, transportation methods, and costs per person.
- **Transportation:** Dedicated pages for trains, flights, buses, and cars.
- **Responsive interface:** Layout designed for desktop computers, tablets, and smartphones.

The transportation pages provide a trip-planning interface. They are not connected to booking systems or providers of real-time schedules and fares.

## Technologies

| Technology | Purpose |
|---|---|
| Go | HTTP server and REST API |
| SQLite | Storage of trips and related data |
| HTML, CSS, and JavaScript | Web interface and client-side functionality |
| Leaflet | Map visualization |
| OpenStreetMap and Nominatim | Map tiles and geographic search |

The backend uses the `modernc.org/sqlite` SQLite driver. The frontend project does not require Node.js or a build process.

## Interface

The interface is in Italian and uses a shared stylesheet located at `frontend/css/style.css`. The design features a color palette inspired by Mediterranean landscapes, local images, responsive layouts, and subtle transitions. Animations respect the system preference for reduced motion.

## Requirements

- Go **1.27.5**, as specified in `go.mod`.
- A modern web browser.
- An Internet connection to load maps and use geographic search powered by OpenStreetMap services.

## Running Locally

Clone the repository and start the server from the `backend` directory:

```powershell
git clone https://github.com/alessandroalzati-boop/TripFlow.git
Set-Location TripFlow\backend
go run .
```

The server prints the local address when it starts:

```text
http://localhost:8080
```

Open the address in your browser. To stop the server, press `Ctrl+C` in the terminal.

> **Important:** Run `go run .` from the `backend` directory. The server serves static files from `../frontend` and opens `tripflow.db` relative to the current working directory.

On the first launch, TripFlow automatically creates the required SQLite tables if they do not already exist. The local database is therefore stored in `backend/tripflow.db`; the database file and its temporary files are excluded from Git.

## Main Pages

The pages are standalone HTML files located inside `frontend/`:

| Page | Purpose |
|---|---|
| `index.html` | Home page and trip creation |
| `destinazioni.html` | Trip list |
| `viaggio.html` | Trip details and organization |
| `hotel.html` | Accommodations |
| `itinerari.html` | Itinerary list |
| `crea-itinerario.html` | Create a map-based route |
| `budget.html` | Expense overview and management |
| `trasporti.html` | Transportation method selection |
| `treno.html`, `aereo.html`, `autobus.html`, `auto.html` | Individual transportation pages |
| `viaggi-condivisi.html` | Search and publish shared trips |

## HTTP API

The APIs are served from the same host as the web application. Endpoints that receive or return data use JSON.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server health check |
| `GET`, `POST` | `/api/trips` | List and create trips |
| `GET`, `DELETE` | `/api/trips/{id}` | Retrieve and delete a trip |
| `GET`, `POST` | `/api/destinations?tripId={id}` | List and create destinations for a trip |
| `DELETE` | `/api/destinations/{id}` | Delete a destination |
| `GET`, `POST` | `/api/itineraries?tripId={id}` | List and create activities |
| `DELETE` | `/api/itineraries/{id}` | Delete an activity |
| `GET`, `POST` | `/api/itinerary-plans?tripId={id}` and `/api/itinerary-plans` | List and create map-based itineraries |
| `DELETE` | `/api/itinerary-plans/{id}` | Delete a map-based itinerary |
| `GET`, `POST` | `/api/expenses?tripId={id}` | List and create expenses |
| `DELETE` | `/api/expenses/{id}` | Delete an expense |
| `GET`, `POST`, `DELETE` | `/api/shared-trips` | Search, publish, and delete shared trip listings |

Shared trip searches accept the optional filters `origin`, `destination`, and `date`, for example:

```text
/api/shared-trips?origin=Turin&destination=Milan&date=2026-12-20
```

To delete a shared trip listing, the `id` parameter and the `X-Owner-Token` header returned when the listing was published are required.

## Repository Structure

```text
TripFlow/
├── backend/                 # Go server, API handlers, and local SQLite database
├── frontend/
│   ├── assets/               # Images and graphic resources
│   ├── css/style.css         # Shared styles and responsive layouts
│   ├── js/                   # JavaScript logic for individual pages
│   └── *.html                # Application pages
├── go.mod
├── go.sum
└── README.md
```

## Tests and Checks

From the repository root directory:

```powershell
go test ./...
```

The frontend does not require a separate build step.

## Current Notes and Limitations

- The application is a project under development, intended for local use and experimentation.
- Transportation information and route results may not always be fully accurate or complete. Some data may be missing or incorrectly displayed because it was not possible to retrieve and integrate all the information required for accurate transportation filtering. The available results should therefore be considered indicative and not used as a source of verified travel information.
- There is currently no account or authentication system for personal trips and their related APIs.
- Phone numbers submitted for shared trips are only checked for their format (9 to 15 digits, with an optional `+`): TripFlow does not verify whether the number exists, is reachable, or actually belongs to the person who entered it.
- Shared trips are publicly accessible. The owner token protects listing deletion, but it does not replace a complete user management system.
- Do not publish real personal data on an Internet-facing instance without first implementing authentication, appropriate security measures, and HTTPS.
- Maps and geographic search depend on external OpenStreetMap/Nominatim services, which are subject to their own availability and terms of use.
- The SQLite database is local to each instance. Before removing or replacing `backend/tripflow.db`, create a backup if it contains data you want to keep.
## Author

**Alessandro Alzati**

---

*TripFlow — Plan your trip, live the experience.*
