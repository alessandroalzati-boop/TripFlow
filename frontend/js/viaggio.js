
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. ELEMENTI HTML
    // =========================================

    const tripName = document.querySelector("#trip-name");
    const tripRoute = document.querySelector("#trip-route");
    const tripDates = document.querySelector("#trip-dates");

    const destinationForm = document.querySelector("#destination-form");
    const destinationName = document.querySelector("#destination-name");
    const destinationDescription = document.querySelector("#destination-description");
    const destinationAddress = document.querySelector("#destination-address");
    const destinationsList = document.querySelector("#destinations-list");
    const destinationMessage = document.querySelector("#destination-message");


    // =========================================
    // 2. FUNZIONI GENERALI
    // =========================================

    function formatDate(dateString) {

        if (!dateString) {
            return "Data non disponibile";
        }

        const parts = dateString.split("-");

        if (parts.length !== 3) {
            return dateString;
        }

        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }


    function getStops(trip) {

        let stops = trip.stops;

        if (typeof stops === "string") {

            try {
                stops = JSON.parse(stops);
            } catch {
                stops = [];
            }
        }

        if (!Array.isArray(stops)) {
            return [];
        }

        return stops
            .map(stop => String(stop).trim())
            .filter(stop => stop !== "");
    }


    function showDestinationMessage(message, isError = false) {

        if (!destinationMessage) {
            return;
        }

        destinationMessage.textContent = message;
        destinationMessage.style.color = isError ? "#dc3545" : "#198754";
    }


    // =========================================
    // 3. RECUPERO ID DEL VIAGGIO
    // =========================================

    const parameters = new URLSearchParams(window.location.search);

    const tripId = parameters.get("id");


    if (!tripId || !/^[1-9]\d*$/.test(tripId)) {

        tripName.textContent = "Viaggio non trovato";

        tripRoute.textContent =
            "Non è stato specificato un ID valido per il viaggio.";

        tripDates.textContent = "";

        if (destinationsList) {
            destinationsList.textContent = "Impossibile caricare le destinazioni.";
        }

        if (destinationForm) {
            destinationForm.querySelector("button[type='submit']").disabled = true;
        }

        return;
    }


    // =========================================
    // 4. CARICAMENTO DEL VIAGGIO
    // =========================================

    async function loadTrip() {

        try {

            const response = await fetch(`/api/trips/${tripId}`);

            if (!response.ok) {

                if (response.status === 404) {
                    throw new Error("Il viaggio richiesto non esiste.");
                }

                throw new Error("Errore nel recupero del viaggio.");
            }

            const trip = await response.json();


            // Nome del viaggio.

            tripName.textContent = trip.name;


            // Percorso completo.

            const stops = getStops(trip);

            const route = [
                trip.origin,
                ...stops,
                trip.destination
            ].filter(place => String(place || "").trim() !== "");

            tripRoute.textContent = route.length > 0
                ? route.join(" → ")
                : "Percorso non disponibile";


            // Date del viaggio.

            tripDates.textContent =
                `${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;


            console.log("Viaggio caricato correttamente:", trip);

        } catch (error) {

            console.error("Errore caricamento viaggio:", error);

            tripName.textContent = "Impossibile caricare il viaggio";

            tripRoute.textContent = error.message;

            tripDates.textContent = "";
        }
    }


    // =========================================
    // 5. CARICAMENTO DESTINAZIONI
    // =========================================

    async function loadDestinations() {

        if (!destinationsList) {
            return;
        }

        try {

            destinationsList.textContent = "Caricamento delle destinazioni...";

            const response = await fetch(
                `/api/destinations?tripId=${encodeURIComponent(tripId)}`
            );

            if (!response.ok) {
                throw new Error("Errore nel recupero delle destinazioni.");
            }

            const destinations = await response.json();

            renderDestinations(destinations);

        } catch (error) {

            console.error("Errore caricamento destinazioni:", error);

            destinationsList.textContent =
                "Non è stato possibile caricare le destinazioni.";
        }
    }


    // =========================================
    // 6. VISUALIZZAZIONE DESTINAZIONI
    // =========================================

    function renderDestinations(destinations) {

        if (!destinationsList) {
            return;
        }

        destinationsList.replaceChildren();

        if (!Array.isArray(destinations) || destinations.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.textContent =
                "Non hai ancora aggiunto destinazioni a questo viaggio.";

            destinationsList.appendChild(emptyMessage);

            return;
        }


        destinations.forEach(destination => {

            const card = document.createElement("article");
            card.classList.add("destination-card");

            const title = document.createElement("h3");
            title.textContent = destination.name;

            const description = document.createElement("p");
            description.textContent =
                destination.description || "Nessuna descrizione disponibile.";

            const address = document.createElement("p");
            address.textContent =
                destination.address
                    ? `📍 ${destination.address}`
                    : "Indirizzo non specificato.";

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Elimina destinazione";
            deleteButton.classList.add("destination-delete-button");

            deleteButton.addEventListener("click", () => {
                deleteDestination(destination.id);
            });

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(address);
            card.appendChild(deleteButton);

            destinationsList.appendChild(card);

        });
    }


    // =========================================
    // 7. AGGIUNTA DESTINAZIONE
    // =========================================

    if (destinationForm) {

        destinationForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const name = destinationName.value.trim();
            const description = destinationDescription.value.trim();
            const address = destinationAddress.value.trim();

            if (!name) {

                showDestinationMessage(
                    "Inserisci il nome della destinazione.",
                    true
                );

                return;
            }


            const submitButton = destinationForm.querySelector(
                "button[type='submit']"
            );

            submitButton.disabled = true;

            showDestinationMessage("Salvataggio della destinazione...");


            try {

                const response = await fetch("/api/destinations", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        tripId: Number(tripId),
                        name: name,
                        description: description,
                        address: address
                    })

                });


                if (!response.ok) {

                    const errorMessage = await response.text();

                    throw new Error(
                        errorMessage || "Errore nel salvataggio."
                    );
                }


                const destination = await response.json();

                console.log("Destinazione aggiunta:", destination);

                destinationForm.reset();

                showDestinationMessage(
                    "Destinazione aggiunta correttamente!"
                );

                await loadDestinations();

            } catch (error) {

                console.error("Errore aggiunta destinazione:", error);

                showDestinationMessage(
                    error.message || "Errore durante il salvataggio.",
                    true
                );

            } finally {

                submitButton.disabled = false;

            }

        });

    }


    // =========================================
    // 8. ELIMINAZIONE DESTINAZIONE
    // =========================================

    async function deleteDestination(destinationId) {

        const confirmed = window.confirm(
            "Vuoi davvero eliminare questa destinazione?"
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `/api/destinations/${destinationId}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {

                const errorMessage = await response.text();

                throw new Error(
                    errorMessage || "Errore durante l'eliminazione."
                );
            }

            showDestinationMessage(
                "Destinazione eliminata correttamente!"
            );

            await loadDestinations();

        } catch (error) {

            console.error("Errore eliminazione destinazione:", error);

            showDestinationMessage(
                error.message || "Impossibile eliminare la destinazione.",
                true
            );
        }
    }


    // =========================================
    // 9. AVVIO
    // =========================================

    loadTrip();
    loadDestinations();

});
