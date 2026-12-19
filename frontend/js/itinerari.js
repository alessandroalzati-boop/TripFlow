
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. ELEMENTI HTML
    // =========================================

    const createButton = document.querySelector("#create-itinerary");
    const selectionContainer = document.querySelector("#trip-selection");
    const availableTrips = document.querySelector("#available-trips");
    const itinerariesList = document.querySelector("#itineraries-list");

    if (!createButton || !selectionContainer ||
        !availableTrips || !itinerariesList) {

        console.error("Elementi HTML degli itinerari non trovati.");
        return;
    }

    // =========================================
    // 2. CARICAMENTO VIAGGI
    // =========================================

    async function loadTrips() {

        availableTrips.textContent = "Caricamento dei viaggi...";

        try {

            const response = await fetch("/api/trips");

            if (!response.ok) {
                throw new Error("Errore caricamento viaggi.");
            }

            const trips = await response.json();

            renderTrips(trips);

            // Dopo aver recuperato i viaggi,
            // carica anche i percorsi salvati.
            await loadSavedItineraries(trips);

        } catch (error) {

            console.error(error);

            availableTrips.textContent =
                "Impossibile caricare i viaggi.";

            itinerariesList.textContent =
                "Impossibile caricare gli itinerari.";

        }
    }

    // =========================================
    // 3. VISUALIZZAZIONE VIAGGI
    // =========================================

    function renderTrips(trips) {

        availableTrips.replaceChildren();

        if (!Array.isArray(trips) || trips.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "Non hai ancora creato viaggi. Crea prima un viaggio.";

            availableTrips.appendChild(message);

            return;
        }

        trips.forEach(trip => {

            const card = document.createElement("article");
            card.classList.add("itinerary-card");

            const title = document.createElement("h3");
            title.textContent = trip.name;

            const route = document.createElement("p");
            route.textContent =
                `${trip.origin} → ${trip.destination}`;

            const dates = document.createElement("p");
            dates.textContent =
                `${trip.startDate} - ${trip.endDate}`;

            const selectButton = document.createElement("button");

            selectButton.type = "button";
            selectButton.classList.add("btn-primary");
            selectButton.textContent = "Scegli questo viaggio";

            selectButton.addEventListener("click", () => {

                window.location.href =
                    `crea-itinerario.html?tripId=${encodeURIComponent(trip.id)}`;

            });

            card.appendChild(title);
            card.appendChild(route);
            card.appendChild(dates);
            card.appendChild(selectButton);

            availableTrips.appendChild(card);

        });
    }

    // =========================================
    // 4. CARICAMENTO ITINERARI SALVATI
    // =========================================

    async function loadSavedItineraries(trips) {

        itinerariesList.textContent = "Caricamento itinerari...";

        try {

            const results = await Promise.all(

                trips.map(async trip => {

                    const response = await fetch(
                        `/api/itinerary-plans?tripId=${encodeURIComponent(trip.id)}`
                    );

                    if (!response.ok) {
                        throw new Error(
                            `Errore caricamento itinerari del viaggio ${trip.id}.`
                        );
                    }

                    const plans = await response.json();

                    return {
                        trip: trip,
                        plans: plans
                    };

                })

            );

            renderSavedItineraries(results);

        } catch (error) {

            console.error(error);

            itinerariesList.textContent =
                "Impossibile recuperare gli itinerari salvati.";

        }
    }

    // =========================================
    // 5. VISUALIZZAZIONE ITINERARI
    // =========================================

    function renderSavedItineraries(results) {

        itinerariesList.replaceChildren();

        let totalPlans = 0;

        results.forEach(result => {

            result.plans.forEach(plan => {

                totalPlans++;

                const card = document.createElement("article");
                card.classList.add("itinerary-card");

                const title = document.createElement("h3");
                title.textContent = plan.name;

                const tripName = document.createElement("p");
                tripName.textContent =
                    `Viaggio: ${result.trip.name}`;

                const transport = document.createElement("p");

                const transportNames = {
                    foot: "A piedi",
                    car: "Automobile",
                    bike: "Bicicletta"
                };

                transport.textContent =
                    `Trasporto: ${transportNames[plan.transport] || plan.transport}`;

                const stops = Array.isArray(plan.stops)
                    ? plan.stops
                    : [];

                const stopsTitle = document.createElement("p");

                stopsTitle.textContent =
                    `Numero di tappe: ${stops.length}`;

                const stopsList = document.createElement("ol");

                stops.forEach(stop => {

                    const item = document.createElement("li");

                    item.textContent = stop.name;

                    stopsList.appendChild(item);

                });

                card.appendChild(title);
                card.appendChild(tripName);
                card.appendChild(transport);
                card.appendChild(stopsTitle);
                card.appendChild(stopsList);

                itinerariesList.appendChild(card);

            });

        });

        if (totalPlans === 0) {

            const empty = document.createElement("div");

            empty.classList.add("itinerary-empty");

            const icon = document.createElement("div");
            icon.classList.add("itinerary-empty-icon");
            icon.textContent = "🧭";

            const title = document.createElement("h3");
            title.textContent = "Nessun itinerario disponibile";

            const description = document.createElement("p");

            description.textContent =
                "Non hai ancora salvato percorsi. Crea il tuo primo itinerario sulla mappa!";

            empty.appendChild(icon);
            empty.appendChild(title);
            empty.appendChild(description);

            itinerariesList.appendChild(empty);

        }
    }

    // =========================================
    // 6. PULSANTE CREA ITINERARIO
    // =========================================

    createButton.addEventListener("click", async () => {

        selectionContainer.hidden = false;

        selectionContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        await loadTrips();

    });

    // =========================================
    // 7. CARICAMENTO INIZIALE
    // =========================================

    loadTrips();

});
