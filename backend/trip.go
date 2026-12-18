package main

type Trip struct {
	ID          int     `json:"id"`
	Name        string  `json:"name"`
	Destination string  `json:"destination"`
	StartDate   string  `json:"startDate"`
	EndDate     string  `json:"endDate"`
	Budget      float64 `json:"budget"`
}

//float64 è un tipo di dato che permette di memorizzare numeri con la virgola (decimali).
