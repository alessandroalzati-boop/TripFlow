package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
)

// Struttura della risposta dell'API
type HealthResponse struct {
	Status  string `json:"status"`
	Message string `json:"message"`
}

func main() {
	// Inizializza il database SQLite
	initDatabase()
	// Chiude la connessione quando il server termina.
	defer db.Close()
	//messaggio di verifica che sta procedendo all'avvio
	fmt.Println("avvio del server TripFlow...")

	// Collega il frontend HTML, CSS e JavaScript
	http.Handle("/", http.FileServer(http.Dir("frontend")))

	// Collega la prima API REST
	http.HandleFunc("/api/health", healthHandler)

	// Collega l'API per gestire i viaggi
	// Collega l'API per gestire tutti i viaggi
	http.HandleFunc("/api/trips", tripsHandler)

	// Collega l'API per recuperare un singolo viaggio
	http.HandleFunc("/api/trips/", tripByIDHandler)
	fmt.Println("TripFlow disponibile su http://localhost:8080")

	// Avvia il server HTTP
	err := http.ListenAndServe(":8080", nil)
	if err != nil {
		log.Fatal(err)
	}
}

// Gestisce le richieste all'API /api/health
func healthHandler(w http.ResponseWriter, r *http.Request) {

	// Accetta solamente richieste GET
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
		return
	}

	// Imposta il formato della risposta
	w.Header().Set("Content-Type", "application/json")

	// Prepara la risposta JSON
	response := HealthResponse{
		Status:  "ok",
		Message: "Backend TripFlow funzionante!",
	}

	// Invia la risposta al client
	err := json.NewEncoder(w).Encode(response)
	if err != nil {
		http.Error(w, "Errore nella generazione della risposta JSON", http.StatusInternalServerError)
		return
	}
}
