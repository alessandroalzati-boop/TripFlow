package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

// Archivio temporaneo dei viaggi
var trips = []Trip{}

// Contatore automatico degli ID
var nextTripID = 1

// Gestisce le richieste sui viaggi
func tripsHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Content-Type", "application/json")

	switch r.Method {

	case http.MethodGet:
		// Restituisce tutti i viaggi
		json.NewEncoder(w).Encode(trips)

	case http.MethodPost:
		// Legge il viaggio inviato dal frontend
		var newTrip Trip

		err := json.NewDecoder(r.Body).Decode(&newTrip)
		if err != nil {
			http.Error(w, "Dati del viaggio non validi", http.StatusBadRequest)
			return
		}

		// Assegna un ID automatico
		newTrip.ID = nextTripID
		nextTripID++

		// Salva il viaggio in memoria
		trips = append(trips, newTrip)

		// Restituisce il viaggio creato
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(newTrip)

	default:
		// Metodo non consentito
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
	}
}

// Recupera un singolo viaggio tramite ID

// Recupera, oppure elimina, un singolo viaggio tramite ID
func tripByIDHandler(w http.ResponseWriter, r *http.Request) {

	// Recupera l'ID dall'indirizzo URL
	idValue := strings.TrimPrefix(r.URL.Path, "/api/trips/")

	// Converte l'ID da stringa a numero
	id, err := strconv.Atoi(idValue)

	if err != nil || id <= 0 {
		http.Error(w, "ID del viaggio non valido", http.StatusBadRequest)
		return
	}

	// Cerca il viaggio nell'archivio
	for index, trip := range trips {

		if trip.ID == id {

			switch r.Method {

			case http.MethodGet:
				// Restituisce il viaggio trovato
				w.Header().Set("Content-Type", "application/json")
				json.NewEncoder(w).Encode(trip)

			case http.MethodDelete:
				// Elimina il viaggio dall'archivio
				trips = append(trips[:index], trips[index+1:]...)

				w.WriteHeader(http.StatusNoContent)

			default:
				http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
			}

			return
		}
	}

	// Viaggio non trovato
	http.Error(w, "Viaggio non trovato", http.StatusNotFound)
}
