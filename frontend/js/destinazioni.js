document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. ELEMENTI PRINCIPALI
    // =========================================

    const futureTrips = document.querySelector("#future-trips");
    const ongoingTrips = document.querySelector("#ongoing-trips");
    const pastTrips = document.querySelector("#past-trips");

    const futureCount = document.querySelector("#future-count");
    const ongoingCount = document.querySelector("#ongoing-count");
    const pastCount = document.querySelector("#past-count");


    // =========================================
    // 2. DATA DI OGGI
    // =========================================

    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");


    // =========================================
    // 3. FUNZIONI GENERALI
    // =========================================

    function formatDate(dateString) {

        if (!dateString) return "Data non disponibile";

        const parts = dateString.split("-");

        if (parts.length !== 3) return dateString;

        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    function formatBudget(budget) {

        return new Intl.NumberFormat("it-IT", {
            style: "currency",
            currency: "EUR"
        }).format(Number(budget) || 0);
    }

    function getStops(trip) {

        let stops = trip.stops;

        if (typeof stops === "string") {

            try {
                stops = JSON.parse(stops);
            } catch {
                stops = stops.trim() ? [stops] : [];
            }
        }

        if (!Array.isArray(stops)) {
            return [];
        }

        return stops
            .map(stop => String(stop).trim())
            .filter(stop => stop !== "");
    }

    function getCompleteRoute(trip) {

        const origin = String(trip.origin || "").trim();
        const destination = String(trip.destination || "").trim();
        const stops = getStops(trip);

        return [
            ...(origin ? [origin] : []),
            ...stops,
            ...(destination ? [destination] : [])
        ];
    }


    // =========================================
    // 4. CREAZIONE POPUP
    // =========================================

    const tripModal = document.createElement("div");

    tripModal.className = "trip-modal";
    tripModal.setAttribute("aria-hidden", "true");

    tripModal.innerHTML = `
        <div class="trip-modal-content"
             role="dialog"
             aria-modal="true"
             aria-labelledby="trip-modal-title">

            <button class="trip-modal-close"
                    type="button"
                    aria-label="Chiudi popup">
                &times;
            </button>

            <span class="section-label">LE TUE AVVENTURE</span>

            <h2 id="trip-modal-title">Dettagli del viaggio</h2>

            <div class="trip-modal-details"></div>
        </div>
    `;

    document.body.appendChild(tripModal);

    const modalDetails = tripModal.querySelector(".trip-modal-details");
    const modalCloseButton = tripModal.querySelector(".trip-modal-close");


    // =========================================
    // 5. CHIUSURA POPUP
    // =========================================

    function closeTripModal() {

        tripModal.classList.remove("active");
        tripModal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("modal-open");
    }

    modalCloseButton.addEventListener("click", closeTripModal);

    tripModal.addEventListener("click", event => {

        if (event.target === tripModal) {
            closeTripModal();
        }
    });

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            tripModal.classList.contains("active")
        ) {
            closeTripModal();
        }
    });


    // =========================================
    // 6. MOSTRA DETTAGLI VIAGGIO
    // =========================================

    function showTripDetails(trip) {

        modalDetails.replaceChildren();

        const details = [
            ["Nome del viaggio", trip.name],
            ["Luogo di partenza", trip.origin || "Non disponibile"],
            ["Destinazione finale", trip.destination || "Non disponibile"],
            ["Partenza", formatDate(trip.startDate)],
            ["Ritorno", formatDate(trip.endDate)],
            ["Budget", formatBudget(trip.budget)]
        ];

        details.forEach(([label, value]) => {

            const item = document.createElement("div");
            item.className = "trip-detail-item";

            const detailLabel = document.createElement("span");
            detailLabel.className = "trip-detail-label";
            detailLabel.textContent = label;

            const detailValue = document.createElement("strong");
            detailValue.textContent = value;

            item.append(detailLabel, detailValue);

            modalDetails.appendChild(item);
        });

        // Percorso completo.

        const routeTitle = document.createElement("h3");
        routeTitle.className = "trip-route-title";
        routeTitle.textContent = "Il percorso del viaggio";

        modalDetails.appendChild(routeTitle);

        const route = getCompleteRoute(trip);

        if (route.length > 0) {

            const routeList = document.createElement("div");
            routeList.className = "trip-route-list";

            route.forEach((place, index) => {

                const routeItem = document.createElement("div");
                routeItem.className = "trip-route-item";

                const number = document.createElement("span");
                number.className = "trip-route-number";
                number.textContent = index + 1;

                const information = document.createElement("div");
                information.className = "trip-route-information";

                const label = document.createElement("span");
                label.className = "trip-detail-label";

                if (index === 0) {
                    label.textContent = "Partenza";
                } else if (index === route.length - 1) {
                    label.textContent = "Destinazione finale";
                } else {
                    label.textContent = `Tappa intermedia ${index}`;
                }

                const name = document.createElement("strong");
                name.textContent = place;

                information.append(label, name);
                routeItem.append(number, information);

                routeList.appendChild(routeItem);
            });

            modalDetails.appendChild(routeList);

        } else {

            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "Percorso non disponibile.";

            modalDetails.appendChild(emptyMessage);
        }

        tripModal.classList.add("active");
        tripModal.setAttribute("aria-hidden", "false");

        document.body.classList.add("modal-open");

        modalCloseButton.focus();
    }


    // =========================================
    // 7. CREA UNA CARD
    // =========================================

    function createTripCard(trip, status) {

        const card = document.createElement("article");

        card.className = "trip-card";
        card.tabIndex = 0;
        card.setAttribute("role", "button");

        card.setAttribute(
            "aria-label",
            `Visualizza i dettagli di ${trip.name}`
        );

        const header = document.createElement("div");
        header.className = "trip-card-header";

        const title = document.createElement("h3");
        title.textContent = trip.name;

        const badge = document.createElement("span");
        badge.className = `trip-status ${status.className}`;
        badge.textContent = status.label;

        header.append(title, badge);

        // Percorso completo nella scheda.

        const destination = document.createElement("p");
        destination.className = "trip-destination";

        const completeRoute = getCompleteRoute(trip);

        destination.textContent = completeRoute.length > 0
            ? `📍 ${completeRoute.join(" → ")}`
            : "📍 Percorso non disponibile";

        // Numero delle tappe.

        const stops = getStops(trip);

        const stopsInfo = document.createElement("p");
        stopsInfo.className = "trip-stops-info";

        stopsInfo.textContent = stops.length > 0
            ? `📌 ${stops.length} ${stops.length === 1 ? "tappa intermedia" : "tappe intermedie"}`
            : "📌 Nessuna tappa intermedia";

        // Date.

        const dates = document.createElement("p");
        dates.className = "trip-dates";

        dates.textContent =
            `📅 ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;

        // Budget.

        const budget = document.createElement("p");
        budget.className = "trip-budget";

        budget.textContent = `Budget: ${formatBudget(trip.budget)}`;

        card.append(header, destination, stopsInfo, dates, budget);

        // Apertura popup.

        card.addEventListener("click", () => {
            showTripDetails(trip);
        });

        // Supporto tastiera.

        card.addEventListener("keydown", event => {

            if (
                event.target === card &&
                (event.key === "Enter" || event.key === " ")
            ) {

                event.preventDefault();

                showTripDetails(trip);
            }
        });

        return card;
    }


    // =========================================
    // 8. MOSTRA I VIAGGI
    // =========================================

    function renderTrips(container, trips, status) {

        if (!container) return;

        container.replaceChildren();

        if (trips.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "trips-empty";
            emptyMessage.textContent =
                "Non ci sono ancora viaggi in questa categoria.";

            container.appendChild(emptyMessage);

            return;
        }

        trips.forEach(trip => {

            container.appendChild(
                createTripCard(trip, status)
            );
        });
    }


    // =========================================
    // 9. CARICA I VIAGGI DAL BACKEND
    // =========================================

    async function loadTrips() {

        try {

            const response = await fetch("/api/trips");

            if (!response.ok) {
                throw new Error("Impossibile recuperare i viaggi.");
            }

            const trips = await response.json();

            if (!Array.isArray(trips)) {
                throw new Error("La risposta del server non è valida.");
            }

            const future = [];
            const ongoing = [];
            const past = [];

            trips.forEach(trip => {

                if (trip.startDate > todayString) {

                    future.push(trip);

                } else if (trip.endDate < todayString) {

                    past.push(trip);

                } else {

                    ongoing.push(trip);
                }
            });


            // Ordina i viaggi.

            future.sort((a, b) =>
                a.startDate.localeCompare(b.startDate)
            );

            ongoing.sort((a, b) =>
                a.startDate.localeCompare(b.startDate)
            );

            past.sort((a, b) =>
                b.startDate.localeCompare(a.startDate)
            );


            // Aggiorna i contatori.

            if (futureCount) futureCount.textContent = future.length;
            if (ongoingCount) ongoingCount.textContent = ongoing.length;
            if (pastCount) pastCount.textContent = past.length;


            // Mostra le card.

            renderTrips(futureTrips, future, {
                label: "Da fare",
                className: "status-future"
            });

            renderTrips(ongoingTrips, ongoing, {
                label: "In corso",
                className: "status-ongoing"
            });

            renderTrips(pastTrips, past, {
                label: "Completato",
                className: "status-past"
            });

            console.log("Viaggi caricati:", trips);

        } catch (error) {

            console.error("Errore nel caricamento dei viaggi:", error);

            [
                futureTrips,
                ongoingTrips,
                pastTrips
            ].forEach(container => {

                if (container) {
                    container.textContent =
                        "Errore nel caricamento dei viaggi.";
                }
            });
        }
    }


    // =========================================
    // 10. AVVIO
    // =========================================

    loadTrips();

    console.log("Pagina I miei viaggi inizializzata correttamente!");

});