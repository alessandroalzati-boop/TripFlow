document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. ELEMENTI PRINCIPALI
    // =========================================

    const header = document.querySelector("header");
    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelector(".nav-links");

    const tripsList = document.querySelector("#trips-list");
    const tripForm = document.querySelector("#trip-form");
    const tripMessage = document.querySelector("#trip-message");
    const tripStopsContainer = document.querySelector("#trip-stops");

    const originInput = document.querySelector("#trip-origin");
    const destinationInput = document.querySelector("#trip-destination");

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    // =========================================
    // 2. FUNZIONI GENERALI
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

    function normalizeCity(city) {

        return String(city || "")
            .trim()
            .toLocaleLowerCase("it-IT");
    }

    // Gestisce le tappe anche se arrivano come stringa JSON.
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

    // Crea il percorso completo.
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
    // 3. HEADER DINAMICO
    // =========================================

    function updateHeader() {

        if (!header) return;

        header.classList.toggle("scrolled", window.scrollY > 50);
    }

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    updateHeader();


    // =========================================
    // 4. MENU RESPONSIVE
    // =========================================

    if (navbar && navLinks) {

        const menuButton = document.createElement("button");

        menuButton.className = "menu-toggle";
        menuButton.type = "button";
        menuButton.setAttribute("aria-label", "Apri il menu");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-controls", "main-navigation");

        menuButton.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;

        navLinks.id = "main-navigation";

        navbar.insertBefore(menuButton, navLinks);

        function closeMenu() {

            navLinks.classList.remove("is-open");
            menuButton.classList.remove("active");

            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Apri il menu");
        }

        menuButton.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("is-open");

            menuButton.classList.toggle("active", isOpen);
            menuButton.setAttribute("aria-expanded", String(isOpen));

            menuButton.setAttribute(
                "aria-label",
                isOpen ? "Chiudi il menu" : "Apri il menu"
            );
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", event => {

            if (
                !navbar.contains(event.target) &&
                navLinks.classList.contains("is-open")
            ) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 900) {
                closeMenu();
            }
        });
    }


    // =========================================
    // 5. PULSANTE TORNA IN ALTO
    // =========================================

    const backToTop = document.createElement("button");

    backToTop.className = "back-to-top";
    backToTop.type = "button";
    backToTop.setAttribute("aria-label", "Torna in alto");
    backToTop.textContent = "↑";

    document.body.appendChild(backToTop);

    function updateBackToTop() {

        backToTop.classList.toggle("show", window.scrollY > 400);
    }

    window.addEventListener("scroll", updateBackToTop, {
        passive: true
    });

    updateBackToTop();

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? "instant" : "smooth"
        });
    });


    // =========================================
    // 6. SCORRIMENTO LINK INTERNI
    // =========================================

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "instant" : "smooth",
                block: "start"
            });
        });
    });


    // =========================================
    // 7. ANIMAZIONI SCROLL REVEAL
    // =========================================

    const animatedElements = document.querySelectorAll(
        ".hero-text, .hero-visual, .section-heading, " +
        ".feature-card, .step-card, .trip-form-heading, " +
        ".trip-form, .trips-list"
    );

    if (!prefersReducedMotion && "IntersectionObserver" in window) {

        const observer = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        animatedElements.forEach(element => {

            element.classList.add("reveal");
            observer.observe(element);
        });
    }


    // =========================================
    // 8. CONTROLLO TAPPE DUPLICATE
    // =========================================

    function validateStopInput(input) {

        const city = normalizeCity(input.value);

        const origin = normalizeCity(originInput?.value);
        const destination = normalizeCity(destinationInput?.value);

        const duplicate =
            city !== "" &&
            (city === origin || city === destination);

        input.setCustomValidity(
            duplicate
                ? "Questa città è già presente come partenza o destinazione finale."
                : ""
        );

        input.classList.toggle("input-error", duplicate);

        return !duplicate;
    }

    function validateAllStops() {

        if (!tripStopsContainer) return true;

        let valid = true;

        tripStopsContainer.querySelectorAll("input").forEach(input => {

            if (!validateStopInput(input)) {
                valid = false;
            }
        });

        return valid;
    }

    function updateAllStopValidations() {

        if (!tripStopsContainer) return;

        tripStopsContainer.querySelectorAll("input").forEach(input => {
            validateStopInput(input);
        });
    }

    originInput?.addEventListener("input", updateAllStopValidations);
    destinationInput?.addEventListener("input", updateAllStopValidations);


    // =========================================
    // 9. AGGIUNTA E RIMOZIONE TAPPE
    // =========================================

    function updateStopNumbers() {

        if (!tripStopsContainer) return;

        const items = tripStopsContainer.querySelectorAll(
            ".trip-stop-item"
        );

        items.forEach((item, index) => {

            const label = item.querySelector("label");

            if (label) {
                label.textContent = `Tappa intermedia ${index + 1}`;
            }
        });
    }

    function addTripStop() {

        if (!tripStopsContainer) return;

        const stopNumber =
            tripStopsContainer.querySelectorAll(".trip-stop-item").length + 1;

        const stopGroup = document.createElement("div");
        stopGroup.className = "form-group trip-stop-item";

        const stopLabel = document.createElement("label");
        stopLabel.textContent = `Tappa intermedia ${stopNumber}`;

        const stopRow = document.createElement("div");
        stopRow.className = "trip-stop-row";

        const stopInput = document.createElement("input");

        stopInput.type = "text";
        stopInput.name = "stops";
        stopInput.placeholder = "Es. Milano";
        stopInput.autocomplete = "off";
        stopInput.required = true;

        stopInput.addEventListener("input", () => {
            validateStopInput(stopInput);
        });

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.className = "remove-stop-button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", "Rimuovi questa tappa");
        removeButton.title = "Rimuovi tappa";

        stopRow.append(stopInput, removeButton);
        stopGroup.append(stopLabel, stopRow);

        tripStopsContainer.appendChild(stopGroup);

        stopInput.focus();

        updateStopNumbers();
    }

    document.addEventListener("click", event => {

        if (event.target.closest("#add-trip-stop")) {

            event.preventDefault();

            addTripStop();

            return;
        }

        const removeButton = event.target.closest(".remove-stop-button");

        if (removeButton) {

            const stopGroup = removeButton.closest(".trip-stop-item");

            stopGroup?.remove();

            updateStopNumbers();
            updateAllStopValidations();
        }
    });


    // =========================================
    // 10. CREAZIONE POPUP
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
    // 11. CHIUSURA POPUP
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
    // 12. MOSTRA DETTAGLI E PERCORSO COMPLETO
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

        // Sezione percorso.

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
    // 13. ELIMINAZIONE VIAGGIO
    // =========================================

    async function deleteTrip(tripId, tripName) {

        const confirmed = window.confirm(
            `Vuoi davvero eliminare il viaggio "${tripName}"?`
        );

        if (!confirmed) return;

        try {

            const response = await fetch(`/api/trips/${tripId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            closeTripModal();

            await loadTrips();

        } catch (error) {

            console.error("Errore durante l'eliminazione:", error);

            alert("Non è stato possibile eliminare il viaggio. Riprova.");
        }
    }


    // =========================================
    // 14. CREAZIONE CARD VIAGGIO
    // =========================================

    function createTripCard(trip) {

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

        const deleteButton = document.createElement("button");

        deleteButton.className = "trip-delete-button";
        deleteButton.type = "button";
        deleteButton.setAttribute(
            "aria-label",
            `Elimina il viaggio ${trip.name}`
        );

        deleteButton.title = "Elimina viaggio";

        deleteButton.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 6h18"></path>
                <path d="M8 6V4h8v2"></path>
                <path d="M19 6l-1 14H6L5 6"></path>
                <path d="M10 11v5"></path>
                <path d="M14 11v5"></path>
            </svg>
        `;

        deleteButton.addEventListener("click", event => {

            event.stopPropagation();

            deleteTrip(trip.id, trip.name);
        });

        header.append(title, deleteButton);

        // Percorso completo nella scheda.

        const destination = document.createElement("p");
        destination.className = "trip-destination";

        const completeRoute = getCompleteRoute(trip);

        destination.textContent = completeRoute.length > 0
            ? `📍 ${completeRoute.join(" → ")}`
            : "📍 Percorso non disponibile";

        // Informazioni tappe.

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

        card.addEventListener("click", () => {
            showTripDetails(trip);
        });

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
    // 15. CARICAMENTO VIAGGI
    // =========================================

    async function loadTrips() {

        if (!tripsList) return;

        tripsList.textContent = "Caricamento dei viaggi...";

        try {

            const response = await fetch("/api/trips");

            if (!response.ok) {
                throw new Error("Errore nel recupero dei viaggi.");
            }

            const trips = await response.json();

            tripsList.replaceChildren();

            if (!Array.isArray(trips) || trips.length === 0) {

                const emptyMessage = document.createElement("p");

                emptyMessage.className = "trips-empty";
                emptyMessage.textContent =
                    "Non hai ancora creato nessun viaggio.";

                tripsList.appendChild(emptyMessage);

                return;
            }

            trips.forEach(trip => {
                tripsList.appendChild(createTripCard(trip));
            });

            console.log("Viaggi caricati:", trips);

        } catch (error) {

            console.error("Errore nel caricamento dei viaggi:", error);

            tripsList.textContent =
                "Non è stato possibile caricare i viaggi. Riprova.";
        }
    }

    loadTrips();


    // =========================================
    // 16. CREAZIONE NUOVO VIAGGIO
    // =========================================

    if (tripForm && tripMessage) {

        tripForm.addEventListener("submit", async event => {

            event.preventDefault();

            const name = document.querySelector("#trip-name").value.trim();
            const origin = originInput.value.trim();
            const destination = destinationInput.value.trim();

            const startDate = document.querySelector("#trip-start").value;
            const endDate = document.querySelector("#trip-end").value;

            const stops = Array.from(
                document.querySelectorAll("#trip-stops input")
            ).map(input => input.value.trim());

            const budgetInEuro = Number(
                document.querySelector("#trip-budget").value
            );

            if (!name || !origin || !destination) {

                tripMessage.textContent =
                    "Completa il nome, la partenza e la destinazione.";

                return;
            }

            if (
                !Number.isFinite(budgetInEuro) ||
                budgetInEuro <= 0
            ) {

                tripMessage.textContent = "Inserisci un budget valido.";
                return;
            }

            if (!startDate || !endDate || endDate < startDate) {

                tripMessage.textContent =
                    "Controlla le date di partenza e ritorno.";

                return;
            }

            if (stops.some(stop => stop === "")) {

                tripMessage.textContent =
                    "Completa oppure rimuovi le tappe intermedie vuote.";

                return;
            }

            if (!validateAllStops()) {

                tripMessage.textContent =
                    "Una tappa coincide con la partenza o la destinazione finale.";

                return;
            }

            const allCities = [
                normalizeCity(origin),
                ...stops.map(normalizeCity),
                normalizeCity(destination)
            ];

            if (new Set(allCities).size !== allCities.length) {

                tripMessage.textContent =
                    "Non puoi inserire due volte la stessa città nel percorso.";

                return;
            }

            const tripData = {
                name,
                origin,
                stops,
                destination,
                startDate,
                endDate,
                budget: budgetInEuro
            };

            const submitButton = tripForm.querySelector(
                'button[type="submit"]'
            );

            try {

                if (submitButton) {
                    submitButton.disabled = true;
                    submitButton.textContent = "Creazione in corso...";
                }

                tripMessage.textContent = "Invio dei dati in corso...";

                const response = await fetch("/api/trips", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(tripData)
                });

                if (!response.ok) {
                    throw new Error(await response.text());
                }

                const createdTrip = await response.json();

                tripMessage.textContent =
                    `Viaggio "${createdTrip.name}" creato correttamente!`;

                console.log("Viaggio creato:", createdTrip);

                tripForm.reset();

                if (tripStopsContainer) {
                    tripStopsContainer.replaceChildren();
                }

                await loadTrips();

            } catch (error) {

                console.error("Errore nella creazione del viaggio:", error);

                tripMessage.textContent =
                    "Non è stato possibile creare il viaggio. Riprova.";

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "Crea il mio viaggio →";
                }
            }
        });
    }


    console.log("TripFlow Home inizializzata correttamente!");

});