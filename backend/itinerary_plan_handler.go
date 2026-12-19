package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

// Gestisce la lista degli itinerari.
func itineraryPlansHandler(w http.ResponseWriter, r *http.Request) {

	switch r.Method {

	case http.MethodGet:
		getItineraryPlans(w, r)

	case http.MethodPost:
		createItineraryPlan(w, r)

	default:
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
	}
}

// Gestisce un singolo itinerario.
func itineraryPlanByIDHandler(w http.ResponseWriter, r *http.Request) {

	if r.Method != http.MethodDelete {
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
		return
	}

	idText := strings.TrimPrefix(r.URL.Path, "/api/itinerary-plans/")

	id, err := strconv.Atoi(idText)
	if err != nil || id <= 0 {
		http.Error(w, "ID itinerario non valido", http.StatusBadRequest)
		return
	}

	result, err := db.Exec(
		"DELETE FROM itinerary_plans WHERE id = ?",
		id,
	)

	if err != nil {
		http.Error(w, "Errore durante l'eliminazione", http.StatusInternalServerError)
		return
	}

	rows, err := result.RowsAffected()
	if err != nil {
		http.Error(w, "Errore durante il controllo", http.StatusInternalServerError)
		return
	}

	if rows == 0 {
		http.Error(w, "Itinerario non trovato", http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// Recupera gli itinerari di un viaggio.
func getItineraryPlans(w http.ResponseWriter, r *http.Request) {

	tripID, err := strconv.Atoi(r.URL.Query().Get("tripId"))

	if err != nil || tripID <= 0 {
		http.Error(w, "ID viaggio non valido", http.StatusBadRequest)
		return
	}

	rows, err := db.Query(`
		SELECT id, trip_id, name, transport
		FROM itinerary_plans
		WHERE trip_id = ?
		ORDER BY id DESC
	`, tripID)

	if err != nil {
		http.Error(w, "Errore recupero itinerari", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	plans := []ItineraryPlan{}

	for rows.Next() {

		var plan ItineraryPlan

		err := rows.Scan(
			&plan.ID,
			&plan.TripID,
			&plan.Name,
			&plan.Transport,
		)

		if err != nil {
			http.Error(w, "Errore lettura itinerario", http.StatusInternalServerError)
			return
		}

		plan.Stops = []ItineraryStop{}

		stopRows, err := db.Query(`
			SELECT id, position, place_id, name, address, latitude, longitude
			FROM itinerary_stops
			WHERE itinerary_id = ?
			ORDER BY position ASC
		`, plan.ID)

		if err != nil {
			http.Error(w, "Errore recupero tappe", http.StatusInternalServerError)
			return
		}

		for stopRows.Next() {

			var stop ItineraryStop

			err := stopRows.Scan(
				&stop.ID,
				&stop.Position,
				&stop.PlaceID,
				&stop.Name,
				&stop.Address,
				&stop.Latitude,
				&stop.Longitude,
			)

			if err != nil {
				stopRows.Close()
				http.Error(w, "Errore lettura tappa", http.StatusInternalServerError)
				return
			}

			plan.Stops = append(plan.Stops, stop)
		}

		if err := stopRows.Err(); err != nil {
			stopRows.Close()
			http.Error(w, "Errore lettura tappe", http.StatusInternalServerError)
			return
		}

		stopRows.Close()

		plans = append(plans, plan)
	}

	if err := rows.Err(); err != nil {
		http.Error(w, "Errore lettura itinerari", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(plans)
}

// Crea un itinerario e salva tutte le sue tappe.
func createItineraryPlan(w http.ResponseWriter, r *http.Request) {

	var plan ItineraryPlan

	err := json.NewDecoder(r.Body).Decode(&plan)

	if err != nil {
		http.Error(w, "Dati JSON non validi", http.StatusBadRequest)
		return
	}

	if plan.TripID <= 0 || len(plan.Stops) == 0 {
		http.Error(w, "Viaggio e almeno una tappa sono obbligatori", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(plan.Name) == "" {
		plan.Name = "Il mio itinerario"
	}

	switch plan.Transport {
	case "foot", "car", "bike":
	default:
		http.Error(w, "Mezzo di trasporto non valido", http.StatusBadRequest)
		return
	}

	for i := range plan.Stops {

		plan.Stops[i].Name = strings.TrimSpace(plan.Stops[i].Name)

		if plan.Stops[i].Name == "" ||
			plan.Stops[i].Latitude < -90 ||
			plan.Stops[i].Latitude > 90 ||
			plan.Stops[i].Longitude < -180 ||
			plan.Stops[i].Longitude > 180 {

			http.Error(w, "Una o più tappe non sono valide", http.StatusBadRequest)
			return
		}
	}

	var tripExists int

	err = db.QueryRow(
		"SELECT COUNT(*) FROM trips WHERE id = ?",
		plan.TripID,
	).Scan(&tripExists)

	if err != nil {
		http.Error(w, "Errore verifica viaggio", http.StatusInternalServerError)
		return
	}

	if tripExists == 0 {
		http.Error(w, "Viaggio non trovato", http.StatusNotFound)
		return
	}

	tx, err := db.Begin()

	if err != nil {
		http.Error(w, "Errore avvio salvataggio", http.StatusInternalServerError)
		return
	}

	result, err := tx.Exec(`
		INSERT INTO itinerary_plans (trip_id, name, transport)
		VALUES (?, ?, ?)
	`, plan.TripID, plan.Name, plan.Transport)

	if err != nil {
		tx.Rollback()
		http.Error(w, "Errore salvataggio itinerario", http.StatusInternalServerError)
		return
	}

	planID, err := result.LastInsertId()

	if err != nil {
		tx.Rollback()
		http.Error(w, "Errore recupero ID itinerario", http.StatusInternalServerError)
		return
	}

	for i := range plan.Stops {

		stop := &plan.Stops[i]

		stop.Position = i + 1

		result, err := tx.Exec(`
			INSERT INTO itinerary_stops (
				itinerary_id,
				position,
				place_id,
				name,
				address,
				latitude,
				longitude
			)
			VALUES (?, ?, ?, ?, ?, ?, ?)
		`,
			planID,
			stop.Position,
			stop.PlaceID,
			stop.Name,
			stop.Address,
			stop.Latitude,
			stop.Longitude,
		)

		if err != nil {
			tx.Rollback()
			http.Error(w, "Errore salvataggio tappa", http.StatusInternalServerError)
			return
		}

		stopID, err := result.LastInsertId()

		if err != nil {
			tx.Rollback()
			http.Error(w, "Errore recupero ID tappa", http.StatusInternalServerError)
			return
		}

		stop.ID = int(stopID)
	}

	err = tx.Commit()

	if err != nil {
		http.Error(w, "Errore conferma salvataggio", http.StatusInternalServerError)
		return
	}

	plan.ID = int(planID)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(plan)
}
