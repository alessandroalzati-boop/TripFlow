package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

// Gestisce le richieste GET e POST delle spese.
func expensesHandler(w http.ResponseWriter, r *http.Request) {

	switch r.Method {

	case http.MethodGet:
		getExpenses(w, r)

	case http.MethodPost:
		createExpense(w, r)

	default:
		w.Header().Set("Allow", "GET, POST")
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
	}
}

// Recupera tutte le spese di un viaggio.
func getExpenses(w http.ResponseWriter, r *http.Request) {

	tripID, err := strconv.Atoi(r.URL.Query().Get("tripId"))

	if err != nil || tripID <= 0 {
		http.Error(w, "ID viaggio non valido", http.StatusBadRequest)
		return
	}

	rows, err := db.Query(`
		SELECT id, trip_id, name, category, amount, date
		FROM expenses
		WHERE trip_id = ?
		ORDER BY date DESC, id DESC
	`, tripID)

	if err != nil {
		http.Error(w, "Errore nel recupero delle spese", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	expenses := []Expense{}

	for rows.Next() {

		var expense Expense

		err := rows.Scan(
			&expense.ID,
			&expense.TripID,
			&expense.Name,
			&expense.Category,
			&expense.Amount,
			&expense.Date,
		)

		if err != nil {
			http.Error(w, "Errore nella lettura delle spese", http.StatusInternalServerError)
			return
		}

		expenses = append(expenses, expense)
	}

	if err := rows.Err(); err != nil {
		http.Error(w, "Errore nella lettura delle spese", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(expenses)
}

// Crea una nuova spesa.
func createExpense(w http.ResponseWriter, r *http.Request) {

	var expense Expense

	err := json.NewDecoder(r.Body).Decode(&expense)

	if err != nil {
		http.Error(w, "Dati non validi", http.StatusBadRequest)
		return
	}

	expense.Name = strings.TrimSpace(expense.Name)
	expense.Category = strings.TrimSpace(expense.Category)
	expense.Date = strings.TrimSpace(expense.Date)

	if expense.TripID <= 0 ||
		expense.Name == "" ||
		expense.Category == "" ||
		expense.Amount <= 0 ||
		expense.Date == "" {

		http.Error(w, "Tutti i campi della spesa sono obbligatori", http.StatusBadRequest)
		return
	}

	// Verifica che il viaggio esista.
	var tripExists bool

	err = db.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM trips WHERE id = ?)",
		expense.TripID,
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
		INSERT INTO expenses (trip_id, name, category, amount, date)
		VALUES (?, ?, ?, ?, ?)
	`,
		expense.TripID,
		expense.Name,
		expense.Category,
		expense.Amount,
		expense.Date,
	)

	if err != nil {
		http.Error(w, "Errore nel salvataggio della spesa", http.StatusInternalServerError)
		return
	}

	id, err := result.LastInsertId()

	if err != nil {
		http.Error(w, "Errore nel recupero dell'ID", http.StatusInternalServerError)
		return
	}

	expense.ID = int(id)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	json.NewEncoder(w).Encode(expense)
}

// Gestisce l'eliminazione di una singola spesa.
func expenseByIDHandler(w http.ResponseWriter, r *http.Request) {

	if r.Method != http.MethodDelete {
		w.Header().Set("Allow", "DELETE")
		http.Error(w, "Metodo non consentito", http.StatusMethodNotAllowed)
		return
	}

	idString := strings.TrimPrefix(r.URL.Path, "/api/expenses/")
	id, err := strconv.Atoi(idString)

	if err != nil || id <= 0 {
		http.Error(w, "ID spesa non valido", http.StatusBadRequest)
		return
	}

	result, err := db.Exec(
		"DELETE FROM expenses WHERE id = ?",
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
		http.Error(w, "Spesa non trovata", http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// Evita import non utilizzati.
var _ = sql.ErrNoRows
