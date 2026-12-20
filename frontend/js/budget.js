
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. ELEMENTI HTML
    // =========================================

    const tripSelect = document.querySelector("#budget-trip");
    const tripMessage = document.querySelector("#budget-trip-message");

    const budgetTotal = document.querySelector("#budget-total");
    const budgetSpent = document.querySelector("#budget-spent");
    const budgetRemaining = document.querySelector("#budget-remaining");
    const budgetPercentage = document.querySelector("#budget-percentage");

    const progressBar = document.querySelector("#budget-progress");
    const progressText = document.querySelector("#budget-progress-text");

    const expenseForm = document.querySelector("#expense-form");
    const expenseName = document.querySelector("#expense-name");
    const expenseCategory = document.querySelector("#expense-category");
    const expenseAmount = document.querySelector("#expense-amount");
    const expenseDate = document.querySelector("#expense-date");

    const expenseMessage = document.querySelector("#expense-message");
    const expensesList = document.querySelector("#expenses-list");

    // =========================================
    // 2. DATI
    // =========================================

    let trips = [];
    let expenses = [];
    let selectedTrip = null;

    const API_URL = "/api";

    // Formato euro
    function formatCurrency(amount) {
        return new Intl.NumberFormat("it-IT", {
            style: "currency",
            currency: "EUR"
        }).format(amount);
    }

    // Data di oggi
    expenseDate.value = new Date().toISOString().split("T")[0];

    // =========================================
    // 3. CARICAMENTO VIAGGI
    // =========================================

    async function loadTrips() {

        try {

            const response = await fetch(`${API_URL}/trips`);

            if (!response.ok) {
                throw new Error("Impossibile caricare i viaggi.");
            }

            trips = await response.json();

            tripSelect.innerHTML = `
                <option value="">Seleziona un viaggio...</option>
            `;

            trips.forEach(trip => {

                const option = document.createElement("option");

                option.value = trip.id;
                option.textContent = trip.name;

                tripSelect.appendChild(option);

            });

            if (trips.length === 0) {

                tripMessage.textContent =
                    "Non hai ancora creato un viaggio.";

                resetSummary();

                showEmptyExpenses();

                return;
            }

            tripMessage.textContent =
                "Seleziona un viaggio per visualizzare il suo budget.";

        } catch (error) {

            console.error(error);

            tripMessage.textContent =
                "Errore durante il caricamento dei viaggi. Controlla il server.";

        }

    }

    // =========================================
    // 4. SELEZIONE VIAGGIO
    // =========================================

    tripSelect.addEventListener("change", async () => {

        const tripId = Number(tripSelect.value);

        selectedTrip = trips.find(trip => trip.id === tripId);

        expenseMessage.textContent = "";

        if (!selectedTrip) {

            expenses = [];

            resetSummary();

            showEmptyExpenses();

            return;
        }

        await loadExpenses();

    });

    // =========================================
    // 5. CARICAMENTO SPESE
    // =========================================

    async function loadExpenses() {

        try {

            const response = await fetch(
                `${API_URL}/expenses?tripId=${selectedTrip.id}`
            );

            if (!response.ok) {
                throw new Error("Impossibile caricare le spese.");
            }

            expenses = await response.json();

            updateSummary();

            renderExpenses();

        } catch (error) {

            console.error(error);

            expenseMessage.textContent =
                "Errore durante il caricamento delle spese.";

        }

    }

    // =========================================
    // 6. AGGIORNAMENTO BUDGET
    // =========================================

    function updateSummary() {

        const total = Number(selectedTrip.budget) || 0;

        const spent = expenses.reduce((sum, expense) => {
            return sum + Number(expense.amount);
        }, 0);

        const remaining = total - spent;

        const percentage = total > 0
            ? (spent / total) * 100
            : 0;

        budgetTotal.textContent = formatCurrency(total);

        budgetSpent.textContent = formatCurrency(spent);

        budgetRemaining.textContent = formatCurrency(remaining);

        budgetPercentage.textContent =
            `${Math.round(percentage)}%`;

        progressText.textContent =
            `${Math.round(percentage)}%`;

        progressBar.style.width =
            `${Math.min(percentage, 100)}%`;

        if (percentage > 100) {
            progressBar.style.background =
                "#e05252";
        } else {
            progressBar.style.background =
                "linear-gradient(90deg, #3978d6, #62a0f7)";
        }

        if (remaining < 0) {
            budgetRemaining.style.color = "#e05252";
        } else {
            budgetRemaining.style.color = "#172b4d";
        }

    }

    function resetSummary() {

        budgetTotal.textContent = formatCurrency(0);
        budgetSpent.textContent = formatCurrency(0);
        budgetRemaining.textContent = formatCurrency(0);
        budgetPercentage.textContent = "0%";

        progressText.textContent = "0%";
        progressBar.style.width = "0%";
        progressBar.style.background =
            "linear-gradient(90deg, #3978d6, #62a0f7)";

        budgetRemaining.style.color = "#172b4d";

    }

    // =========================================
    // 7. VISUALIZZAZIONE SPESE
    // =========================================

    function renderExpenses() {

        expensesList.innerHTML = "";

        if (expenses.length === 0) {

            showEmptyExpenses();

            return;
        }

        expenses.forEach(expense => {

            const card = document.createElement("div");

            card.className = "expense-item";

            const info = document.createElement("div");
            info.className = "expense-info";

            const name = document.createElement("h3");
            name.textContent = expense.name;

            const details = document.createElement("p");

            details.textContent =
                `${expense.category} · ${formatDate(expense.date)}`;

            info.appendChild(name);
            info.appendChild(details);

            const amount = document.createElement("strong");
            amount.className = "expense-amount";
            amount.textContent = formatCurrency(Number(expense.amount));

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "expense-delete";
            deleteButton.textContent = "Elimina";

            deleteButton.addEventListener("click", () => {
                deleteExpense(expense.id);
            });

            const actions = document.createElement("div");
            actions.className = "expense-actions";

            actions.appendChild(amount);
            actions.appendChild(deleteButton);

            card.appendChild(info);
            card.appendChild(actions);

            expensesList.appendChild(card);

        });

    }

    // =========================================
    // 8. SPESE VUOTE
    // =========================================

    function showEmptyExpenses() {

        expensesList.innerHTML = `
            <div class="budget-empty">
                <div class="budget-empty-icon">💸</div>

                <h3>Nessuna spesa registrata</h3>

                <p>
                    Seleziona un viaggio e aggiungi
                    la tua prima spesa.
                </p>
            </div>
        `;

    }

    // =========================================
    // 9. AGGIUNTA SPESA
    // =========================================

    expenseForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (!selectedTrip) {

            expenseMessage.textContent =
                "Prima seleziona un viaggio.";

            return;
        }

        const newExpense = {

            tripId: selectedTrip.id,

            name: expenseName.value.trim(),

            category: expenseCategory.value,

            amount: Number(expenseAmount.value),

            date: expenseDate.value

        };

        if (
            !newExpense.name ||
            !newExpense.category ||
            newExpense.amount <= 0 ||
            !newExpense.date
        ) {

            expenseMessage.textContent =
                "Compila correttamente tutti i campi.";

            return;
        }

        try {

            const response = await fetch(`${API_URL}/expenses`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(newExpense)

            });

            if (!response.ok) {

                const errorText = await response.text();

                throw new Error(errorText || "Errore nel salvataggio.");

            }

            await response.json();

            expenseForm.reset();

            expenseDate.value =
                new Date().toISOString().split("T")[0];

            expenseMessage.textContent =
                "Spesa aggiunta correttamente!";

            await loadExpenses();

        } catch (error) {

            console.error(error);

            expenseMessage.textContent =
                "Non è stato possibile salvare la spesa.";

        }

    });

    // =========================================
    // 10. ELIMINAZIONE SPESA
    // =========================================

    async function deleteExpense(id) {

        const confirmed = confirm(
            "Vuoi davvero eliminare questa spesa?"
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `${API_URL}/expenses/${id}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                throw new Error("Errore durante l'eliminazione.");
            }

            await loadExpenses();

            expenseMessage.textContent =
                "Spesa eliminata correttamente.";

        } catch (error) {

            console.error(error);

            expenseMessage.textContent =
                "Non è stato possibile eliminare la spesa.";

        }

    }

    // =========================================
    // 11. FORMATO DATA
    // =========================================

    function formatDate(date) {

        if (!date) {
            return "";
        }

        const parts = date.split("-");

        if (parts.length !== 3) {
            return date;
        }

        return `${parts[2]}/${parts[1]}/${parts[0]}`;

    }

    // =========================================
    // 12. AVVIO
    // =========================================

    loadTrips();

});
