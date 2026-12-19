package main

//Itinerary rappresenta un'attività
//programma in un determinato giorno del lavoro
type Itinerary struct {
	ID          int    `json:"id"`
	TripID      int    `json:"tripID"`
	Date        string `json:"date"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Address     string `json:"address"`
	StartTime   string `json:"startTime"`
	EndTime     string `json:"endTime"`
}
