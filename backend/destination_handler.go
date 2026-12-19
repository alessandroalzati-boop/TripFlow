package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

// Gestisce le richieste GET e POST delle destinazioni.
func destinationsHandler(w http.ResponseWriter, r *http.Request) {

	switch r.Method {

	case http.MethodGet:
		getDestinations(w, r)

	case http.MethodPost:
		createDestination(w, r)

	default:
		w.Header().Set("Allow", "GET, POST")
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
	}
}

// Recupera le destinazioni di un viaggio.
func getDestinations(w http.ResponseWriter, r *http.Request) {

	tripID, err := strconv.Atoi(r.URL.Query().Get("tripId"))

	if err != nil || tripID <= 0 {
		http.Error(w, "ID viaggio non valido", http.StatusBadRequest)
		return
	}

	rows, err := db.Query(`
		SELECT id, trip_id, name, description, address
		FROM destinations
		WHERE trip_id = ?
		ORDER BY id ASC
	`, tripID)

	if err != nil {
		http.Error(w, "Errore nel recupero delle destinazioni", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	destinations := []Destination{}

	for rows.Next() {

		var destination Destination

		err := rows.Scan(
			&destination.ID,
			&destination.TripID,
			&destination.Name,
			&destination.Description,
			&destination.Address,
		)

		if err != nil {
			http.Error(w, "Errore nella lettura delle destinazioni", http.StatusInternalServerError)
			return
		}

		destinations = append(destinations, destination)
	}

	if err := rows.Err(); err != nil {
		http.Error(w, "Errore nella lettura delle destinazioni", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(destinations)
}

// Crea una nuova destinazione.
func createDestination(w http.ResponseWriter, r *http.Request) {

	var destination Destination

	err := json.NewDecoder(r.Body).Decode(&destination)

	if err != nil {
		http.Error(w, "Dati non validi", http.StatusBadRequest)
		return
	}

	destination.Name = strings.TrimSpace(destination.Name)
	destination.Description = strings.TrimSpace(destination.Description)
	destination.Address = strings.TrimSpace(destination.Address)

	if destination.TripID <= 0 || destination.Name == "" {
		http.Error(w, "Viaggio e nome della destinazione sono obbligatori", http.StatusBadRequest)
		return
	}

	// Verifica che il viaggio esista.
	var tripExists bool

	err = db.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM trips WHERE id = ?)",
		destination.TripID,
	).Scan(&tripExists)

	if err != nil {
		http.Error(w, "Errore nella verifica del viaggio", http.StatusInternalServerError)
		return
	}

	if !tripExists {
		http.Error(w, "Viaggio non trovato", http.StatusNotFound)
		return
	}

	result, err := db.Exec(`
		INSERT INTO destinations (trip_id, name, description, address)
		VALUES (?, ?, ?, ?)
	`,
		destination.TripID,
		destination.Name,
		destination.Description,
		destination.Address,
	)

	if err != nil {
		http.Error(w, "Errore nel salvataggio della destinazione", http.StatusInternalServerError)
		return
	}

	id, err := result.LastInsertId()

	if err != nil {
		http.Error(w, "Errore nel recupero dell'ID", http.StatusInternalServerError)
		return
	}

	destination.ID = int(id)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(destination)
}

// Gestisce le richieste DELETE di una singola destinazione.
func destinationByIDHandler(w http.ResponseWriter, r *http.Request) {

	if r.Method != http.MethodDelete {
		w.Header().Set("Allow", "DELETE")
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
		return
	}

	idString := strings.TrimPrefix(r.URL.Path, "/api/destinations/")
	id, err := strconv.Atoi(idString)

	if err != nil || id <= 0 {
		http.Error(w, "ID destinazione non valido", http.StatusBadRequest)
		return
	}

	result, err := db.Exec(
		"DELETE FROM destinations WHERE id = ?",
		id,
	)

	if err != nil {
		http.Error(w, "Errore durante l'eliminazione", http.StatusInternalServerError)
		return
	}

	affected, err := result.RowsAffected()

	if err != nil {
		http.Error(w, "Errore nella verifica dell'eliminazione", http.StatusInternalServerError)
		return
	}

	if affected == 0 {
		http.Error(w, "Destinazione non trovata", http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
