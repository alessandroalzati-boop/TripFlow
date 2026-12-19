package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
)

// Struttura della risposta dell'API.
type HealthResponse struct {
	Status  string `json:"status"`
	Message string `json:"message"`
}

func main() {

	// Inizializza il database SQLite.
	initDatabase()

	// Chiude la connessione quando il server termina.
	defer db.Close()

	fmt.Println("Avvio del server TripFlow...")

	// Collega il frontend HTML, CSS e JavaScript.
	http.Handle("/", http.FileServer(http.Dir("frontend")))

	// API per controllare il funzionamento del backend.
	http.HandleFunc("/api/health", healthHandler)

	// API per gestire tutti i viaggi.
	http.HandleFunc("/api/trips", tripsHandler)

	// API per recuperare, modificare o eliminare un singolo viaggio.
	http.HandleFunc("/api/trips/", tripByIDHandler)

	// API per recuperare e aggiungere destinazioni.
	http.HandleFunc("/api/destinations", destinationsHandler)

	// API per eliminare una singola destinazione.
	http.HandleFunc("/api/destinations/", destinationByIDHandler)

	fmt.Println("TripFlow disponibile su http://localhost:8080")

	// Avvia il server HTTP.
	err := http.ListenAndServe(":8080", nil)

	if err != nil {
		log.Fatal(err)
	}
}

// Gestisce le richieste all'API /api/health.
func healthHandler(w http.ResponseWriter, r *http.Request) {

	// Accetta solamente richieste GET.
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
		return
	}

	// Imposta il formato della risposta.
	w.Header().Set("Content-Type", "application/json")

	// Prepara la risposta JSON.
	response := HealthResponse{
		Status:  "ok",
		Message: "Backend TripFlow funzionante!",
	}

	// Invia la risposta al client.
	err := json.NewEncoder(w).Encode(response)

	if err != nil {
		http.Error(w, "Errore nella generazione della risposta JSON", http.StatusInternalServerError)
		return
	}
}
