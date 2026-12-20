package main

import (
	"database/sql"
	"log"

	_ "modernc.org/sqlite"
)

// Connessione al database TripFlow.
var db *sql.DB

func initDatabase() {

	var err error

	db, err = sql.Open("sqlite", "tripflow.db")

	if err != nil {
		log.Fatal("Errore apertura del DB:", err)
	}

	err = db.Ping()

	if err != nil {
		log.Fatal("Errore connessione al DB:", err)
	}

	// Tabelle di TripFlow.
	query := `
    CREATE TABLE IF NOT EXISTS trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        origin TEXT NOT NULL,
        stops TEXT NOT NULL DEFAULT '[]',
        destination TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        budget REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS destinations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trip_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        FOREIGN KEY (trip_id) REFERENCES trips(id)
            ON DELETE CASCADE
    );

    -- Tabella degli itinerari giornalieri.
    CREATE TABLE IF NOT EXISTS itineraries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trip_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        FOREIGN KEY (trip_id) REFERENCES trips(id)
            ON DELETE CASCADE
    );

    -- Tabella dei percorsi creati sulla mappa.
    CREATE TABLE IF NOT EXISTS itinerary_plans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trip_id INTEGER NOT NULL,
        name TEXT NOT NULL DEFAULT 'Il mio itinerario',
        transport TEXT NOT NULL DEFAULT 'foot',
        FOREIGN KEY (trip_id) REFERENCES trips(id)
            ON DELETE CASCADE
    );

    -- Tabella delle singole tappe.
    CREATE TABLE IF NOT EXISTS itinerary_stops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        itinerary_id INTEGER NOT NULL,
        position INTEGER NOT NULL,
        place_id TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL,
        address TEXT NOT NULL DEFAULT '',
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        FOREIGN KEY (itinerary_id) REFERENCES itinerary_plans(id)
            ON DELETE CASCADE
    );

    -- Tabella delle spese dei viaggi.
    CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trip_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        FOREIGN KEY (trip_id) REFERENCES trips(id)
            ON DELETE CASCADE
    );

    -- Tabella dei viaggi condivisi.
    CREATE TABLE IF NOT EXISTS shared_trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        origin TEXT NOT NULL,
        destination TEXT NOT NULL,
        travel_date TEXT NOT NULL,
        departure_time TEXT NOT NULL,
        transport TEXT NOT NULL,
        seats_available INTEGER NOT NULL,
        cost_per_person REAL NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    `

	_, err = db.Exec(query)

	if err != nil {
		log.Fatal("Errore creazione tabelle:", err)
	}

	log.Println("Database SQLite TripFlow collegato correttamente!")
}
