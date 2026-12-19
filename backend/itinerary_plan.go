package main

// ItineraryPlan rappresenta un percorso creato sulla mappa.
type ItineraryPlan struct {
	ID        int             `json:"id"`
	TripID    int             `json:"tripId"`
	Name      string          `json:"name"`
	Transport string          `json:"transport"`
	Stops     []ItineraryStop `json:"stops"`
}

// ItineraryStop rappresenta una singola tappa del percorso.
type ItineraryStop struct {
	ID        int     `json:"id"`
	Position  int     `json:"position"`
	PlaceID   string  `json:"placeId"`
	Name      string  `json:"name"`
	Address   string  `json:"address"`
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}
