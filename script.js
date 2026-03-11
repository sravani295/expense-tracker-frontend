/**
 * SpendWise - Modern Expense Tracker Logic
 * Using LocalStorage for persistence and Chart.js for visualization.
 */

// --- Initial State ---
let expenses = JSON.parse(localStorage.getItem('spendwise_expenses')) || [
    { id: 1, desc: 'Netflix Subscription', amount: 15.99, category: 'Entertainment', date: '2023-10-01' },
    { id: 2, desc: 'Whole Foods', amount: 84.50, category: 'Food & Drink', date: '2023-10-02' },
    { id: 3, desc: 'Uber Ride', amount: 22.10, category: 'Transportation', date: '2023-10-03' }
];

let myChart = null;
const BUDGET_LIMIT = 5000;

// --- DOM Elements ---
const modal = document.getElementById('expenseModal');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const expenseForm = document.getElementById('expenseForm');
const transactionList = document.getElementById('transactionList');
const totalSpentEl = document.getElementById('totalSpent');
const topCategoryEl = document.getElementById('topCategory');
const budgetProgressEl = document.getElementById('budgetProgress');

// --- Core Initialization ---
function init() {
    renderUI();
    lucide.createIcons();
    initChart();
}

// --- Event Listeners ---
openModalBtn.addEventListener('click', () => {
    modal.style.display = 'flex';
    document.getElementById('dateInput').valueAsDate = new Date();
});

closeModalBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none';
});

expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newExpense = {
        id: Date.now(),
        desc: document.getElementById('descInput').value,
        amount: parseFloat(document.getElementById('amountInput').value),
        category: document.getElementById('categoryInput').value,
        date: document.getElementById('dateInput').value
    };

    expenses.push(newExpense);
    saveData();
    renderUI();
    updateChart();
    
    // Reset & Close
    expenseForm.reset();
    modal.style.display = 'none';
});

// --- UI Rendering ---
function renderUI() {
    // 1. Render Table
    transactionList.innerHTML = '';
    
    // Sort by date descending
    const sortedExpenses = [...expenses].sort((a,b) => new Date(b.date) - new Date(a.date));

    sortedExpenses.forEach(expense => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${expense.desc}</td>
            <td><span class="cat-badge">${expense.category}</span></td>
            <td>${new Date(expense.date).toLocaleDateString()}</td>
            <td class="amount-col">$${expense.amount.toFixed(2)}</td>
            <td>
                <button class="delete-btn" onclick="deleteExpense(${expense.id})">
                    <i data-lucide="trash-2" style="width: 18px"></i>
                </button>
            </td>
        `;
        transactionList.appendChild(tr);
    });
    
    lucide.createIcons(); // Refresh icons for new rows

    // 2. Update Basic Stats
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    totalSpentEl.innerText = `$${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

    // 3. Update Progress Bar
    const progressPerc = Math.min((totalSpent / BUDGET_LIMIT) * 100, 100);
    budgetProgressEl.style.width = `${progressPerc}%`;

    // 4. Calculate Top Category
    calculateTopCategory();
}

function calculateTopCategory() {
    if (expenses.length === 0) {
        topCategoryEl.innerText = "---";
        return;
    }

    const categories = {};
    expenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    const top = Object.entries(categories).reduce((a, b) => b[1] > a[1] ? b : a);
    topCategoryEl.innerText = top[0];
}

function deleteExpense(id) {
    expenses = expenses.filter(exp => exp.id !== id);
    saveData();
    renderUI();
    updateChart();
}

function saveData() {
    localStorage.setItem('spendwise_expenses', JSON.stringify(expenses));
}

// --- Charting Logic ---
function initChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    const dataObj = getChartData();

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: dataObj.labels,
            datasets: [{
                data: dataObj.values,
                backgroundColor: [
                    '#6366f1', // primary
                    '#ec4899', // pink
                    '#0ea5e9', // blue
                    '#8b5cf6', // purple
                    '#f59e0b', // amber
                    '#10b981'  // emerald
                ],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        padding: 20,
                        font: { family: 'Inter', size: 12 }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

function updateChart() {
    const dataObj = getChartData();
    myChart.data.labels = dataObj.labels;
    myChart.data.datasets[0].data = dataObj.values;
    myChart.update();
}

function getChartData() {
    const categories = {};
    expenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    return {
        labels: Object.keys(categories),
        values: Object.values(categories)
    };
}

// Run App
init();
