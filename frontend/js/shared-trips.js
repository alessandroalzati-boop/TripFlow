
const searchForm = document.getElementById("search-shared-form");
const publishForm = document.getElementById("publish-shared-form");

const resultsContainer = document.getElementById("shared-results");
const searchMessage = document.getElementById("search-message");
const publishMessage = document.getElementById("publish-message");

const resultsCount = document.querySelector(".shared-results-count");

// Chiave utilizzata per salvare i token nel browser.
const OWNER_TOKENS_KEY = "tripflow_owner_tokens";

// Recupera i token degli annunci pubblicati da questo browser.
function getOwnerTokens() {
    try {
        return JSON.parse(localStorage.getItem(OWNER_TOKENS_KEY)) || {};
    } catch {
        return {};
    }
}

// Salva i token nel browser.
function saveOwnerToken(tripId, token) {
    const tokens = getOwnerTokens();

    tokens[tripId] = token;

    localStorage.setItem(
        OWNER_TOKENS_KEY,
        JSON.stringify(tokens)
    );
}

// Rimuove il token dopo l'eliminazione.
function removeOwnerToken(tripId) {
    const tokens = getOwnerTokens();

    delete tokens[tripId];

    localStorage.setItem(
        OWNER_TOKENS_KEY,
        JSON.stringify(tokens)
    );
}

// Carica e mostra i viaggi disponibili.
async function loadSharedTrips(filters = {}) {
    const params = new URLSearchParams();

    if (filters.origin) params.set("origin", filters.origin);
    if (filters.destination) params.set("destination", filters.destination);
    if (filters.date) params.set("date", filters.date);

    const query = params.toString();

    const url = query
        ? `/api/shared-trips?${query}`
        : "/api/shared-trips";

    resultsContainer.querySelector(".shared-empty")?.remove();
    resultsContainer.querySelector(".shared-trip-list")?.remove();

    resultsCount.textContent = "Caricamento...";

    try {
        const response = await fetch(url);
        const responseText = await response.text();

        let data = {};

        try {
            data = JSON.parse(responseText);
        } catch {
            data = { message: responseText };
        }

        if (!response.ok) {
            throw new Error(data.message || "Errore durante il caricamento.");
        }

        const trips = data.trips || [];

        resultsCount.textContent =
            `${trips.length} ${trips.length === 1 ? "viaggio trovato" : "viaggi trovati"}`;

        if (trips.length === 0) {
            showEmptyResults(
                "Nessun viaggio trovato",
                "Prova a modificare i criteri di ricerca."
            );

            return;
        }

        const list = document.createElement("div");
        list.className = "shared-trip-list";

        trips.forEach(trip => {
            list.appendChild(createTripCard(trip));
        });

        resultsContainer.appendChild(list);

    } catch (error) {
        resultsCount.textContent = "Errore";

        showEmptyResults(
            "Impossibile caricare i viaggi",
            error.message
        );
    }
}

// Crea una scheda per ogni viaggio.
function createTripCard(trip) {
    const card = document.createElement("article");
    card.className = "shared-trip-card";

    const transportIcons = {
        Auto: "🚗",
        Treno: "🚆",
        Autobus: "🚌",
        Aereo: "✈️"
    };

    const icon = transportIcons[trip.transport] || "🧳";

    const date = new Date(`${trip.travel_date}T00:00:00`)
        .toLocaleDateString("it-IT", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });

    const cost = Number(trip.cost_per_person).toLocaleString("it-IT", {
        style: "currency",
        currency: "EUR"
    });

    const heading = document.createElement("div");
    heading.className = "shared-trip-card-heading";

    const route = document.createElement("h3");
    route.textContent = `${trip.origin} → ${trip.destination}`;

    const transport = document.createElement("span");
    transport.className = "shared-trip-transport";
    transport.textContent = `${icon} ${trip.transport}`;

    heading.append(route, transport);

    const details = document.createElement("div");
    details.className = "shared-trip-details";

    const dateText = document.createElement("span");
    dateText.textContent = `📅 ${date}`;

    const timeText = document.createElement("span");
    timeText.textContent = `🕒 ${trip.departure_time}`;

    const seatsText = document.createElement("span");
    seatsText.textContent = `💺 ${trip.seats_available} posti disponibili`;

    details.append(dateText, timeText, seatsText);

    const footer = document.createElement("div");
    footer.className = "shared-trip-card-footer";

    const price = document.createElement("strong");
    price.textContent = `${cost} / persona`;

    const note = document.createElement("span");
    note.textContent = "Annuncio pubblicato";

    footer.append(price, note);

    // Controlla se questo browser possiede il token dell'annuncio.
    const tokens = getOwnerTokens();
    const ownerToken = tokens[trip.id];

    if (ownerToken) {
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "shared-delete-button";
        deleteButton.textContent = "🗑️ Elimina annuncio";

        deleteButton.addEventListener("click", () => {
            deleteSharedTrip(trip.id, ownerToken, deleteButton);
        });

        footer.appendChild(deleteButton);
    }

    card.append(heading, details, footer);

    return card;
}

// Elimina un annuncio utilizzando il token del proprietario.
async function deleteSharedTrip(tripId, ownerToken, button) {
    const confirmed = window.confirm(
        "Vuoi davvero eliminare questo annuncio? L'operazione non può essere annullata."
    );

    if (!confirmed) {
        return;
    }

    button.disabled = true;
    button.textContent = "Eliminazione...";

    try {
        const response = await fetch(
            `/api/shared-trips?id=${encodeURIComponent(tripId)}`,
            {
                method: "DELETE",
                headers: {
                    "X-Owner-Token": ownerToken
                }
            }
        );

        const responseText = await response.text();

        let data = {};

        try {
            data = JSON.parse(responseText);
        } catch {
            data = { message: responseText };
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Impossibile eliminare l'annuncio."
            );
        }

        // Elimina il token salvato nel browser.
        removeOwnerToken(tripId);

        alert("Annuncio eliminato correttamente!");

        // Aggiorna la lista.
        await loadSharedTrips();

    } catch (error) {
        alert(error.message);

        button.disabled = false;
        button.textContent = "🗑️ Elimina annuncio";
    }
}

// Mostra il messaggio quando non ci sono risultati.
function showEmptyResults(title, message) {
    const empty = document.createElement("div");
    empty.className = "shared-empty";

    const icon = document.createElement("div");
    icon.className = "shared-empty-icon";
    icon.textContent = "🧳";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    empty.append(icon, heading, paragraph);

    resultsContainer.appendChild(empty);
}

// Ricerca dei viaggi.
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    searchMessage.textContent = "Ricerca in corso...";

    const filters = {
        origin: document.getElementById("search-origin").value.trim(),
        destination: document.getElementById("search-destination").value.trim(),
        date: document.getElementById("search-date").value
    };

    await loadSharedTrips(filters);

    searchMessage.textContent = "Ricerca completata.";
});

// Pubblicazione di un nuovo viaggio.
publishForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    publishMessage.textContent = "Pubblicazione in corso...";

    // Recupera il numero di telefono.
    const phone = document.getElementById("publish-phone").value.trim();

    // Controlla il formato del numero.
    const phonePattern = /^\+?[0-9]{9,15}$/;

    if (!phonePattern.test(phone)) {
        publishMessage.textContent =
            "❌ Inserisci un numero di telefono valido.";

        return;
    }

    // Raccoglie i dati del viaggio.
    const trip = {
        origin: document.getElementById("publish-origin").value.trim(),
        destination: document.getElementById("publish-destination").value.trim(),
        travel_date: document.getElementById("publish-date").value,
        departure_time: document.getElementById("publish-time").value,
        transport: document.getElementById("publish-transport").value,
        seats_available: Number(document.getElementById("publish-seats").value),
        cost_per_person: Number(document.getElementById("publish-cost").value),
        owner_phone: phone
    };

    try {
        const response = await fetch("/api/shared-trips", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(trip)
        });

        const responseText = await response.text();

        let data = {};

        try {
            data = JSON.parse(responseText);
        } catch {
            data = { message: responseText };
        }

        if (!response.ok) {
            throw new Error(data.message || "Errore durante la pubblicazione.");
        }

        // Recupera il token restituito dal backend.
        const ownerToken = data.owner_token;

        // Recupera l'ID del viaggio dalla risposta.
        const createdTrip = data.trip || data;
        const tripId = createdTrip.id;

        if (!ownerToken || !tripId) {
            throw new Error(
                "Viaggio pubblicato, ma non è stato possibile recuperare il token del proprietario."
            );
        }

        // Salva il token nel browser.
        saveOwnerToken(tripId, ownerToken);

        publishMessage.textContent =
            "✅ Viaggio pubblicato correttamente! Ora puoi gestire il tuo annuncio.";

        publishForm.reset();

        // Aggiorna subito gli annunci.
        await loadSharedTrips();

    } catch (error) {
        publishMessage.textContent = `❌ ${error.message}`;
    }
});

// Carica gli annunci quando si apre la pagina.
loadSharedTrips();
