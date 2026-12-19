
document.addEventListener("DOMContentLoaded", async () => {

    // =========================================
    // 1. ELEMENTI HTML
    // =========================================

    const tripInformation = document.querySelector("#trip-information");

    const placeSearch = document.querySelector("#place-search");
    const searchButton = document.querySelector("#search-place");
    const searchResults = document.querySelector("#search-results");

    const mapMessage = document.querySelector("#map-message");

    const stopsContainer = document.querySelector("#itinerary-stops");
    const clearButton = document.querySelector("#clear-stops");

    const planName = document.querySelector("#plan-name");
    const planTransport = document.querySelector("#plan-transport");
    const saveButton = document.querySelector("#save-itinerary");
    const saveMessage = document.querySelector("#save-message");

    // =========================================
    // 2. RECUPERO ID VIAGGIO
    // =========================================

    const parameters = new URLSearchParams(window.location.search);
    const tripId = parameters.get("tripId");

    if (!tripId || !/^\d+$/.test(tripId)) {
        tripInformation.textContent = "Viaggio non valido.";
        return;
    }

    let trip;

    try {
        const response = await fetch(`/api/trips/${tripId}`);

        if (!response.ok) {
            throw new Error("Viaggio non trovato.");
        }

        trip = await response.json();

        tripInformation.textContent =
            `Viaggio: ${trip.name} | ${trip.origin} → ${trip.destination}`;

    } catch (error) {
        console.error(error);

        tripInformation.textContent =
            "Impossibile caricare il viaggio.";

        return;
    }

    // =========================================
    // 3. CONTROLLO LEAFLET
    // =========================================

    if (typeof L === "undefined") {
        mapMessage.textContent =
            "Impossibile caricare la mappa. Controlla la connessione.";

        mapMessage.classList.add("error");
        return;
    }

    // =========================================
    // 4. INIZIALIZZAZIONE MAPPA
    // =========================================

    const map = L.map("itinerary-map").setView(
        [41.9028, 12.4964],
        6
    );

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    ).addTo(map);

    // =========================================
    // 5. VARIABILI
    // =========================================

    let stops = [];
    let lastSearchTime = 0;
    let saving = false;

    // =========================================
    // 6. MESSAGGI
    // =========================================

    function showMessage(message, isError = false) {
        mapMessage.textContent = message;
        mapMessage.classList.toggle("error", isError);
    }

    // =========================================
    // 7. RICERCA LOCALITÀ
    // =========================================

    async function searchPlace() {

        const query = placeSearch.value.trim();

        searchResults.replaceChildren();

        if (query.length < 3) {
            showMessage(
                "Inserisci almeno 3 caratteri per cercare.",
                true
            );
            return;
        }

        const now = Date.now();

        if (now - lastSearchTime < 1100) {
            showMessage(
                "Attendi un secondo prima di effettuare un'altra ricerca.",
                true
            );
            return;
        }

        lastSearchTime = now;

        searchButton.disabled = true;
        searchButton.textContent = "Ricerca in corso...";

        showMessage("Ricerca della località in corso...");

        try {

            const url =
                "https://nominatim.openstreetmap.org/search" +
                "?format=jsonv2" +
                "&limit=5" +
                "&q=" + encodeURIComponent(query);

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Errore durante la ricerca.");
            }

            const places = await response.json();

            renderSearchResults(places);

        } catch (error) {
            console.error(error);

            showMessage(
                "Non è stato possibile effettuare la ricerca.",
                true
            );

        } finally {
            searchButton.disabled = false;
            searchButton.textContent = "Cerca località";
        }
    }

    // =========================================
    // 8. MOSTRA RISULTATI
    // =========================================

    function renderSearchResults(places) {

        searchResults.replaceChildren();

        if (!Array.isArray(places) || places.length === 0) {
            showMessage("Nessuna località trovata.", true);
            return;
        }

        showMessage("Seleziona una località da aggiungere.");

        places.forEach(place => {

            const item = document.createElement("div");
            item.classList.add("search-result-item");

            const name = document.createElement("p");
            name.textContent = place.display_name;

            const button = document.createElement("button");
            button.type = "button";
            button.classList.add("btn-primary");
            button.textContent = "Aggiungi tappa";

            button.addEventListener("click", () => {
                addStop(place);
            });

            item.appendChild(name);
            item.appendChild(button);

            searchResults.appendChild(item);
        });
    }

    // =========================================
    // 9. AGGIUNTA TAPPA
    // =========================================

    function addStop(place) {

        const latitude = Number(place.lat);
        const longitude = Number(place.lon);

        if (!Number.isFinite(latitude) ||
            !Number.isFinite(longitude)) {

            showMessage("Coordinate della località non valide.", true);
            return;
        }

        const alreadyExists = stops.some(stop =>
            stop.placeId === String(place.place_id)
        );

        if (alreadyExists) {
            showMessage("Questa località è già presente.", true);
            return;
        }

        const stop = {

            id: Date.now() + Math.random(),

            placeId: String(place.place_id),

            name: place.name || place.display_name,

            address: place.display_name,

            latitude: latitude,

            longitude: longitude,

            marker: null
        };

        stop.marker = L.marker([
            latitude,
            longitude
        ]).addTo(map);

        const popupContent = document.createElement("strong");
        popupContent.textContent = stop.name;

        stop.marker.bindPopup(popupContent);

        stops.push(stop);

        renderStops();

        map.setView([
            latitude,
            longitude
        ], 13);

        stop.marker.openPopup();

        showMessage("Tappa aggiunta correttamente!");
    }

    // =========================================
    // 10. VISUALIZZAZIONE TAPPE
    // =========================================

    function renderStops() {

        stopsContainer.replaceChildren();

        if (stops.length === 0) {

            const message = document.createElement("p");
            message.classList.add("empty-stops");
            message.textContent =
                "Non hai ancora aggiunto tappe.";

            stopsContainer.appendChild(message);
            return;
        }

        stops.forEach((stop, index) => {

            const item = document.createElement("div");
            item.classList.add("itinerary-stop-item");

            const info = document.createElement("div");
            info.classList.add("itinerary-stop-info");

            const name = document.createElement("strong");
            name.textContent = `${index + 1}. ${stop.name}`;

            const address = document.createElement("span");
            address.textContent = stop.address;

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.classList.add("remove-stop");
            removeButton.textContent = "Rimuovi";

            removeButton.addEventListener("click", () => {
                removeStop(stop.id);
            });

            info.appendChild(name);
            info.appendChild(address);

            item.appendChild(info);
            item.appendChild(removeButton);

            stopsContainer.appendChild(item);
        });
    }

    // =========================================
    // 11. RIMOZIONE TAPPA
    // =========================================

    function removeStop(stopId) {

        const index = stops.findIndex(
            stop => stop.id === stopId
        );

        if (index === -1) {
            return;
        }

        map.removeLayer(stops[index].marker);

        stops.splice(index, 1);

        renderStops();

        showMessage("Tappa rimossa correttamente.");
    }

    // =========================================
    // 12. SVUOTA ITINERARIO
    // =========================================

    function clearStops() {

        stops.forEach(stop => {
            map.removeLayer(stop.marker);
        });

        stops = [];

        searchResults.replaceChildren();

        renderStops();

        showMessage("Tutte le tappe sono state rimosse.");
    }

    // =========================================
    // 13. SALVATAGGIO SQLITE
    // =========================================

    async function saveItinerary() {

        if (saving) {
            return;
        }

        if (stops.length === 0) {

            saveMessage.textContent =
                "Aggiungi almeno una tappa prima di salvare.";

            return;
        }

        const name = planName.value.trim() || "Il mio itinerario";

        const transport = planTransport.value;

        const itineraryData = {

            tripId: Number(tripId),

            name: name,

            transport: transport,

            stops: stops.map((stop, index) => ({

                position: index + 1,

                placeId: stop.placeId,

                name: stop.name,

                address: stop.address,

                latitude: stop.latitude,

                longitude: stop.longitude

            }))
        };

        saving = true;

        saveButton.disabled = true;
        saveButton.textContent = "Salvataggio...";

        saveMessage.textContent = "";

        try {

            const response = await fetch("/api/itinerary-plans", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(itineraryData)

            });

            if (!response.ok) {

                const errorText = await response.text();

                throw new Error(errorText);
            }

            const savedItinerary = await response.json();

            saveMessage.textContent =
                `Itinerario "${savedItinerary.name}" salvato correttamente!`;

            showMessage("Percorso salvato nel database SQLite!");

        } catch (error) {

            console.error("Errore salvataggio:", error);

            saveMessage.textContent =
                "Errore durante il salvataggio. Riprova.";

        } finally {

            saving = false;

            saveButton.disabled = false;
            saveButton.textContent = "Salva itinerario";
        }
    }

    // =========================================
    // 14. EVENTI
    // =========================================

    searchButton.addEventListener("click", searchPlace);

    placeSearch.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            searchPlace();
        }
    });

    clearButton.addEventListener("click", clearStops);

    saveButton.addEventListener("click", saveItinerary);

    // =========================================
    // 15. AGGIORNAMENTO MAPPA
    // =========================================

    setTimeout(() => {
        map.invalidateSize();
    }, 200);

    renderStops();

});
