package main

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"
)

type SharedTrip struct {
	ID             int64   `json:"id"`
	Origin         string  `json:"origin"`
	Destination    string  `json:"destination"`
	TravelDate     string  `json:"travel_date"`
	DepartureTime  string  `json:"departure_time"`
	Transport      string  `json:"transport"`
	SeatsAvailable int     `json:"seats_available"`
	CostPerPerson  float64 `json:"cost_per_person"`
	CreatedAt      string  `json:"created_at,omitempty"`
}

func sharedTripsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
		return
	}

	w.Header().Set("Content-Type", "application/json")

	r.Body = http.MaxBytesReader(w, r.Body, 1024*1024)
	defer r.Body.Close()

	var trip SharedTrip

	err := json.NewDecoder(r.Body).Decode(&trip)
	if err != nil {
		http.Error(w, "Dati della richiesta non validi", http.StatusBadRequest)
		return
	}

	trip.Origin = strings.TrimSpace(trip.Origin)
	trip.Destination = strings.TrimSpace(trip.Destination)
	trip.Transport = strings.TrimSpace(trip.Transport)

	if trip.Origin == "" || trip.Destination == "" {
		http.Error(w, "Inserisci partenza e destinazione", http.StatusBadRequest)
		return
	}

	if strings.EqualFold(trip.Origin, trip.Destination) {
		http.Error(w, "Partenza e destinazione devono essere diverse", http.StatusBadRequest)
		return
	}

	parsedDate, err := time.Parse("2006-01-02", trip.TravelDate)
	if err != nil {
		http.Error(w, "Data del viaggio non valida", http.StatusBadRequest)
		return
	}

	if parsedDate.Before(time.Now().Truncate(24 * time.Hour)) {
		http.Error(w, "La data del viaggio non può essere nel passato", http.StatusBadRequest)
		return
	}

	_, err = time.Parse("15:04", trip.DepartureTime)
	if err != nil {
		http.Error(w, "Orario di partenza non valido", http.StatusBadRequest)
		return
	}

	validTransports := map[string]bool{
		"Auto":    true,
		"Treno":   true,
		"Autobus": true,
		"Aereo":   true,
	}

	if !validTransports[trip.Transport] {
		http.Error(w, "Mezzo di trasporto non valido", http.StatusBadRequest)
		return
	}

	if trip.SeatsAvailable < 1 || trip.SeatsAvailable > 20 {
		http.Error(w, "Numero di posti non valido", http.StatusBadRequest)
		return
	}

	if trip.CostPerPerson < 0 {
		http.Error(w, "Il costo non può essere negativo", http.StatusBadRequest)
		return
	}

	result, err := db.Exec(`
		INSERT INTO shared_trips (
			origin,
			destination,
			travel_date,
			departure_time,
			transport,
			seats_available,
			cost_per_person
		)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`,
		trip.Origin,
		trip.Destination,
		trip.TravelDate,
		trip.DepartureTime,
		trip.Transport,
		trip.SeatsAvailable,
		trip.CostPerPerson,
	)

	if err != nil {
		http.Error(w, "Errore durante il salvataggio del viaggio", http.StatusInternalServerError)
		return
	}

	trip.ID, err = result.LastInsertId()
	if err != nil {
		http.Error(w, "Errore nel recupero dell'ID del viaggio", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":  "ok",
		"message": "Viaggio pubblicato correttamente!",
		"trip":    trip,
	})
}
