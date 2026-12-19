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

	// Tabella dei viaggi.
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

    -- Tabella delle destinazioni collegate ai viaggi.
    CREATE TABLE IF NOT EXISTS destinations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trip_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        FOREIGN KEY (trip_id) REFERENCES trips(id)
            ON DELETE CASCADE
    );
    `

	_, err = db.Exec(query)

	if err != nil {
		log.Fatal("Errore creazione tabelle:", err)
	}

	log.Println("Database SQLite TripFlow collegato correttamente!")
}
