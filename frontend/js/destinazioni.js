
document.addEventListener("DOMContentLoaded", () => {

    const futureTrips = document.querySelector("#future-trips");
    const ongoingTrips = document.querySelector("#ongoing-trips");
    const pastTrips = document.querySelector("#past-trips");

    const today = new Date();
    const todayString =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    // FORMATTA LE DATE
    function formatDate(dateString) {
        const [year, month, day] = dateString.split("-");
        return `${day}/${month}/${year}`;
    }

    // FORMATTA IL BUDGET
    function formatBudget(budgetInCents) {
        return new Intl.NumberFormat("it-IT", {
            style: "currency",
            currency: "EUR"
        }).format(budgetInCents / 100);
    }

    // CREA UNA CARD
    function createTripCard(trip, status) {

        const card = document.createElement("article");
        card.className = "trip-card";

        const header = document.createElement("div");
        header.className = "trip-card-header";

        const title = document.createElement("h3");
        title.textContent = trip.name;

        const badge = document.createElement("span");
        badge.className = `trip-status ${status.className}`;
        badge.textContent = status.label;

        header.append(title, badge);

        const destination = document.createElement("p");
        destination.textContent = `📍 ${trip.destination}`;

        const dates = document.createElement("p");
        dates.textContent =
            `📅 ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;

        const budget = document.createElement("p");
        budget.className = "trip-budget";
        budget.textContent = `Budget: ${formatBudget(trip.budget)}`;

        card.append(header, destination, dates, budget);

        return card;
    }

    // MOSTRA I VIAGGI
    function renderTrips(container, trips, status) {

        container.replaceChildren();

        if (trips.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "trips-empty";
            emptyMessage.textContent = "Non ci sono ancora viaggi in questa categoria.";

            container.appendChild(emptyMessage);
            return;
        }

        trips.forEach(trip => {
            container.appendChild(createTripCard(trip, status));
        });
    }

    // CARICA I VIAGGI DAL BACKEND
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
            future.sort((a, b) => a.startDate.localeCompare(b.startDate));

            ongoing.sort((a, b) => a.startDate.localeCompare(b.startDate));

            past.sort((a, b) => b.startDate.localeCompare(a.startDate));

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

            futureTrips.textContent = "Errore nel caricamento dei viaggi.";
            ongoingTrips.textContent = "Errore nel caricamento dei viaggi.";
            pastTrips.textContent = "Errore nel caricamento dei viaggi.";

        }
    }

    loadTrips();

});
