package main

type Trip struct {
	ID          int      `json:"id"`
	Name        string   `json:"name"`
	Origin      string   `json:"origin"`
	Stops       []string `json:"stops"`
	Destination string   `json:"destination"`
	StartDate   string   `json:"startDate"`
	EndDate     string   `json:"endDate"`
	Budget      float64  `json:"budget"`
}

// Origin = luogo di partenza.
// Stops = elenco delle tappe intermedie.
// Destination = destinazione finale.
// Budget = budget totale del viaggio in euro.
