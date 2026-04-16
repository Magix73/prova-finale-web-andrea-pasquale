/* ==========================================================
   SCRIPT.JS
   Logica principale della dashboard per la gestione delle spese
   Funzionalità incluse:
   - aggiunta spese
   - modifica spese
   - eliminazione spese
   - riepilogo dinamico
   - filtri per categoria
   - ricerca per descrizione
   - ordinamento
   - salvataggio opzionale in localStorage (bonus)
   ========================================================== */

/* ==============================
   SEZIONE 1 - RIFERIMENTI DOM
   Recuperiamo tutti gli elementi HTML che useremo nel codice.
   ============================== */
const expenseForm = document.getElementById('expenseForm');
const expenseIdInput = document.getElementById('expenseId');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');

const submitButton = document.getElementById('submitButton');
const cancelEditButton = document.getElementById('cancelEditButton');
const formModeBadge = document.getElementById('formModeBadge');
const formAlertContainer = document.getElementById('formAlertContainer');
const dashboardStatus = document.getElementById('dashboardStatus');

const totalAmountElement = document.getElementById('totalAmount');
const totalExpensesElement = document.getElementById('totalExpenses');
const highestExpenseElement = document.getElementById('highestExpense');
const visibleCountBadge = document.getElementById('visibleCountBadge');

const searchInput = document.getElementById('searchInput');
const filterCategory = document.getElementById('filterCategory');
const sortBy = document.getElementById('sortBy');

const expenseTableBody = document.getElementById('expenseTableBody');
const expenseCardsContainer = document.getElementById('expenseCardsContainer');
const emptyState = document.getElementById('emptyState');

const movementTypeInput = document.getElementById('movementType');

const totalIncomesElement = document.getElementById('totalIncomes');
const totalIncomesCountElement = document.getElementById('totalIncomesCount');
const balanceElement = document.getElementById('balance');

const incomeTableBody = document.getElementById('incomeTableBody');
const incomeCardsContainer = document.getElementById('incomeCardsContainer');
const incomeEmptyState = document.getElementById('incomeEmptyState');

/* ==============================
   SEZIONE 2 - DATI APPLICAZIONE
   Array principale che contiene tutte le spese.
   Se localStorage contiene dati salvati, li carichiamo.
   ============================== */
let expenses = JSON.parse(localStorage.getItem('expensesDashboard')) || [];

let incomes = JSON.parse(localStorage.getItem('incomesDashboard')) || [];

/* ==============================
   SEZIONE 3 - FUNZIONI UTILI
   Funzioni di supporto per formattazioni e badge.
   ============================== */

/**
 * Restituisce l'importo formattato in euro secondo lo stile italiano.
 * @param {number} value - valore numerico da formattare
 * @returns {string}
 */
function formatCurrency(value) {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(value);
}

/**
 * Converte una data nel formato italiano gg/mm/aaaa.
 * @param {string} dateString - data in formato ISO
 * @returns {string}
 */
function formatDate(dateString) {
  // Usiamo lo split della stringa ISO per evitare problemi di fuso orario.
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}

/**
 * Genera una classe CSS coerente con la categoria scelta.
 * Serve per colorare i badge categoria.
 * @param {string} category
 * @returns {string}
 */
function getCategoryClass(category) {
  const categoryMap = {
    'Casa': 'category-casa',
    'Cibo': 'category-cibo',
    'Trasporti': 'category-trasporti',
    'Tempo libero': 'category-tempo-libero',
    'Salute': 'category-salute',
    'Altro': 'category-altro'
  };

  return categoryMap[category] || 'category-altro';
}

/**
 * Salva l'array delle spese nel localStorage.
 * Questa è una funzionalità bonus ma molto utile.
 */
function saveToLocalStorage() {
  localStorage.setItem('expensesDashboard', JSON.stringify(expenses));
  localStorage.setItem('incomesDashboard', JSON.stringify(incomes));
}

/**
 * Mostra un messaggio dinamico sopra il form.
 * @param {string} message - testo da mostrare
 * @param {string} type - tipo bootstrap alert: success, danger, warning...
 */
function showAlert(message, type = 'success') {
  formAlertContainer.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

/* ==============================
   SEZIONE 4 - VALIDAZIONE FORM
   Controlliamo che tutti i campi siano corretti.
   ============================== */

/**
 * Valida il form e aggiunge/rimuove lo stato visuale Bootstrap.
 * @returns {boolean}
 */
function validateForm() {
  let isValid = true;

  // Ripuliamo gli stati di validazione precedenti
  [descriptionInput, amountInput, categoryInput, dateInput].forEach((field) => {
    field.classList.remove('is-invalid');
  });

  // Controllo descrizione
  if (descriptionInput.value.trim() === '') {
    descriptionInput.classList.add('is-invalid');
    isValid = false;
  }

  // Controllo importo
  if (amountInput.value === '' || Number(amountInput.value) <= 0) {
    amountInput.classList.add('is-invalid');
    isValid = false;
  }

  // Controllo categoria
  if (categoryInput.value === '') {
    categoryInput.classList.add('is-invalid');
    isValid = false;
  }

  // Controllo data
  if (dateInput.value === '') {
    dateInput.classList.add('is-invalid');
    isValid = false;
  }

  return isValid;
}

/* ==============================
   SEZIONE 5 - AGGIUNTA / MODIFICA
   Il form gestisce sia la creazione che l'editing.
   ============================== */

/**
 * Resetta il form e riporta l'interfaccia in modalità inserimento.
 */
function resetForm() {
  expenseForm.reset();
  expenseIdInput.value = '';
  submitButton.textContent = 'Aggiungi spesa';
  formModeBadge.textContent = 'Inserimento';
  formModeBadge.className = 'badge text-bg-primary';
  cancelEditButton.classList.add('d-none');
  expenseForm.reset();
  expenseIdInput.value = '';
  movementTypeInput.value = 'expense';

  [descriptionInput, amountInput, categoryInput, dateInput].forEach((field) => {
    field.classList.remove('is-invalid');
  });

  dashboardStatus.textContent = 'Pronta all\'uso';
}

/**
 * Prepara il form con i dati di una spesa esistente per la modifica.
 * @param {number} id - identificatore della spesa da modificare
 */
function editExpense(id) {
const expenseToEdit =
  expenses.find((expense) => expense.id === id) ||
  incomes.find((income) => income.id === id);
  if (!expenseToEdit) {
    showAlert('Spesa non trovata.', 'danger');
    return;
  }

  expenseIdInput.value = expenseToEdit.id;
  descriptionInput.value = expenseToEdit.description;
  amountInput.value = expenseToEdit.amount;
  categoryInput.value = expenseToEdit.category;
  dateInput.value = expenseToEdit.date;
  movementTypeInput.value = expenseToEdit.type || 'expense';

  submitButton.textContent = 'Salva modifica';
  formModeBadge.textContent = 'Modifica';
  formModeBadge.className = 'badge text-bg-warning';
  cancelEditButton.classList.remove('d-none');

  dashboardStatus.textContent = 'Modifica in corso';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Elimina una spesa dall'array principale.
 * @param {number} id - identificatore della spesa da eliminare
 */
function deleteExpense(id) {
      // Chiede conferma prima di eliminare definitivamente la spesa
    const conferma = confirm("Sei sicuro di voler eliminare questa spesa?");

    // Se l'utente preme Annulla, interrompe la funzione
    if (!conferma) {
        return;
    }
  expenses = expenses.filter((expense) => expense.id !== id);
  incomes = incomes.filter((income) => income.id !== id);  saveToLocalStorage();
  renderAll();
  showAlert('Spesa eliminata correttamente.', 'warning');
  dashboardStatus.textContent = 'Eliminazione completata';

  // Se l'utente stava modificando proprio l'elemento eliminato, resettiamo il form.
  if (Number(expenseIdInput.value) === id) {
    resetForm();
  }
}

/* ==============================
   SEZIONE 6 - FILTRI E ORDINAMENTO
   Calcoliamo l'elenco da mostrare in base a ricerca,
   categoria selezionata e ordine scelto.
   ============================== */

/**
 * Restituisce la lista filtrata e ordinata delle spese.
 * @returns {Array}
 */
function getFilteredExpenses() {
  const searchValue = searchInput.value.trim().toLowerCase();
  const selectedCategory = filterCategory.value;
  const selectedSort = sortBy.value;

  let filteredExpenses = expenses.filter((expense) => {
    const matchesDescription = expense.description.toLowerCase().includes(searchValue);
    const matchesCategory = selectedCategory === 'Tutte' || expense.category === selectedCategory;

    return matchesDescription && matchesCategory;
  });

  filteredExpenses.sort((a, b) => {
    switch (selectedSort) {
      case 'date-asc':
        return new Date(a.date) - new Date(b.date);
      case 'date-desc':
        return new Date(b.date) - new Date(a.date);
      case 'amount-asc':
        return a.amount - b.amount;
      case 'amount-desc':
        return b.amount - a.amount;
      default:
        return 0;
    }
  });

  return filteredExpenses;
}

/* ==============================
   SEZIONE 7 - RENDER DEL RIEPILOGO
   Aggiorniamo i dati in alto a sinistra.
   ============================== */

/**
 * Aggiorna il riepilogo generale.
 */
function renderSummary() {
  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalIncomes = incomes.reduce((sum, income) => sum + income.amount, 0);
  const balance = totalIncomes - totalAmount;

  const highestExpense = expenses.length > 0
    ? Math.max(...expenses.map((expense) => expense.amount))
    : 0;

  totalAmountElement.textContent = formatCurrency(totalAmount);
  totalExpensesElement.textContent = expenses.length;
  highestExpenseElement.textContent = formatCurrency(highestExpense);

  totalIncomesElement.textContent = formatCurrency(totalIncomes);
  totalIncomesCountElement.textContent = incomes.length;
  balanceElement.textContent = formatCurrency(balance);
}

/* ==============================
   SEZIONE 8 - RENDER LISTA SPESE
   Mostriamo le spese nella tabella desktop e nelle card mobile.
   ============================== */

/**
 * Costruisce l'HTML della tabella desktop.
 * @param {Array} filteredExpenses - lista da mostrare
 */
function renderTable(filteredExpenses) {
  if (filteredExpenses.length === 0) {
    expenseTableBody.innerHTML = '';
    return;
  }

  expenseTableBody.innerHTML = filteredExpenses.map((expense) => `
    <tr>
      <td class="fw-semibold">${expense.description}</td>
      <td>
        <span class="category-badge ${getCategoryClass(expense.category)}">
          ${expense.category}
        </span>
      </td>
      <td>${formatDate(expense.date)}</td>
      <td class="text-end amount-highlight">${formatCurrency(expense.amount)}</td>
      <td class="text-center">
        <div class="d-flex justify-content-center gap-2 flex-wrap">
          <button
            class="btn btn-sm btn-outline-primary action-btn"
            onclick="editExpense(${expense.id})"
          >
            Modifica
          </button>
          <button
            class="btn btn-sm btn-outline-danger action-btn"
            onclick="deleteExpense(${expense.id})"
          >
            Elimina
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * Costruisce l'HTML delle card mobile.
 * @param {Array} filteredExpenses - lista da mostrare
 */
function renderCards(filteredExpenses) {
  if (filteredExpenses.length === 0) {
    expenseCardsContainer.innerHTML = '';
    return;
  }

  expenseCardsContainer.innerHTML = filteredExpenses.map((expense) => `
    <article class="expense-mobile-card">
      <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h3 class="h6 mb-1">${expense.description}</h3>
          <span class="category-badge ${getCategoryClass(expense.category)}">
            ${expense.category}
          </span>
        </div>
        <div class="text-end amount-highlight">${formatCurrency(expense.amount)}</div>
      </div>

      <p class="mb-3 text-muted small">Data: ${formatDate(expense.date)}</p>

      <div class="d-flex gap-2">
        <button class="btn btn-sm btn-outline-primary flex-fill" onclick="editExpense(${expense.id})">
          Modifica
        </button>
        <button class="btn btn-sm btn-outline-danger flex-fill" onclick="deleteExpense(${expense.id})">
          Elimina
        </button>
      </div>
    </article>
  `).join('');
}

function renderIncomeTable() {
  if (incomes.length === 0) {
    incomeTableBody.innerHTML = '';
    return;
  }

  incomeTableBody.innerHTML = incomes.map((income) => `
    <tr>
      <td class="fw-semibold">${income.description}</td>
      <td>
        <span class="category-badge ${getCategoryClass(income.category)}">
          ${income.category}
        </span>
      </td>
      <td>${formatDate(income.date)}</td>
      <td class="text-end text-success fw-bold">${formatCurrency(income.amount)}</td>
      <td class="text-center">
        <div class="d-flex justify-content-center gap-2 flex-wrap">
          <button
            class="btn btn-sm btn-outline-primary action-btn"
            onclick="editExpense(${income.id})"
          >
            Modifica
          </button>
          <button
            class="btn btn-sm btn-outline-danger action-btn"
            onclick="deleteExpense(${income.id})"
          >
            Elimina
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderIncomeCards() {
  if (incomes.length === 0) {
    incomeCardsContainer.innerHTML = '';
    return;
  }

  incomeCardsContainer.innerHTML = incomes.map((income) => `
    <article class="expense-mobile-card">
      <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h3 class="h6 mb-1">${income.description}</h3>
          <span class="category-badge ${getCategoryClass(income.category)}">
            ${income.category}
          </span>
        </div>
        <div class="text-end text-success fw-bold">${formatCurrency(income.amount)}</div>
      </div>

      <p class="mb-3 text-muted small">Data: ${formatDate(income.date)}</p>

      <div class="d-flex gap-2">
        <button class="btn btn-sm btn-outline-primary flex-fill" onclick="editExpense(${income.id})">
          Modifica
        </button>
        <button class="btn btn-sm btn-outline-danger flex-fill" onclick="deleteExpense(${income.id})">
          Elimina
        </button>
      </div>
    </article>
  `).join('');
}

function renderIncomeEmptyState() {
  if (incomes.length === 0) {
    incomeEmptyState.classList.remove('d-none');
  } else {
    incomeEmptyState.classList.add('d-none');
  }
}

/**
 * Aggiorna lo stato visivo quando non ci sono risultati.
 * @param {Array} filteredExpenses
 */
function renderEmptyState(filteredExpenses) {
  if (filteredExpenses.length === 0) {
    emptyState.classList.remove('d-none');
  } else {
    emptyState.classList.add('d-none');
  }
}

/**
 * Aggiorna il badge che indica quanti risultati sono visibili.
 * @param {Array} filteredExpenses
 */
function renderVisibleCount(filteredExpenses) {
  const label = filteredExpenses.length === 1 ? 'risultato' : 'risultati';
  visibleCountBadge.textContent = `${filteredExpenses.length} ${label}`;
}

/**
 * Funzione principale di render.
 * Richiama tutte le altre funzioni che aggiornano l'interfaccia.
 */
function renderAll() {
  const filteredExpenses = getFilteredExpenses();
  renderSummary();
  renderTable(filteredExpenses);
  renderCards(filteredExpenses);
  renderEmptyState(filteredExpenses);
  renderVisibleCount(filteredExpenses);

  renderIncomeTable();
  renderIncomeCards();
  renderIncomeEmptyState();
}

/* ==============================
   SEZIONE 9 - EVENTI
   Colleghiamo le funzioni agli eventi del form,
   dei filtri e della ricerca.
   ============================== */

// Evento submit del form: aggiunge o aggiorna una spesa.
expenseForm.addEventListener('submit', (event) => {
  event.preventDefault();

  // Se i dati non sono validi, fermiamo tutto.
  if (!validateForm()) {
    showAlert('Controlla i campi del form: alcuni valori non sono corretti.', 'danger');
    return;
  }

  const expenseData = {
  id: expenseIdInput.value ? Number(expenseIdInput.value) : Date.now(),
  description: descriptionInput.value.trim(),
  amount: Number(amountInput.value),
  category: categoryInput.value,
  date: dateInput.value,
  type: movementTypeInput.value
};

  // Se esiste già un id, siamo in modalità modifica.
  if (expenseIdInput.value) {
  // Prima rimuoviamo l'elemento sia dalle spese sia dalle entrate
  expenses = expenses.filter((expense) => expense.id !== expenseData.id);
  incomes = incomes.filter((income) => income.id !== expenseData.id);

  // Poi lo reinseriamo nel contenitore corretto in base al tipo selezionato
  if (expenseData.type === 'expense') {
    expenses.push(expenseData);
    showAlert('Spesa modificata con successo.', 'success');
    dashboardStatus.textContent = 'Modifica spesa salvata';
  } else {
    incomes.push(expenseData);
    showAlert('Entrata modificata con successo.', 'success');
    dashboardStatus.textContent = 'Modifica entrata salvata';
  }
} else {
  // Nuovo inserimento
  if (expenseData.type === 'expense') {
    expenses.push(expenseData);
    showAlert('Nuova spesa aggiunta correttamente.', 'success');
    dashboardStatus.textContent = 'Nuova spesa inserita';
  } else {
    incomes.push(expenseData);
    showAlert('Nuova entrata aggiunta correttamente.', 'success');
    dashboardStatus.textContent = 'Nuova entrata inserita';
  }
}

  saveToLocalStorage();
  renderAll();
  resetForm();
});

// Pulsante per annullare la modifica e tornare alla modalità inserimento.
cancelEditButton.addEventListener('click', () => {
  resetForm();
  showAlert('Modifica annullata.', 'warning');
});

// Eventi sui filtri: ogni cambiamento aggiorna subito la lista.
searchInput.addEventListener('input', renderAll);
filterCategory.addEventListener('change', renderAll);
sortBy.addEventListener('change', renderAll);

/* ==============================
   SEZIONE 10 - AVVIO APPLICAZIONE
   Al caricamento della pagina mostriamo i dati.
   ============================== */
renderAll();
