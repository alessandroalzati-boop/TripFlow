package main

// Destination rappresenta una destinazione
// appartenente ad un viaggio.
type Destination struct {
	ID          int    `json:"id"`
	TripID      int    `json:"tripId"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Address     string `json:"address"`
}
