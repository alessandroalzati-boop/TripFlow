package main

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// Rappresenta un viaggio condiviso.
// I dati privati non vengono esposti pubblicamente.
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

// Dati ricevuti quando viene pubblicato un viaggio.
type SharedTripInput struct {
	Origin         string  `json:"origin"`
	Destination    string  `json:"destination"`
	TravelDate     string  `json:"travel_date"`
	DepartureTime  string  `json:"departure_time"`
	Transport      string  `json:"transport"`
	SeatsAvailable int     `json:"seats_available"`
	CostPerPerson  float64 `json:"cost_per_person"`
	OwnerPhone     string  `json:"owner_phone"`
}

// Controlla il formato del numero di telefono.
func isValidPhone(phone string) bool {
	pattern := regexp.MustCompile(`^\+?[0-9]{9,15}$`)
	return pattern.MatchString(phone)
}

// Genera un codice segreto casuale.
func generateOwnerToken() (string, error) {

	bytes := make([]byte, 32)

	_, err := rand.Read(bytes)
	if err != nil {
		return "", err
	}

	return hex.EncodeToString(bytes), nil
}

// Gestisce pubblicazione, ricerca ed eliminazione dei viaggi condivisi.
func sharedTripsHandler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Content-Type", "application/json; charset=utf-8")

	switch r.Method {

	case http.MethodGet:
		getSharedTrips(w, r)

	case http.MethodPost:
		createSharedTrip(w, r)

	case http.MethodDelete:
		deleteSharedTrip(w, r)

	default:
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
	}
}

// Cerca i viaggi condivisi.
func getSharedTrips(w http.ResponseWriter, r *http.Request) {

	origin := strings.TrimSpace(r.URL.Query().Get("origin"))
	destination := strings.TrimSpace(r.URL.Query().Get("destination"))
	travelDate := strings.TrimSpace(r.URL.Query().Get("date"))

	if travelDate != "" {
		if _, err := time.Parse("2006-01-02", travelDate); err != nil {
			http.Error(w, "Data di ricerca non valida", http.StatusBadRequest)
			return
		}
	}

	query := `
		SELECT
			id,
			origin,
			destination,
			travel_date,
			departure_time,
			transport,
			seats_available,
			cost_per_person,
			created_at
		FROM shared_trips
		WHERE seats_available > 0
	`

	var args []interface{}

	if origin != "" {
		query += " AND LOWER(origin) LIKE LOWER(?)"
		args = append(args, "%"+origin+"%")
	}

	if destination != "" {
		query += " AND LOWER(destination) LIKE LOWER(?)"
		args = append(args, "%"+destination+"%")
	}

	if travelDate != "" {
		query += " AND travel_date = ?"
		args = append(args, travelDate)
	}

	query += " ORDER BY travel_date ASC, departure_time ASC LIMIT 100"

	rows, err := db.Query(query, args...)

	if err != nil {
		http.Error(w, "Errore durante la ricerca dei viaggi", http.StatusInternalServerError)
		return
	}

	defer rows.Close()

	trips := make([]SharedTrip, 0)

	for rows.Next() {

		var trip SharedTrip

		err := rows.Scan(
			&trip.ID,
			&trip.Origin,
			&trip.Destination,
			&trip.TravelDate,
			&trip.DepartureTime,
			&trip.Transport,
			&trip.SeatsAvailable,
			&trip.CostPerPerson,
			&trip.CreatedAt,
		)

		if err != nil {
			http.Error(w, "Errore nella lettura dei viaggi", http.StatusInternalServerError)
			return
		}

		trips = append(trips, trip)
	}

	if err := rows.Err(); err != nil {
		http.Error(w, "Errore durante la lettura del database", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"status": "ok",
		"count":  len(trips),
		"trips":  trips,
	})
}

// Pubblica un nuovo viaggio condiviso.
func createSharedTrip(w http.ResponseWriter, r *http.Request) {

	r.Body = http.MaxBytesReader(w, r.Body, 1024*1024)
	defer r.Body.Close()

	var input SharedTripInput

	decoder := json.NewDecoder(r.Body)

	if err := decoder.Decode(&input); err != nil {
		http.Error(w, "Dati della richiesta non validi", http.StatusBadRequest)
		return
	}

	// Pulisce i dati ricevuti.
	input.Origin = strings.TrimSpace(input.Origin)
	input.Destination = strings.TrimSpace(input.Destination)
	input.Transport = strings.TrimSpace(input.Transport)
	input.OwnerPhone = strings.TrimSpace(input.OwnerPhone)

	// Controlla partenza e destinazione.
	if input.Origin == "" || input.Destination == "" {
		http.Error(w, "Inserisci partenza e destinazione", http.StatusBadRequest)
		return
	}

	if len(input.Origin) > 120 || len(input.Destination) > 120 {
		http.Error(w, "I luoghi non possono superare 120 caratteri", http.StatusBadRequest)
		return
	}

	if strings.EqualFold(input.Origin, input.Destination) {
		http.Error(w, "Partenza e destinazione devono essere diverse", http.StatusBadRequest)
		return
	}

	// Controlla il numero di telefono.
	if !isValidPhone(input.OwnerPhone) {
		http.Error(w, "Inserisci un numero di telefono valido", http.StatusBadRequest)
		return
	}

	// Controlla la data.
	if _, err := time.Parse("2006-01-02", input.TravelDate); err != nil {
		http.Error(w, "Data del viaggio non valida", http.StatusBadRequest)
		return
	}

	if input.TravelDate < time.Now().Format("2006-01-02") {
		http.Error(w, "La data del viaggio non può essere nel passato", http.StatusBadRequest)
		return
	}

	// Controlla l'orario.
	if _, err := time.Parse("15:04", input.DepartureTime); err != nil {
		http.Error(w, "Orario di partenza non valido", http.StatusBadRequest)
		return
	}

	// Controlla il mezzo di trasporto.
	validTransports := map[string]bool{
		"Auto":    true,
		"Treno":   true,
		"Autobus": true,
		"Aereo":   true,
	}

	if !validTransports[input.Transport] {
		http.Error(w, "Mezzo di trasporto non valido", http.StatusBadRequest)
		return
	}

	// Controlla i posti disponibili.
	if input.SeatsAvailable < 1 || input.SeatsAvailable > 20 {
		http.Error(w, "Numero di posti non valido", http.StatusBadRequest)
		return
	}

	// Controlla il costo.
	if input.CostPerPerson < 0 {
		http.Error(w, "Il costo non può essere negativo", http.StatusBadRequest)
		return
	}

	// Genera il codice segreto del proprietario.
	ownerToken, err := generateOwnerToken()

	if err != nil {
		http.Error(w, "Errore durante la generazione del codice privato", http.StatusInternalServerError)
		return
	}

	// Salva il viaggio e i dati privati.
	result, err := db.Exec(`
		INSERT INTO shared_trips (
			origin,
			destination,
			travel_date,
			departure_time,
			transport,
			seats_available,
			cost_per_person,
			owner_phone,
			owner_token
		)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`,
		input.Origin,
		input.Destination,
		input.TravelDate,
		input.DepartureTime,
		input.Transport,
		input.SeatsAvailable,
		input.CostPerPerson,
		input.OwnerPhone,
		ownerToken,
	)

	if err != nil {
		http.Error(w, "Errore durante il salvataggio del viaggio", http.StatusInternalServerError)
		return
	}

	// Recupera l'ID del viaggio appena creato.
	tripID, err := result.LastInsertId()

	if err != nil {
		http.Error(w, "Errore nel recupero dell'ID del viaggio", http.StatusInternalServerError)
		return
	}

	trip := SharedTrip{
		ID:             tripID,
		Origin:         input.Origin,
		Destination:    input.Destination,
		TravelDate:     input.TravelDate,
		DepartureTime:  input.DepartureTime,
		Transport:      input.Transport,
		SeatsAvailable: input.SeatsAvailable,
		CostPerPerson:  input.CostPerPerson,
	}

	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":      "ok",
		"message":     "Viaggio pubblicato correttamente!",
		"trip":        trip,
		"owner_token": ownerToken,
	})
}

// Elimina un viaggio condiviso.
func deleteSharedTrip(w http.ResponseWriter, r *http.Request) {

	// Recupera l'ID dall'indirizzo.
	idText := strings.TrimSpace(r.URL.Query().Get("id"))

	tripID, err := strconv.ParseInt(idText, 10, 64)

	if err != nil || tripID <= 0 {
		http.Error(w, "ID del viaggio non valido", http.StatusBadRequest)
		return
	}

	// Recupera il codice segreto dall'intestazione HTTP.
	ownerToken := strings.TrimSpace(r.Header.Get("X-Owner-Token"))

	if len(ownerToken) != 64 {
		http.Error(w, "Codice proprietario mancante o non valido", http.StatusUnauthorized)
		return
	}

	// Controlla che l'annuncio esista e recupera il suo codice.
	var savedToken string

	err = db.QueryRow(`
		SELECT owner_token
		FROM shared_trips
		WHERE id = ?
	`, tripID).Scan(&savedToken)

	if err != nil {
		http.Error(w, "Annuncio non trovato", http.StatusNotFound)
		return
	}

	// Confronta i codici in modo sicuro.
	if subtle.ConstantTimeCompare(
		[]byte(ownerToken),
		[]byte(savedToken),
	) != 1 || savedToken == "" {
		http.Error(w, "Non sei autorizzato a eliminare questo annuncio", http.StatusForbidden)
		return
	}

	// Inizia una transazione.
	tx, err := db.Begin()

	if err != nil {
		http.Error(w, "Errore durante l'eliminazione", http.StatusInternalServerError)
		return
	}

	// Se qualcosa va storto, annulla le operazioni.
	defer tx.Rollback()

	// Elimina prima le richieste collegate.
	_, err = tx.Exec(`
		DELETE FROM shared_trip_requests
		WHERE shared_trip_id = ?
	`, tripID)

	if err != nil {
		http.Error(w, "Errore durante l'eliminazione delle richieste", http.StatusInternalServerError)
		return
	}

	// Elimina l'annuncio.
	result, err := tx.Exec(`
		DELETE FROM shared_trips
		WHERE id = ? AND owner_token = ?
	`, tripID, ownerToken)

	if err != nil {
		http.Error(w, "Errore durante l'eliminazione dell'annuncio", http.StatusInternalServerError)
		return
	}

	affected, err := result.RowsAffected()

	if err != nil || affected != 1 {
		http.Error(w, "Non è stato possibile eliminare l'annuncio", http.StatusInternalServerError)
		return
	}

	// Conferma tutte le operazioni.
	if err := tx.Commit(); err != nil {
		http.Error(w, "Errore durante il salvataggio dell'eliminazione", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":  "ok",
		"message": "Annuncio eliminato correttamente!",
	})
}
