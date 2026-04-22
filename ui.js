/* =========================================
   UI MODULE
   Rendering helpers, charts, history, number animations
   ========================================= */

let categoryChartInstance = null;
let dailyChartInstance = null;

function formatCurrency(amount) {
    const num = parseFloat(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

function updateNumberUI(el, from, to, skipCurrency = false) {
    if (!el) return;
    const duration = 600;
    const start = performance.now();
    const diff = to - from;

    function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = from + diff * eased;
        el.innerText = skipCurrency ? formatCurrency(current) : formatCurrency(current);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// Category emoji map
const CAT_EMOJI = {
    'Food': '🍽️', 'Travel': '🚗', 'Shopping': '🛍️',
    'Entertainment': '🎬', 'Bills': '⚡', 'Health': '💊', 'Other': '📦'
};

function renderHistory(dataSet) {
    const historyList = document.getElementById('history-list');
    const historyCount = document.getElementById('history-count');
    if (!historyList) return;
    historyList.innerHTML = '';
    if (historyCount) historyCount.textContent = dataSet.length + ' transactions';

    if (dataSet.length === 0) {
        historyList.innerHTML = `<div class="empty-state"><span class="empty-state-icon">📭</span>No expenses to show in this timeframe.</div>`;
        return;
    }
    dataSet.forEach(exp => {
        const item = document.createElement('div');
        item.className = 'expense-item';
        const formattedDate = new Date(exp.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
        const emoji = CAT_EMOJI[exp.category] || '📦';
        item.innerHTML = `
            <div class="expense-info">
                <div class="expense-emoji">${emoji}</div>
                <div class="expense-details">
                    <div class="expense-category">${exp.category}</div>
                    <div class="expense-date">${formattedDate}</div>
                </div>
            </div>
            <div class="expense-right">
                <span class="expense-amount">${formatCurrency(exp.amount)}</span>
                <button class="delete-btn" onclick="deleteExpense('${exp.id}')" title="Delete">✕</button>
            </div>
        `;
        historyList.appendChild(item);
    });
}

function getDailyTotals(dataSet) {
    const totals = {};
    const sorted = [...dataSet].sort((a, b) => new Date(a.date) - new Date(b.date));
    sorted.forEach(exp => {
        const key = exp.date.split('T')[0];
        totals[key] = (totals[key] || 0) + (parseFloat(exp.amount) || 0);
    });
    return totals;
}

function updateCharts(dataSet) {
    const catCanvas = document.getElementById('category-chart');
    const dailyCanvas = document.getElementById('daily-chart');
    if (!catCanvas || !dailyCanvas) return;

    const categoryTotals = getCategoryTotals(dataSet);
    const colors = ['#6366f1','#10b981','#f59e0b','#ef4444','#ec4899','#8b5cf6','#0ea5e9'];
    const ctxCat = catCanvas.getContext('2d');
    if (categoryChartInstance) categoryChartInstance.destroy();
    categoryChartInstance = new Chart(ctxCat, {
        type: 'doughnut',
        data: { labels: Object.keys(categoryTotals), datasets: [{ data: Object.values(categoryTotals), backgroundColor: colors, borderWidth: 0, hoverOffset: 10 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#ffffff' } } }, cutout: '70%' }
    });

    const dailyTotals = getDailyTotals(dataSet);
    const ctxDaily = dailyCanvas.getContext('2d');
    if (dailyChartInstance) dailyChartInstance.destroy();
    const gradient = ctxDaily.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)'); gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
    dailyChartInstance = new Chart(ctxDaily, {
        type: 'line',
        data: {
            labels: Object.keys(dailyTotals).map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
            datasets: [{ label: 'Daily Output', data: Object.values(dailyTotals), borderColor: '#6366f1', backgroundColor: gradient, borderWidth: 3, fill: true, tension: 0.4 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true } }
        }
    });
}

function showApiError(msg) {
    const alertBanner = document.getElementById('alert-banner');
    const alertIcon = document.getElementById('alert-icon');
    const alertMessage = document.getElementById('alert-message');
    if (!alertBanner) return;
    alertBanner.className = 'alert-banner danger';
    alertIcon.innerText = '🔌';
    alertMessage.innerText = msg;
    setTimeout(() => { alertBanner.className = 'alert-banner hidden'; }, 5000);
}
