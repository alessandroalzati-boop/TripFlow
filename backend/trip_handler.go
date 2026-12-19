package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

// Gestisce la lista dei viaggi e la creazione di nuovi viaggi.
func tripsHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Content-Type", "application/json")

	switch r.Method {

	case http.MethodGet:

		// Recupera tutti i viaggi dal database.
		rows, err := db.Query(`
			SELECT id, name, origin, stops, destination,
			       start_date, end_date, budget
			FROM trips
			ORDER BY id DESC
		`)

		if err != nil {
			http.Error(w, "Errore nel recupero dei viaggi", http.StatusInternalServerError)
			return
		}
		defer rows.Close()

		var allTrips []Trip

		for rows.Next() {

			var trip Trip
			var stopsJSON string

			err := rows.Scan(
				&trip.ID,
				&trip.Name,
				&trip.Origin,
				&stopsJSON,
				&trip.Destination,
				&trip.StartDate,
				&trip.EndDate,
				&trip.Budget,
			)

			if err != nil {
				http.Error(w, "Errore nella lettura dei viaggi", http.StatusInternalServerError)
				return
			}

			// Trasforma il testo JSON in una lista di tappe.
			err = json.Unmarshal([]byte(stopsJSON), &trip.Stops)

			if err != nil {
				http.Error(w, "Errore nella lettura delle tappe", http.StatusInternalServerError)
				return
			}

			allTrips = append(allTrips, trip)
		}

		if err := rows.Err(); err != nil {
			http.Error(w, "Errore nella lettura dei viaggi", http.StatusInternalServerError)
			return
		}

		if allTrips == nil {
			allTrips = []Trip{}
		}

		json.NewEncoder(w).Encode(allTrips)

	case http.MethodPost:

		var newTrip Trip

		err := json.NewDecoder(r.Body).Decode(&newTrip)

		if err != nil {
			http.Error(w, "Dati del viaggio non validi", http.StatusBadRequest)
			return
		}

		if newTrip.Stops == nil {
			newTrip.Stops = []string{}
		}

		// Trasforma la lista delle tappe in testo JSON.
		stopsJSON, err := json.Marshal(newTrip.Stops)

		if err != nil {
			http.Error(w, "Errore nella conversione delle tappe", http.StatusInternalServerError)
			return
		}

		// Inserisce il nuovo viaggio nel database.
		result, err := db.Exec(`
			INSERT INTO trips (
				name, origin, stops, destination,
				start_date, end_date, budget
			)
			VALUES (?, ?, ?, ?, ?, ?, ?)
		`,
			newTrip.Name,
			newTrip.Origin,
			string(stopsJSON),
			newTrip.Destination,
			newTrip.StartDate,
			newTrip.EndDate,
			newTrip.Budget,
		)

		if err != nil {
			http.Error(w, "Errore nel salvataggio del viaggio", http.StatusInternalServerError)
			return
		}

		// Recupera l'ID assegnato automaticamente da SQLite.
		id, err := result.LastInsertId()

		if err != nil {
			http.Error(w, "Errore nel recupero dell'ID", http.StatusInternalServerError)
			return
		}

		newTrip.ID = int(id)

		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(newTrip)

	default:

		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
	}
}

// Gestisce le operazioni su un singolo viaggio.
func tripByIDHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Content-Type", "application/json")

	idValue := strings.TrimPrefix(r.URL.Path, "/api/trips/")

	id, err := strconv.Atoi(idValue)

	if err != nil || id <= 0 {
		http.Error(w, "ID del viaggio non valido", http.StatusBadRequest)
		return
	}

	switch r.Method {

	case http.MethodGet:

		var trip Trip
		var stopsJSON string

		// Cerca il viaggio nel database tramite ID.
		err := db.QueryRow(`
			SELECT id, name, origin, stops, destination,
			       start_date, end_date, budget
			FROM trips
			WHERE id = ?
		`, id).Scan(
			&trip.ID,
			&trip.Name,
			&trip.Origin,
			&stopsJSON,
			&trip.Destination,
			&trip.StartDate,
			&trip.EndDate,
			&trip.Budget,
		)

		if err == sql.ErrNoRows {
			http.Error(w, "Viaggio non trovato", http.StatusNotFound)
			return
		}

		if err != nil {
			http.Error(w, "Errore nel recupero del viaggio", http.StatusInternalServerError)
			return
		}

		// Riconverte le tappe in una lista.
		err = json.Unmarshal([]byte(stopsJSON), &trip.Stops)

		if err != nil {
			http.Error(w, "Errore nella lettura delle tappe", http.StatusInternalServerError)
			return
		}

		json.NewEncoder(w).Encode(trip)

	case http.MethodDelete:

		// Elimina il viaggio dal database.
		result, err := db.Exec(
			"DELETE FROM trips WHERE id = ?",
			id,
		)

		if err != nil {
			http.Error(w, "Errore nell'eliminazione del viaggio", http.StatusInternalServerError)
			return
		}

		// Controlla se è stato eliminato un viaggio.
		rowsAffected, err := result.RowsAffected()

		if err != nil {
			http.Error(w, "Errore nella verifica dell'eliminazione", http.StatusInternalServerError)
			return
		}

		if rowsAffected == 0 {
			http.Error(w, "Viaggio non trovato", http.StatusNotFound)
			return
		}

		w.WriteHeader(http.StatusNoContent)

	default:

		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
	}
}
