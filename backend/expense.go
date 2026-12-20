package main

// Expense rappresenta una spesa appartenente a un viaggio.
type Expense struct {
	ID       int     `json:"id"`
	TripID   int     `json:"tripId"`
	Name     string  `json:"name"`
	Category string  `json:"category"`
	Amount   float64 `json:"amount"`
	Date     string  `json:"date"`
}
