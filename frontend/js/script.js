
document.addEventListener("DOMContentLoaded", () => {

    // 1. ELEMENTS
    const header = document.querySelector("header");
    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelector(".nav-links");

    // 2. SCROLL REVEAL ANIMATIONS

    const animatedElements = document.querySelectorAll(
        ".hero-text, .hero-visual, .section-heading, " +
        ".feature-card, .step-card, .cta-content, " +
        ".trip-form-heading, .trip-form, .trips-list"
    );

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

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

        animatedElements.forEach(element => {
            observer.observe(element);
        });
    }

    // 3. DYNAMIC HEADER ON SCROLL

    function updateHeader() {
        if (!header) return;

        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    }

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    updateHeader();

    // 4. MOBILE NAVIGATION MENU

    if (navbar && navLinks) {

        const menuButton = document.createElement("button");

        menuButton.className = "menu-toggle";
        menuButton.type = "button";
        menuButton.setAttribute("aria-label", "Open navigation menu");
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
            menuButton.setAttribute("aria-label", "Open navigation menu");
        }

        menuButton.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("is-open");

            menuButton.classList.toggle("active", isOpen);
            menuButton.setAttribute("aria-expanded", String(isOpen));

            menuButton.setAttribute(
                "aria-label",
                isOpen ? "Close navigation menu" : "Open navigation menu"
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

    // 5. BACK TO TOP BUTTON

    const backToTop = document.createElement("button");

    backToTop.className = "back-to-top";
    backToTop.type = "button";
    backToTop.setAttribute("aria-label", "Back to top");
    backToTop.innerHTML = "↑";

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

    // 6. SMOOTH SCROLL FOR INTERNAL LINKS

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

    // 7. BUTTON HOVER EFFECT

    document.querySelectorAll(".btn, .nav-cta").forEach(button => {

        button.addEventListener("mouseenter", () => {
            button.classList.add("hover-effect");
        });

        button.addEventListener("mouseleave", () => {
            button.classList.remove("hover-effect");
        });
    });

    // 8. MY TRIPS - LOAD, VIEW AND DELETE TRIPS

    const tripsList = document.querySelector("#trips-list");

    // Converte una data nel formato italiano
    function formatDate(dateString) {

        if (!dateString) return "Data non disponibile";

        const parts = dateString.split("-");

        if (parts.length !== 3) return dateString;

        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // Converte i centesimi in euro
    function formatBudget(budgetInCents) {

        const budgetInEuro = Number(budgetInCents) / 100;

        return new Intl.NumberFormat("it-IT", {
            style: "currency",
            currency: "EUR"
        }).format(budgetInEuro);
    }

    // 8.1 CREAZIONE POPUP DETTAGLI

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

    // 8.2 CHIUSURA POPUP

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

    // 8.3 MOSTRA DETTAGLI VIAGGIO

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
                ["Destinazione", trip.destination],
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
                detailValue.textContent = value ?? "Non disponibile";

                item.appendChild(detailLabel);
                item.appendChild(detailValue);

                modalDetails.appendChild(item);
            });

        } catch (error) {

            console.error("Errore nel recupero dei dettagli:", error);

            modalDetails.textContent =
                "Non è stato possibile caricare i dettagli del viaggio.";
        }
    }

    // 8.4 ELIMINA VIAGGIO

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
                const errorMessage = await response.text();
                throw new Error(errorMessage);
            }

            closeTripModal();

            // Aggiorna automaticamente la griglia
            await loadTrips();

            console.log("Viaggio eliminato:", tripId);

        } catch (error) {

            console.error("Errore durante l'eliminazione:", error);

            alert("Non è stato possibile eliminare il viaggio. Riprova.");
        }
    }

    // 8.5 CREA SINGOLA SCHEDA VIAGGIO

    function createTripCard(trip) {

        const card = document.createElement("article");

        card.className = "trip-card";
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute(
            "aria-label",
            `Visualizza i dettagli di ${trip.name}`
        );

        // Intestazione della card
        const cardHeader = document.createElement("div");
        cardHeader.className = "trip-card-header";

        // Nome del viaggio
        const title = document.createElement("h3");
        title.textContent = trip.name;

        // Pulsante cestino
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

        // Click sul cestino
        deleteButton.addEventListener("click", event => {
            event.stopPropagation();
            deleteTrip(trip.id, trip.name);
        });

        cardHeader.appendChild(title);
        cardHeader.appendChild(deleteButton);

        // Destinazione
        const destination = document.createElement("p");
        destination.className = "trip-destination";
        destination.textContent = `📍 ${trip.destination}`;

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
        card.appendChild(dates);
        card.appendChild(budget);

        // Click sulla card: apre il popup
        card.addEventListener("click", () => {
            showTripDetails(trip.id);
        });

        // Apertura popup con INVIO o SPAZIO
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

    // 8.6 CARICA TUTTI I VIAGGI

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

            if (trips.length === 0) {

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

    // Carica i viaggi quando si apre la pagina
    loadTrips();

    // 9. CREATE TRIP - CONNECT TO GO API

    const tripForm = document.querySelector("#trip-form");
    const tripMessage = document.querySelector("#trip-message");

    if (tripForm && tripMessage) {

        tripForm.addEventListener("submit", async event => {

            event.preventDefault();

            const name = document.querySelector("#trip-name").value.trim();
            const destination = document.querySelector("#trip-destination").value.trim();
            const startDate = document.querySelector("#trip-start").value;
            const endDate = document.querySelector("#trip-end").value;

            const budgetInEuro = Number(
                document.querySelector("#trip-budget").value
            );

            if (!Number.isFinite(budgetInEuro) || budgetInEuro <= 0) {
                tripMessage.textContent = "Inserisci un budget valido.";
                return;
            }

            if (endDate < startDate) {
                tripMessage.textContent =
                    "La data di ritorno deve essere successiva alla partenza.";
                return;
            }

            const budgetInCents = Math.round(budgetInEuro * 100);

            const tripData = {
                name: name,
                destination: destination,
                startDate: startDate,
                endDate: endDate,
                budget: budgetInCents
            };

            const submitButton = tripForm.querySelector(
                'button[type="submit"]'
            );

            try {

                submitButton.disabled = true;
                submitButton.textContent = "Creazione in corso...";

                tripMessage.textContent = "Invio dei dati in corso...";

                const response = await fetch("/api/trips", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(tripData)
                });

                if (!response.ok) {
                    const errorMessage = await response.text();
                    throw new Error(errorMessage);
                }

                const createdTrip = await response.json();

                tripMessage.textContent =
                    `Viaggio "${createdTrip.name}" creato correttamente!`;

                tripForm.reset();

                console.log("Viaggio creato:", createdTrip);

                // Aggiorna automaticamente la lista
                await loadTrips();

            } catch (error) {

                console.error("Errore nella creazione del viaggio:", error);

                tripMessage.textContent =
                    "Non è stato possibile creare il viaggio. Riprova.";

            } finally {

                submitButton.disabled = false;
                submitButton.textContent = "Crea il mio viaggio →";
            }
        });
    }

    console.log("TripFlow JavaScript initialized successfully!");

});
