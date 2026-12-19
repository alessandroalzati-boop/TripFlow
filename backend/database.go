package main

import (
	"database/sql"
	"log"

	_ "modernc.org/sqlite"
)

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
    `

	_, err = db.Exec(query)

	if err != nil {
		log.Fatal("Errore creazione tabella trips:", err)
	}

	log.Println("Database SQLite TripFlow collegato correttamente!")
}
