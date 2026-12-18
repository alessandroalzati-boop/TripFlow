package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

var trips = []Trip{}
var nextTripID = 1

// Gestisce la lista dei viaggi e la creazione di nuovi viaggi.
func tripsHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Content-Type", "application/json")

	switch r.Method {

	case http.MethodGet:

		json.NewEncoder(w).Encode(trips)

	case http.MethodPost:

		var newTrip Trip

		err := json.NewDecoder(r.Body).Decode(&newTrip)

		if err != nil {
			http.Error(w, "Dati del viaggio non validi", http.StatusBadRequest)
			return
		}

		newTrip.ID = nextTripID
		nextTripID++

		if newTrip.Stops == nil {
			newTrip.Stops = []string{}
		}

		trips = append(trips, newTrip)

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

	for index, trip := range trips {

		if trip.ID == id {

			switch r.Method {

			case http.MethodGet:

				json.NewEncoder(w).Encode(trip)

			case http.MethodDelete:

				trips = append(trips[:index], trips[index+1:]...)

				w.WriteHeader(http.StatusNoContent)

			default:

				http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
			}

			return
		}
	}

	http.Error(w, "Viaggio non trovato", http.StatusNotFound)
}
