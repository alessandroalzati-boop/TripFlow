
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. ELEMENTI PRINCIPALI
    // =========================================

    const futureTrips = document.querySelector("#future-trips");
    const ongoingTrips = document.querySelector("#ongoing-trips");
    const pastTrips = document.querySelector("#past-trips");

    const today = new Date();
    const todayString =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;


    // =========================================
    // 2. FORMATTAZIONE
    // =========================================

    function formatDate(dateString) {

        if (!dateString) return "Data non disponibile";

        const [year, month, day] = dateString.split("-");

        return `${day}/${month}/${year}`;
    }

    function formatBudget(budget) {

        return new Intl.NumberFormat("it-IT", {
            style: "currency",
            currency: "EUR"
        }).format(Number(budget) || 0);
    }


    // =========================================
    // 3. CREAZIONE POPUP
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
    // 4. CHIUSURA POPUP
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
    // 5. MOSTRA DETTAGLI VIAGGIO
    // =========================================

    async function showTripDetails(tripId) {

        modalDetails.textContent = "Caricamento dei dettagli...";

        tripModal.classList.add("active");
        tripModal.setAttribute("aria-hidden", "false");

        document.body.classList.add("modal-open");

        try {

            const response = await fetch(`/api/trips/${tripId}`);

            if (!response.ok) {
                throw new Error("Impossibile recuperare i dettagli.");
            }

            const trip = await response.json();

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

                item.appendChild(detailLabel);
                item.appendChild(detailValue);

                modalDetails.appendChild(item);
            });

            const stops = Array.isArray(trip.stops)
                ? trip.stops.filter(stop => String(stop).trim() !== "")
                : [];

            const stopsTitle = document.createElement("h3");
            stopsTitle.textContent = "Tappe intermedie";

            modalDetails.appendChild(stopsTitle);

            if (stops.length > 0) {

                stops.forEach((stop, index) => {

                    const item = document.createElement("div");
                    item.className = "trip-detail-item";

                    const label = document.createElement("span");
                    label.className = "trip-detail-label";
                    label.textContent = `Tappa ${index + 1}`;

                    const value = document.createElement("strong");
                    value.textContent = stop;

                    item.appendChild(label);
                    item.appendChild(value);

                    modalDetails.appendChild(item);
                });

            } else {

                const emptyMessage = document.createElement("p");
                emptyMessage.textContent = "Nessuna tappa intermedia.";

                modalDetails.appendChild(emptyMessage);
            }

        } catch (error) {

            console.error("Errore nel recupero dei dettagli:", error);

            modalDetails.textContent =
                "Non è stato possibile caricare i dettagli del viaggio.";
        }
    }


    // =========================================
    // 6. CREA UNA CARD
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

        const destination = document.createElement("p");
        destination.className = "trip-destination";
        destination.textContent = `📍 ${trip.destination}`;

        const dates = document.createElement("p");
        dates.className = "trip-dates";
        dates.textContent =
            `📅 ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;

        const budget = document.createElement("p");
        budget.className = "trip-budget";
        budget.textContent = `Budget: ${formatBudget(trip.budget)}`;

        card.append(header, destination, dates, budget);

        // APERTURA POPUP CON IL MOUSE
        card.addEventListener("click", () => {
            showTripDetails(trip.id);
        });

        // APERTURA POPUP CON LA TASTIERA
        card.addEventListener("keydown", event => {

            if (event.target === card &&
                (event.key === "Enter" || event.key === " ")) {

                event.preventDefault();

                showTripDetails(trip.id);
            }
        });

        return card;
    }


    // =========================================
    // 7. MOSTRA I VIAGGI
    // =========================================

    function renderTrips(container, trips, status) {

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
            container.appendChild(createTripCard(trip, status));
        });
    }


    // =========================================
    // 8. CARICA I VIAGGI DAL BACKEND
    // =========================================

    async function loadTrips() {

        try {

            const response = await fetch("/api/trips");

            if (!response.ok) {
                throw new Error("Impossibile recuperare i viaggi.");
            }

            const trips = await response.json();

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


            // ORDINA I VIAGGI PER DATA

            future.sort((a, b) =>
                a.startDate.localeCompare(b.startDate)
            );

            ongoing.sort((a, b) =>
                a.startDate.localeCompare(b.startDate)
            );

            past.sort((a, b) =>
                b.startDate.localeCompare(a.startDate)
            );


            // AGGIORNA I CONTATORI

            document.querySelector("#future-count").textContent = future.length;

            document.querySelector("#ongoing-count").textContent = ongoing.length;

            document.querySelector("#past-count").textContent = past.length;


            // MOSTRA LE CARD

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

        } catch (error) {

            console.error(error);

            futureTrips.textContent =
                "Errore nel caricamento dei viaggi.";

            ongoingTrips.textContent =
                "Errore nel caricamento dei viaggi.";

            pastTrips.textContent =
                "Errore nel caricamento dei viaggi.";
        }
    }


    // =========================================
    // 9. AVVIO
    // =========================================

    loadTrips();

    console.log("Pagina I miei viaggi inizializzata correttamente!");

});
