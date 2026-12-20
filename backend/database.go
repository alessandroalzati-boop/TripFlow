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

	// Attiva le chiavi esterne di SQLite.
	_, err = db.Exec("PRAGMA foreign_keys = ON")

	if err != nil {
		log.Fatal("Errore attivazione chiavi esterne:", err)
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
        owner_email TEXT NOT NULL DEFAULT '',
        owner_phone TEXT NOT NULL DEFAULT '',
        owner_token TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- Tabella delle richieste di partecipazione.
    CREATE TABLE IF NOT EXISTS shared_trip_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shared_trip_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        seats_requested INTEGER NOT NULL CHECK (seats_requested > 0),
        message TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (shared_trip_id) REFERENCES shared_trips(id)
            ON DELETE CASCADE
    );

    -- Indice per trovare velocemente le richieste di un viaggio.
    CREATE INDEX IF NOT EXISTS idx_shared_trip_requests_trip
    ON shared_trip_requests(shared_trip_id);
    `

	_, err = db.Exec(query)

	if err != nil {
		log.Fatal("Errore creazione tabelle:", err)
	}

	// Aggiorna i database già esistenti.
	if err := ensureSharedTripOwnerEmail(); err != nil {
		log.Fatal("Errore aggiornamento email viaggi condivisi:", err)
	}

	if err := ensureSharedTripOwnerPhone(); err != nil {
		log.Fatal("Errore aggiornamento telefono viaggi condivisi:", err)
	}

	if err := ensureSharedTripOwnerToken(); err != nil {
		log.Fatal("Errore aggiornamento codice proprietario:", err)
	}

	log.Println("Database SQLite TripFlow collegato correttamente!")
}

// Aggiunge owner_email ai database precedenti.
func ensureSharedTripOwnerEmail() error {

	rows, err := db.Query("PRAGMA table_info(shared_trips)")
	if err != nil {
		return err
	}
	defer rows.Close()

	found := false

	for rows.Next() {

		var cid int
		var name string
		var columnType string
		var notNull int
		var defaultValue interface{}
		var primaryKey int

		err := rows.Scan(
			&cid,
			&name,
			&columnType,
			&notNull,
			&defaultValue,
			&primaryKey,
		)

		if err != nil {
			return err
		}

		if name == "owner_email" {
			found = true
		}
	}

	if err := rows.Err(); err != nil {
		return err
	}

	if !found {
		_, err = db.Exec(`
			ALTER TABLE shared_trips
			ADD COLUMN owner_email TEXT NOT NULL DEFAULT ''
		`)

		return err
	}

	return nil
}

// Aggiunge owner_phone ai database precedenti.
func ensureSharedTripOwnerPhone() error {

	rows, err := db.Query("PRAGMA table_info(shared_trips)")
	if err != nil {
		return err
	}
	defer rows.Close()

	found := false

	for rows.Next() {

		var cid int
		var name string
		var columnType string
		var notNull int
		var defaultValue interface{}
		var primaryKey int

		err := rows.Scan(
			&cid,
			&name,
			&columnType,
			&notNull,
			&defaultValue,
			&primaryKey,
		)

		if err != nil {
			return err
		}

		if name == "owner_phone" {
			found = true
		}
	}

	if err := rows.Err(); err != nil {
		return err
	}

	if !found {
		_, err = db.Exec(`
			ALTER TABLE shared_trips
			ADD COLUMN owner_phone TEXT NOT NULL DEFAULT ''
		`)

		return err
	}

	return nil
}

// Aggiunge owner_token ai database precedenti.
func ensureSharedTripOwnerToken() error {

	rows, err := db.Query("PRAGMA table_info(shared_trips)")
	if err != nil {
		return err
	}
	defer rows.Close()

	found := false

	for rows.Next() {

		var cid int
		var name string
		var columnType string
		var notNull int
		var defaultValue interface{}
		var primaryKey int

		err := rows.Scan(
			&cid,
			&name,
			&columnType,
			&notNull,
			&defaultValue,
			&primaryKey,
		)

		if err != nil {
			return err
		}

		if name == "owner_token" {
			found = true
		}
	}

	if err := rows.Err(); err != nil {
		return err
	}

	if !found {
		_, err = db.Exec(`
			ALTER TABLE shared_trips
			ADD COLUMN owner_token TEXT NOT NULL DEFAULT ''
		`)

		return err
	}

	return nil
}
