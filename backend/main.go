package main

import (
	"fmt"
	"log"
	"net/http"
)

func main() {
	fmt.Println("avvio del server TripFlow...")

	// Collega il frontend HTML, CSS e JavaScript
	http.Handle("/", http.FileServer(http.Dir("frontend")))

	fmt.Println("TripFlow disponibile su http://localhost:8080")

	err := http.ListenAndServe(":8080", nil)
	if err != nil {
		log.Fatal(err)
	}
}
