package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

// Gestisce le richieste relative agli itinerari.
func itinerariesHandler(w http.ResponseWriter, r *http.Request) {

	switch r.Method {

	case http.MethodGet:

		// Recupera l'ID del viaggio.
		tripID := r.URL.Query().Get("tripId")

		if tripID == "" {
			http.Error(w, "ID del viaggio mancante.", http.StatusBadRequest)
			return
		}

		// Recupera le attività dal database.
		rows, err := db.Query(`
			SELECT id, trip_id, date, name, description,
			       address, start_time, end_time
			FROM itineraries
			WHERE trip_id = ?
			ORDER BY date, start_time
		`, tripID)

		if err != nil {
			http.Error(w, "Errore nel recupero degli itinerari.", http.StatusInternalServerError)
			return
		}

		defer rows.Close()

		var itineraries []Itinerary

		for rows.Next() {

			var itinerary Itinerary

			err := rows.Scan(
				&itinerary.ID,
				&itinerary.TripID,
				&itinerary.Date,
				&itinerary.Name,
				&itinerary.Description,
				&itinerary.Address,
				&itinerary.StartTime,
				&itinerary.EndTime,
			)

			if err != nil {
				http.Error(w, "Errore nella lettura delle attività.", http.StatusInternalServerError)
				return
			}

			itineraries = append(itineraries, itinerary)
		}

		if err := rows.Err(); err != nil {
			http.Error(w, "Errore nella lettura degli itinerari.", http.StatusInternalServerError)
			return
		}

		if itineraries == nil {
			itineraries = []Itinerary{}
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(itineraries)

	case http.MethodPost:

		var itinerary Itinerary

		err := json.NewDecoder(r.Body).Decode(&itinerary)

		if err != nil {
			http.Error(w, "Dati non validi.", http.StatusBadRequest)
			return
		}

		if itinerary.TripID <= 0 ||
			strings.TrimSpace(itinerary.Date) == "" ||
			strings.TrimSpace(itinerary.Name) == "" ||
			strings.TrimSpace(itinerary.StartTime) == "" ||
			strings.TrimSpace(itinerary.EndTime) == "" {

			http.Error(w, "Compila i campi obbligatori.", http.StatusBadRequest)
			return
		}

		// Verifica che il viaggio esista.
		var tripExists int

		err = db.QueryRow(
			"SELECT 1 FROM trips WHERE id = ?",
			itinerary.TripID,
		).Scan(&tripExists)

		if err == sql.ErrNoRows {
			http.Error(w, "Viaggio non trovato.", http.StatusNotFound)
			return
		}

		if err != nil {
			http.Error(w, "Errore nella verifica del viaggio.", http.StatusInternalServerError)
			return
		}

		// Salva l'attività.
		result, err := db.Exec(`
			INSERT INTO itineraries (
				trip_id, date, name, description,
				address, start_time, end_time
			)
			VALUES (?, ?, ?, ?, ?, ?, ?)
		`,
			itinerary.TripID,
			itinerary.Date,
			strings.TrimSpace(itinerary.Name),
			itinerary.Description,
			itinerary.Address,
			itinerary.StartTime,
			itinerary.EndTime,
		)

		if err != nil {
			http.Error(w, "Errore nel salvataggio dell'attività.", http.StatusInternalServerError)
			return
		}

		id, err := result.LastInsertId()

		if err != nil {
			http.Error(w, "Errore nel recupero dell'ID.", http.StatusInternalServerError)
			return
		}

		itinerary.ID = int(id)

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(itinerary)

	case http.MethodDelete:

		http.Error(w, "Metodo non supportato.", http.StatusMethodNotAllowed)

	default:

		http.Error(w, "Metodo non consentito.", http.StatusMethodNotAllowed)
	}
}

// Elimina una singola attività.
func itineraryByIDHandler(w http.ResponseWriter, r *http.Request) {

	if r.Method != http.MethodDelete {
		http.Error(w, "Metodo non consentito.", http.StatusMethodNotAllowed)
		return
	}

	idString := strings.TrimPrefix(r.URL.Path, "/api/itineraries/")

	id, err := strconv.Atoi(idString)

	if err != nil || id <= 0 {
		http.Error(w, "ID attività non valido.", http.StatusBadRequest)
		return
	}

	result, err := db.Exec(
		"DELETE FROM itineraries WHERE id = ?",
		id,
	)

	if err != nil {
		http.Error(w, "Errore durante l'eliminazione.", http.StatusInternalServerError)
		return
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		http.Error(w, "Errore durante la verifica.", http.StatusInternalServerError)
		return
	}

	if rowsAffected == 0 {
		http.Error(w, "Attività non trovata.", http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
