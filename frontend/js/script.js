
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. ELEMENTI PRINCIPALI
    // =========================================

    const header = document.querySelector("header");
    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelector(".nav-links");

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    // =========================================
    // 2. ANIMAZIONI SCROLL REVEAL
    // =========================================

    const animatedElements = document.querySelectorAll(
        ".hero-text, .hero-visual, .section-heading, " +
        ".feature-card, .step-card, .cta-content, " +
        ".trip-form-heading, .trip-form, .trips-list"
    );

    if (!prefersReducedMotion && "IntersectionObserver" in window) {

        animatedElements.forEach((element, index) => {

            element.classList.add("reveal");

            if (element.classList.contains("feature-card")) {
                element.style.transitionDelay = `${(index % 3) * 100}ms`;
            }

            if (element.classList.contains("step-card")) {
                element.style.transitionDelay = `${(index % 4) * 100}ms`;
            }
        });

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

        animatedElements.forEach(element => observer.observe(element));
    }


    // =========================================
    // 3. HEADER DINAMICO
    // =========================================

    function updateHeader() {

        if (!header) return;

        header.classList.toggle("scrolled", window.scrollY > 50);
    }

    window.addEventListener("scroll", updateHeader, { passive: true });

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

    window.addEventListener("scroll", updateBackToTop, { passive: true });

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
    // 7. EFFETTO HOVER PULSANTI
    // =========================================

    document.querySelectorAll(".btn, .nav-cta").forEach(button => {

        button.addEventListener("mouseenter", () => {
            button.classList.add("hover-effect");
        });

        button.addEventListener("mouseleave", () => {
            button.classList.remove("hover-effect");
        });
    });


    // =========================================
    // 8. FUNZIONI GENERALI
    // =========================================

    const tripsList = document.querySelector("#trips-list");

    const tripForm = document.querySelector("#trip-form");
    const tripMessage = document.querySelector("#trip-message");

    const tripStopsContainer = document.querySelector("#trip-stops");

    const originInput = document.querySelector("#trip-origin");
    const destinationInput = document.querySelector("#trip-destination");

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


    // =========================================
    // 9. CONTROLLO CITTA' DUPLICATE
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

        const stopInputs = tripStopsContainer.querySelectorAll("input");

        stopInputs.forEach(input => {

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
    // 10. GESTIONE TAPPE INTERMEDIE
    // =========================================

    function updateStopNumbers() {

        if (!tripStopsContainer) return;

        const stopItems = tripStopsContainer.querySelectorAll(
            ".trip-stop-item"
        );

        stopItems.forEach((item, index) => {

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

        stopRow.appendChild(stopInput);
        stopRow.appendChild(removeButton);

        stopGroup.appendChild(stopLabel);
        stopGroup.appendChild(stopRow);

        tripStopsContainer.appendChild(stopGroup);

        stopInput.focus();

        updateStopNumbers();
    }

    document.addEventListener("click", event => {

        const addButton = event.target.closest?.("#add-trip-stop");

        if (addButton) {

            event.preventDefault();

            addTripStop();

            return;
        }

        const removeButton = event.target.closest?.(".remove-stop-button");

        if (removeButton) {

            event.preventDefault();

            const stopGroup = removeButton.closest(".trip-stop-item");

            if (stopGroup) {
                stopGroup.remove();
                updateStopNumbers();
            }
        }
    });


    // =========================================
    // 11. POPUP DETTAGLI VIAGGIO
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
    // 12. CHIUSURA POPUP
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
    // 13. MOSTRA DETTAGLI VIAGGIO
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
    // 14. ELIMINA VIAGGIO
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

            console.log("Viaggio eliminato:", tripId);

        } catch (error) {

            console.error("Errore durante l'eliminazione:", error);

            alert("Non è stato possibile eliminare il viaggio. Riprova.");
        }
    }


    // =========================================
    // 15. CREA SCHEDA VIAGGIO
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

        const cardHeader = document.createElement("div");
        cardHeader.className = "trip-card-header";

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

        cardHeader.appendChild(title);
        cardHeader.appendChild(deleteButton);

        // Percorso completo

        const destination = document.createElement("p");
        destination.className = "trip-destination";

        const origin = trip.origin?.trim() || "Partenza non disponibile";

        const finalDestination =
            trip.destination?.trim() || "Destinazione non disponibile";

        const stops = Array.isArray(trip.stops)
            ? trip.stops.filter(stop =>
                typeof stop === "string" && stop.trim() !== ""
            )
            : [];

        const completeRoute = [
            origin,
            ...stops,
            finalDestination
        ];

        destination.textContent = `📍 ${completeRoute.join(" → ")}`;

        // Date

        const dates = document.createElement("p");
        dates.className = "trip-dates";

        dates.textContent =
            `📅 ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;

        // Budget

        const budget = document.createElement("p");
        budget.className = "trip-budget";

        budget.textContent = `Budget: ${formatBudget(trip.budget)}`;

        card.appendChild(cardHeader);
        card.appendChild(destination);

        // Informazioni sulle tappe

        const stopsInfo = document.createElement("p");
        stopsInfo.className = "trip-stops-info";

        if (stops.length > 0) {

            stopsInfo.textContent =
                `📌 Tappe intermedie: ${stops.join(" → ")}`;

        } else {

            stopsInfo.textContent = "📌 Nessuna tappa intermedia";
        }

        card.appendChild(stopsInfo);
        card.appendChild(dates);
        card.appendChild(budget);

        card.addEventListener("click", () => {
            showTripDetails(trip.id);
        });

        card.addEventListener("keydown", event => {

            if (
                event.target === card &&
                (event.key === "Enter" || event.key === " ")
            ) {

                event.preventDefault();

                showTripDetails(trip.id);
            }
        });

        return card;
    }


    // =========================================
    // 16. CARICA TUTTI I VIAGGI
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
    // 17. CREA NUOVO VIAGGIO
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

            if (!name) {

                tripMessage.textContent = "Inserisci il nome del viaggio.";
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

            if (!origin || !destination) {

                tripMessage.textContent =
                    "Inserisci il luogo di partenza e la destinazione finale.";

                return;
            }

            if (stops.some(stop => stop === "")) {

                tripMessage.textContent =
                    "Completa oppure rimuovi le tappe intermedie vuote.";

                return;
            }

            if (!validateAllStops()) {

                tripMessage.textContent =
                    "Una tappa intermedia coincide con la partenza o la destinazione finale.";

                return;
            }

            // Controlla anche che le tappe non siano duplicate tra loro.

            const normalizedStops = stops.map(normalizeCity);

            if (new Set(normalizedStops).size !== normalizedStops.length) {

                tripMessage.textContent =
                    "Non puoi inserire due volte la stessa città nelle tappe intermedie.";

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


    // =========================================
    // 18. AVVIO JAVASCRIPT
    // =========================================

    console.log("TripFlow JavaScript inizializzato correttamente!");

});
