// API Base URL (Relative for robustness)
const CORE_API_URL = '/api';

// State Management
let expenses = []; // Chronological full array from DB (newest first)
let settings = { budget: 0, goal: 0, mode: 'Working' };
// Note: categoryChartInstance and dailyChartInstance are managed by ui.js

// DOM Elements
const totalSpentEl = document.getElementById('total-spent');
const budgetRemainingEl = document.getElementById('budget-remaining');
const predictedExpenseEl = document.getElementById('predicted-expense'); // May be null if not in HTML
const alertBanner = document.getElementById('alert-banner');
const alertMessage = document.getElementById('alert-message');
const alertIcon = document.getElementById('alert-icon');
const historyList = document.getElementById('history-list');
const progressBar = document.getElementById('budget-progress');
const userGreeting = document.getElementById('user-greeting');

// Auth Utilities
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'x-auth-token': token || ''
    };
};

async function authorizedFetch(url, options = {}) {
    const headers = getAuthHeaders();
    const finalOptions = {
        ...options,
        headers: { ...headers, ...options.headers }
    };

    try {
        if (window.location.protocol === 'file:') {
            throw new Error("Running from local file. Open http://localhost:3000 instead.");
        }

        const response = await fetch(url, finalOptions);
        
        if (response.status === 401) {
            console.warn('Unauthorized! Redirecting to login...');
            localStorage.removeItem('token');
            localStorage.removeItem('username');
            window.location.href = 'login.html';
            return null;
        }
        
        return response;
    } catch (err) {
        console.error(`Fetch error for ${url}:`, err);
        showApiError(`Network failure: ${err.message}`);
        return null;
    }
}

const expenseForm = document.getElementById('expense-form');
const budgetInput = document.getElementById('monthly-budget');
const goalInput = document.getElementById('savings-goal');
const modeInput = document.getElementById('profile-mode');

// Intelligence Cards
const personalityTitle = document.getElementById('personality-title');
const personalityDesc = document.getElementById('personality-desc');
const predictedSavings = document.getElementById('predicted-savings');
const savingsStatus = document.getElementById('savings-status');
const insightTitle = document.getElementById('insight-title');

// Time Travel & What-If
const timeSlider = document.getElementById('time-slider');
const timeTravelLabel = document.getElementById('time-travel-label');
const whatifSlider = document.getElementById('whatif-slider');
const whatifCategory = document.getElementById('whatif-category');
const whatifReadout = document.getElementById('whatif-readout');

let whatIfMultiplier = 1.0; 

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function getFilteredExpenses() {
    if (!expenses) return [];
    if (!timeSlider) return expenses;
    const count = parseInt(timeSlider.value);
    return expenses.slice(0, count);
}

function setupTimeSlider() {
    if (!timeSlider) return;
    timeSlider.max = expenses.length > 0 ? expenses.length : 1;
    timeSlider.value = expenses.length;
}

function logBootMessage(msg) {
    console.log(`[BOOT] ${msg}`);
    const logs = document.getElementById('boot-logs');
    if (logs) {
        const line = document.createElement('div');
        line.innerText = `> ${msg}`;
        logs.prepend(line);
    }
}

// Initialize App
async function init() {
    logBootMessage("Booting Intelligence...");
    initCinematicLoading();
    
    // Set greeting
    const name = localStorage.getItem('username') || 'operative';
    if (userGreeting) userGreeting.innerText = `Welcome back, ${name}.`;

    const dateEl = document.getElementById('date');
    if (dateEl) dateEl.valueAsDate = new Date();
    
    logBootMessage("Initializing 3D City Architecture...");
    if (window.init3DCity) {
        window.init3DCity('city-container');
    }

    try {
        logBootMessage("Fetching encrypted user data...");
        await fetchData();
        logBootMessage("Access patterns verified.");
    } catch(err) {
        logBootMessage("Warning: Boot degradation detected.");
        console.error("🛑 Boot Error:", err);
    }
}
window.init = init;

function initCinematicLoading() {
    const loader = document.getElementById('cinematic-loader');
    const bar = document.getElementById('loader-bar');
    const status = document.getElementById('loader-status');
    if (!loader) return;

    // EMERGENCY FAIL-SAFE: If the loader is still there after 5 seconds, kill it.
    setTimeout(() => {
        if (loader.style.display !== 'none') {
            console.warn('Loader Fail-safe triggered.');
            loader.style.display = 'none';
        }
    }, 5000);

    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 25 + 5; // Even faster random progress
        if (progress > 100) progress = 100;
        
        if (bar) bar.style.width = `${progress}%`;
        
        if (progress > 20 && progress < 50) status.innerText = 'SCANNING IDENTITY...';
        if (progress >= 50 && progress < 80) status.innerText = 'AUTHORIZING...';
        if (progress >= 80) status.innerText = 'ACCESS GRANTED';

        if (progress === 100) {
            clearInterval(interval);
            setTimeout(() => {
                loader.style.opacity = '0';
                loader.style.transition = 'opacity 0.4s ease';
                setTimeout(() => {
                    loader.style.display = 'none';
                    if (window.triggerCityRise) window.triggerCityRise();
                }, 400);
            }, 100);
        }
    }, 50);
}

async function fetchData() {
    try {
        const setRes = await authorizedFetch(`${CORE_API_URL}/settings`);
        if (!setRes || !setRes.ok) throw new Error("Settings API failed");
        settings = await setRes.json();
        localStorage.setItem('expense_settings_cache', JSON.stringify(settings));
    } catch(err) {
        console.warn("Offline mode active: Settings");
        const cache = localStorage.getItem('expense_settings_cache');
        if (cache) settings = JSON.parse(cache);
    }

    // Refresh UI Inputs
    budgetInput.value = settings.budget > 0 ? settings.budget : '';
    goalInput.value = settings.goal > 0 ? settings.goal : '';
    modeInput.value = settings.mode;

    try {
        const expRes = await authorizedFetch(`${CORE_API_URL}/expenses`);
        if (!expRes || !expRes.ok) throw new Error("Expenses API failed");
        expenses = await expRes.json();
        localStorage.setItem('expense_data_cache', JSON.stringify(expenses));
    } catch (err) {
        console.warn('Offline mode active: Expenses');
        const cache = localStorage.getItem('expense_data_cache');
        if (cache) expenses = JSON.parse(cache);
        else showApiError('Offline Mode: No cached data available to display.');
    }

    setupTimeSlider();
    updateUI(); 
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

// Add Expense
expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    const expensePayload = { amount, category, date };

    try {
        const res = await authorizedFetch(`${CORE_API_URL}/expenses`, {
            method: 'POST',
            body: JSON.stringify(expensePayload)
        });

        if (res && res.ok) {
            const newExpense = await res.json();
            expenses.unshift(newExpense);
            localStorage.setItem('expense_data_cache', JSON.stringify(expenses));
        } else if (res) {
            throw new Error();
        }
    } catch (err) {
        // OFFLINE ADDITION SUPPORT
        const offlineExp = { id: Date.now().toString(), amount, category, date: date || new Date().toISOString() };
        expenses.unshift(offlineExp);
        localStorage.setItem('expense_data_cache', JSON.stringify(expenses));
        showApiError('Server unreachable. Saved expense offline! 🛜');
    }

    timeSlider.value = expenses.length;
    timeTravelLabel.innerText = "Time Travel Engine ⏳ (Viewing: Present Day)";
    
    setupTimeSlider();
    updateUI();
    
    document.getElementById('amount').value = '';
    document.getElementById('category').selectedIndex = 0;
});

// Settings save
let saveTimeout;
function triggerSettingsSave() {
    settings.budget = parseFloat(budgetInput.value) || 0;
    settings.goal = parseFloat(goalInput.value) || 0;
    settings.mode = modeInput.value;
    updateUI(); 
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(async () => {
        try {
            await authorizedFetch(`${CORE_API_URL}/settings`, { 
                method: 'PUT', 
                body: JSON.stringify(settings) 
            });
        } catch (err) { console.error('Failed to save settings:', err); }
    }, 800);
}

budgetInput.addEventListener('input', triggerSettingsSave);
goalInput.addEventListener('input', triggerSettingsSave);
modeInput.addEventListener('change', triggerSettingsSave);

// Delete Expense
window.deleteExpense = async function(id) {
    try {
        const res = await authorizedFetch(`${CORE_API_URL}/expenses/${id}`, { 
            method: 'DELETE'
        });
        if (res && res.ok) {
            expenses = expenses.filter(exp => exp.id != id);
            localStorage.setItem('expense_data_cache', JSON.stringify(expenses));
            setupTimeSlider(); // Re-setup slider as expenses length changed
            updateUI();
        } else if (res) {
            throw new Error('Delete failed');
        }
    } catch (err) {
        console.error('Delete failed:', err);
        // OFFLINE DELETION SUPPORT
        // If server is unreachable, delete from local cache and update UI
        expenses = expenses.filter(exp => exp.id != id);
        localStorage.setItem('expense_data_cache', JSON.stringify(expenses));
        setupTimeSlider(); // Re-setup slider as expenses length changed
        updateUI();
        showApiError('Server unreachable. Deleted from offline cache! 🛜');
    }
};

function showApiError(msg) {
    alertBanner.className = 'alert-banner danger';
    alertIcon.innerText = '🔌';
    alertMessage.innerText = msg;
    setTimeout(() => { alertBanner.className = 'alert-banner hidden'; }, 5000);
}

/* =========================================
   TIME TRAVEL SYSTEM (HISTORY FILTERING)
   ========================================= */
function setupTimeSlider() {
    if (expenses.length === 0) {
        timeSlider.disabled = true;
        return;
    }
    timeSlider.disabled = false;
    timeSlider.max = expenses.length;
    timeSlider.value = expenses.length; // max = present day
}

timeSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    if (val === expenses.length) {
        timeTravelLabel.innerText = "Time Travel Engine ⏳ (Viewing: Present Day)";
    } else if (val === 0) {
        timeTravelLabel.innerText = "Time Travel Engine ⏳ (Prior to Tracking)";
    } else {
        // Reverse array math because expenses is [newest, older, oldest]
        // If length=10, val=3 -> we want oldest 3 = index 7,8,9
        const oldestSubset = [...expenses].reverse().slice(0, val);
        const lastDateSeen = new Date(oldestSubset[oldestSubset.length-1].date).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'});
        timeTravelLabel.innerText = `Time Travel Engine ⏳ (Viewing up to: ${lastDateSeen})`;
    }
    updateUI();
});

/* =========================================
   WHAT-IF SIMULATOR ENGINE (FAKE DATA INJECTION)
   ========================================= */
if(whatifSlider) {
    whatifSlider.addEventListener('input', (e) => {
        whatIfMultiplier = parseInt(e.target.value) / 100;
        let readText = "Normal (0%)";
        if (whatIfMultiplier < 1.0) readText = `Decrease -${Math.round((1 - whatIfMultiplier)*100)}%`;
        if (whatIfMultiplier > 1.0) readText = `Increase +${Math.round((whatIfMultiplier - 1)*100)}%`;
        whatifReadout.innerText = readText;
        updateUI(); // The true power of React-style re-rendering!
    });
    whatifCategory.addEventListener('change', () => { updateUI(); });
}

function getFilteredExpenses() {
    const val = parseInt(timeSlider.value);
    let subset = [];
    if (val === expenses.length) subset = expenses;
    else if (val === 0) subset = [];
    else subset = [...expenses].reverse().slice(0, val).reverse();
    
    // Inject What-If Simulation Fake Modifiers across entire UI!
    if (whatIfMultiplier !== 1.0) {
        const targetCat = whatifCategory.value;
        return subset.map(e => {
            if (e.category === targetCat) {
                return { ...e, amount: parseFloat((e.amount * whatIfMultiplier).toFixed(2)) };
            }
            return e;
        });
    }
    return subset;
}

/* =========================================
   VOICE RECOGNITION SYSTEM 
   ========================================= */
const voiceBtn = document.getElementById('voice-btn');
const voiceStatus = document.getElementById('voice-status');
const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechAPI) {
    const recognition = new SpeechAPI();
    recognition.continuous = false;
    recognition.lang = 'en-US';

    voiceBtn.addEventListener('click', () => {
        try { recognition.start(); } catch(e) { console.warn(e); }
    });
    
    recognition.onstart = () => { 
        voiceBtn.classList.add('recording'); 
        voiceStatus.classList.add('visible'); 
        voiceStatus.innerText = "Listening... Speak now!";
    };
    
    recognition.onresult = (event) => {
        const speech = event.results[0][0].transcript.toLowerCase();
        voiceStatus.innerText = `Heard: "${speech}"`;
        const success = parseSpeechData(speech);
        if (success) {
            voiceStatus.innerText += " ✅ Auto-saving...";
        } else {
            voiceStatus.innerText += " ❌ Could not find a valid number.";
        }
        setTimeout(() => { voiceStatus.classList.remove('visible'); }, 3000);
    };
    
    recognition.onend = () => { voiceBtn.classList.remove('recording'); };
    
    recognition.onerror = (e) => {
        voiceBtn.classList.remove('recording'); 
        voiceStatus.classList.add('visible');
        if (e.error === 'not-allowed') {
            voiceStatus.innerText = "Error: Chrome blocked the microphone. Check URL lock icon!";
        } else if (e.error === 'no-speech') {
            voiceStatus.innerText = "Error: Nothing heard.";
        } else {
            voiceStatus.innerText = `Microphone Error: ${e.error}`;
        }
        setTimeout(() => voiceStatus.classList.remove('visible'), 5000);
    }
} else { 
    if(voiceBtn) voiceBtn.style.display = 'none'; 
}

function extractNumberFromText(text) {
    const numMatch = text.match(/\d+/);
    if (numMatch) return parseInt(numMatch[0]);
    
    const wordMap = {
        'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,
        'twenty':20,'thirty':30,'forty':40,'fifty':50,'sixty':60,'seventy':70,'eighty':80,'ninety':90,
        'hundred':100,'thousand':1000
    };
    let sum = 0; let temp = 0;
    text.split(' ').forEach(w => {
        const val = wordMap[w];
        if (val) {
            if (val === 100 || val === 1000) temp = temp === 0 ? val : temp * val;
            else temp += val;
        } else if (temp > 0) {
            sum += temp; temp = 0;
        }
    });
    sum += temp;
    return sum > 0 ? sum : null;
}

function parseSpeechData(speech) {
    const amount = extractNumberFromText(speech);
    if (!amount) return false;
    
    document.getElementById('amount').value = amount;

    const categories = {
        'food': 'Food', 'eat': 'Food', 'burger': 'Food', 'travel': 'Travel', 'uber': 'Travel', 'taxi': 'Travel',
        'shop': 'Shopping', 'buy': 'Shopping', 'clothes': 'Shopping', 'movie': 'Entertainment', 'fun': 'Entertainment', 
        'bill': 'Bills', 'electric': 'Bills', 'rent': 'Bills', 'health': 'Health', 'doctor': 'Health', 'med': 'Health'
    };
    let foundCat = 'Other';
    for (const [key, val] of Object.entries(categories)) {
        if (speech.includes(key)) { foundCat = val; break; }
    }
    const select = document.getElementById('category');
    for (let i=0; i < select.options.length; i++) {
        if (select.options[i].value === foundCat) { select.selectedIndex = i; break; }
    }
    
    // Auto-commit the form exactly 1 second after hearing the voice
    setTimeout(() => {
        document.getElementById('expense-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }, 1000);
    return true;
}

/* =========================================
   CORE INTELLIGENCE ENGINE
   ========================================= */
function updateNumberUI(el, oldVal, newVal, isCurrency = true) {
    if (el.dataset.animId) cancelAnimationFrame(parseInt(el.dataset.animId));
    let startTimestamp = null;
    const duration = 600; // smooth 0.6s
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const p = Math.min((timestamp - startTimestamp) / duration, 1);
        const val = p * (newVal - oldVal) + oldVal;
        el.innerText = isCurrency ? formatCurrency(val) : Math.floor(val);
        if (p < 1) el.dataset.animId = requestAnimationFrame(step);
    };
    el.dataset.animId = requestAnimationFrame(step);
}

function updateUI() {
    const currentViewExpenses = getFilteredExpenses();
    
    // BULLETPROOF PARSING to prevent NaN crashes from corrupted cache
    const totalSpent = currentViewExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);
    const safeBudget = parseFloat(settings.budget) || 0;
    const remaining = safeBudget - totalSpent;

    // Use Animation wrapper for numbers!
    const oldTotal = parseFloat(totalSpentEl.dataset.val) || 0;
    const oldRemain = parseFloat(budgetRemainingEl.dataset.val) || 0;
    updateNumberUI(totalSpentEl, oldTotal, totalSpent);
    updateNumberUI(budgetRemainingEl, oldRemain, remaining);
    
    totalSpentEl.dataset.val = totalSpent;
    budgetRemainingEl.dataset.val = remaining;
    budgetRemainingEl.className = (remaining < 0 && settings.budget > 0) ? 'danger-text' : '';

    let predictedTotal = 0;
    let daysLeft = 0;
    let safeLimit = 0; // The Killer Decision feature
    const today = new Date();
    const daysPassedInMonth = today.getDate();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    daysLeft = Math.max(1, daysInMonth - daysPassedInMonth);
    
    if (currentViewExpenses.length > 0) {
        // AI Weighted Prediction: (0.7 * recentAvg) + (0.3 * overallAvg)
        const overallAvgDaily = totalSpent / daysPassedInMonth;
        
        let recent5Spend = 0;
        currentViewExpenses.forEach(exp => {
            const expDate = new Date(exp.date);
            const diffTime = Math.abs(today - expDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            if (diffDays <= 5) recent5Spend += exp.amount;
        });
        
        const recentDaysCount = Math.min(daysPassedInMonth, 5);
        const recentAvgDaily = recentDaysCount > 0 ? (recent5Spend / recentDaysCount) : overallAvgDaily;
        
        const weightedDailyVelocity = (0.7 * recentAvgDaily) + (0.3 * overallAvgDaily);
        predictedTotal = totalSpent + (weightedDailyVelocity * daysLeft);
        
        // Burn Rate Indicator Logic
        const burnRate = recentDaysCount > 0 ? (recent5Spend / recentDaysCount) : 0;
        const burnEl = document.getElementById('burn-rate');
        if(burnEl) {
            const oldBurn = parseFloat(burnEl.dataset.val) || 0;
            updateNumberUI(burnEl, oldBurn, burnRate, true);
            burnEl.dataset.val = burnRate;
            
            // Draining Fuel Math 
            const fuelBar = document.getElementById('fuel-bar');
            if (fuelBar && safeBudget > 0) {
                let fuelPct = Math.max(0, 100 - ((burnRate / (safeBudget / daysInMonth)) * 100));
                // Cap at 100 visual
                if (burnRate > (safeBudget / daysInMonth)) fuelPct = 10; // Red minimum
                fuelBar.style.width = `${fuelPct}%`;
            }
        }
        
        // Calculate Daily Safe Limit for UI (Killer Decision Metric)
        if (safeBudget > 0 && remaining > 0) {
            safeLimit = remaining / daysLeft;
        }
    }

    if (predictedExpenseEl) {
        const oldPredicted = parseFloat(predictedExpenseEl.dataset.val) || 0;
        updateNumberUI(predictedExpenseEl, oldPredicted, predictedTotal);
        predictedExpenseEl.dataset.val = predictedTotal;
    }

    // Update Safe Limit Element
    const safeLimitEl = document.getElementById('safe-limit');
    if (safeLimitEl) {
        const oldSafe = parseFloat(safeLimitEl.dataset.val) || 0;
        updateNumberUI(safeLimitEl, oldSafe, safeLimit);
        safeLimitEl.dataset.val = safeLimit;
    }
    
    if (safeBudget > 0) {
        const pct = Math.min((totalSpent / safeBudget) * 100, 100);
        progressBar.style.width = `${pct}%`;
        if      (pct < 50)  progressBar.className = 'budget-progress-fill progress-safe';
        else if (pct < 75)  progressBar.className = 'budget-progress-fill progress-caution';
        else if (pct < 90)  progressBar.className = 'budget-progress-fill progress-warning';
        else                progressBar.className = 'budget-progress-fill progress-danger';
    } else { progressBar.style.width = '0%'; }

    // ══════════════════════════════════════════════════════════
    //  FINANCIAL REALITY ENGINE — 4-Tier Escalation System
    //  safe(0-50%) → caution(50-75%) → warning(75-90%) → danger(90%+)
    // ══════════════════════════════════════════════════════════
    let realityState = 'safe';
    const usagePct = safeBudget > 0 ? (totalSpent / safeBudget) * 100 : 0;

    if      (usagePct >= 90  && safeBudget > 0) realityState = 'danger';
    else if (usagePct >= 75  && safeBudget > 0) realityState = 'warning';
    else if (usagePct >= 50  && safeBudget > 0) realityState = 'caution';
    // else stays 'safe'

    const wasInDanger  = document.body.classList.contains('reality-danger');
    const wasInWarning = document.body.classList.contains('reality-warning');
    const wasInCaution = document.body.classList.contains('reality-caution');
    document.body.className = `reality-${realityState}`;

    // ── Update early warning HUD ────────────────────────────
    updateEarlyWarningHUD(usagePct, realityState);

    // ── Toggle Collapse Overlays ─────────────────────────────
    const dangerOverlay = document.getElementById('danger-overlay');
    if (dangerOverlay) {
        if (realityState === 'danger') {
            document.body.classList.add('danger-shake');
            dangerOverlay.style.display = 'block';
            if (!wasInDanger) triggerCollapseEntrance();
            activateCollapseOverlays(true);
        } else if (realityState === 'warning') {
            document.body.classList.remove('danger-shake');
            dangerOverlay.style.display = 'none';
            activateCollapseOverlays(false);
            if (!wasInWarning) triggerWarningEntrance();
        } else if (realityState === 'caution') {
            document.body.classList.remove('danger-shake');
            dangerOverlay.style.display = 'none';
            activateCollapseOverlays(false);
            if (!wasInCaution) triggerCautionEntrance();
        } else {
            document.body.classList.remove('danger-shake');
            dangerOverlay.style.display = 'none';
            activateCollapseOverlays(false);
            hideEarlyWarningHUD();
        }
    }

    calculatePersonality(totalSpent, currentViewExpenses);
    calculateGoalForecast(predictedTotal);
    generateSmartInsights(currentViewExpenses);
    generateSmartAlert(totalSpent, predictedTotal, safeBudget, daysLeft);

    // Risk Score
    const riskScore = calculateRiskScore(totalSpent, predictedTotal, safeBudget, daysLeft, daysInMonth);
    updateRiskScore(riskScore);

    // Life Impact
    updateLifeImpact(predictedTotal, safeBudget);
    
    renderHistory(currentViewExpenses);
    updateCharts(currentViewExpenses);
    
    // Time Travel & Reality 3D City Sync!
    if (window.update3DCity) {
        window.update3DCity(getCategoryTotals(currentViewExpenses), safeBudget, realityState);
    }
}

/* What-If City CTA — triggered from the 3D building click detail panel */
window.applyWhatIfFromCity = function() {
    const title = document.getElementById('cd-title');
    if (!title || !whatifSlider || !whatifCategory) return;
    const cat = title.innerText;
    // Set category dropdown
    for (let i = 0; i < whatifCategory.options.length; i++) {
        if (whatifCategory.options[i].value === cat) { whatifCategory.selectedIndex = i; break; }
    }
    // Set slider to 80 (reduce by 20%)
    whatifSlider.value = 80;
    whatIfMultiplier = 0.8;
    if (whatifReadout) whatifReadout.innerText = 'Decrease -20%';
    // Close the panel and trigger rerender
    document.getElementById('city-detail-panel').style.display = 'none';
    updateUI();
    // Scroll to What-If section smoothly
    document.querySelector('.what-if-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

/* getCategoryTotals stays here — it depends on the live expenses state */
function getCategoryTotals(dataSet) {
    const totals = {};
    dataSet.forEach(exp => { totals[exp.category] = (totals[exp.category] || 0) + (parseFloat(exp.amount) || 0); });
    return totals;
}

/* showCategoryDetails stays here — depends on getFilteredExpenses state */
window.showCategoryDetails = function(category) {
    const dataSet = getFilteredExpenses();
    const expensesCat = dataSet.filter(e => e.category === category);
    const total = expensesCat.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    
    const titleEl = document.getElementById('cd-title');
    const amountEl = document.getElementById('cd-amount');
    const listEl = document.getElementById('cd-transactions');
    if (!titleEl || !amountEl || !listEl) return;
    
    titleEl.innerText = category;
    amountEl.innerText = formatCurrency(total);
    listEl.innerHTML = '';
    
    const latestExp = expensesCat.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    if (latestExp.length === 0) {
        listEl.innerHTML = '<div>No transactions found.</div>';
    } else {
        latestExp.forEach(e => {
            const d = new Date(e.date).toLocaleDateString('en-US', {month:'short', day:'numeric'});
            listEl.innerHTML += `<div style="display:flex; justify-content:space-between; margin-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:4px;">
                <span>${d}</span>
                <span style="color:white; font-weight:600;">${formatCurrency(e.amount)}</span>
            </div>`;
        });
        if (expensesCat.length > 5) {
            listEl.innerHTML += `<div style="text-align:center; font-style:italic; margin-top:5px; color:#a5b4fc;">+ ${expensesCat.length - 5} more</div>`;
        }
    }
};

Chart.defaults.color = '#94a3b8';
Chart.defaults.font.family = "'Inter', sans-serif";

/* =========================================
   ⚡ EARLY WARNING SYSTEM (50% → 75% → 90%+)
   ========================================= */

/** Creates/updates the warning HUD strip */
function updateEarlyWarningHUD(pct, state) {
    let hud = document.getElementById('early-warning-hud');
    if (!hud) {
        hud = document.createElement('div');
        hud.id = 'early-warning-hud';
        document.body.appendChild(hud);
    }

    const cfg = {
        safe:    { display: 'none' },
        caution: {
            display: 'flex',
            bg: 'linear-gradient(90deg,rgba(245,158,11,0.15),rgba(245,158,11,0.05))',
            border: 'rgba(245,158,11,0.4)',
            icon: '⚡',
            msg: `Budget at <strong>${pct.toFixed(0)}%</strong> — spending velocity is HIGH. Slow down now.`,
            color: '#fcd34d',
            anim: 'none',
        },
        warning: {
            display: 'flex',
            bg: 'linear-gradient(90deg,rgba(239,68,68,0.2),rgba(239,68,68,0.07))',
            border: 'rgba(239,68,68,0.5)',
            icon: '🔥',
            msg: `<strong>CRITICAL:</strong> ${pct.toFixed(0)}% budget consumed! Collapse in ${(100 - pct).toFixed(0)}% more.`,
            color: '#fca5a5',
            anim: 'hudPulse 1.5s ease-in-out infinite alternate',
        },
        danger: {
            display: 'none', // Banner takes over at danger
        },
    };

    const c = cfg[state];
    if (!c || c.display === 'none') { hud.style.display = 'none'; return; }

    hud.style.cssText = `
        display:${c.display};
        position:fixed;
        bottom:24px;
        left:50%;
        transform:translateX(-50%);
        background:${c.bg};
        border:1px solid ${c.border};
        border-radius:40px;
        padding:10px 22px;
        gap:10px;
        align-items:center;
        z-index:9000;
        font-size:0.88rem;
        color:${c.color};
        font-weight:600;
        backdrop-filter:blur(20px);
        box-shadow:0 8px 40px rgba(0,0,0,0.6),0 0 0 1px ${c.border};
        animation:${c.anim};
        white-space:nowrap;
        font-family:var(--font, 'Inter', sans-serif);
        letter-spacing:0.2px;
        max-width:90vw;
    `;
    hud.innerHTML = `<span style="font-size:1.2rem">${c.icon}</span><span>${c.msg}</span>`;
}

function hideEarlyWarningHUD() {
    const hud = document.getElementById('early-warning-hud');
    if (hud) hud.style.display = 'none';
}

/** 50%: Subtle caution entrance — soft amber flash */
function triggerCautionEntrance() {
    // Amber flash
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(245,158,11,0.12);pointer-events:none;transition:opacity 0.6s ease;';
    document.body.appendChild(flash);
    setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 700); }, 200);

    // Soft vibration
    if (navigator.vibrate) navigator.vibrate([80, 40, 80]);

    // Gentle warning sound
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(380, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.start(); osc.stop(ctx.currentTime + 0.5);
    } catch(e) {}
    console.warn('⚡ Caution: 50% budget consumed');
}

/** 75%: Dramatic warning entrance — orange pulse + stronger rumble */
function triggerWarningEntrance() {
    // Orange vignette burst
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(239,68,68,0.18);pointer-events:none;transition:opacity 0.5s ease;';
    document.body.appendChild(flash);
    setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 600); }, 280);

    // Medium shake burst
    const shell = document.querySelector('.app-shell');
    if (shell) {
        shell.style.animation = 'collapseShake 0.14s cubic-bezier(.36,.07,.19,.97) 8';
        setTimeout(() => { shell.style.animation = ''; }, 1200);
    }

    // Stronger vibration
    if (navigator.vibrate) navigator.vibrate([150, 60, 150, 60, 300]);

    // Warning alarm
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [[660, 0, 0.2, 0.35], [440, 0.28, 0.2, 0.3]].forEach(([freq, st, dur, g]) => {
            const osc = ctx.createOscillator(); const gn = ctx.createGain();
            osc.connect(gn); gn.connect(ctx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + st);
            gn.gain.setValueAtTime(g, ctx.currentTime + st);
            gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + st + dur);
            osc.start(ctx.currentTime + st); osc.stop(ctx.currentTime + st + dur + 0.05);
        });
    } catch(e) {}
    console.warn('🔥 Warning: 75% budget consumed');
}

/* =========================================
   🚨 FINANCIAL COLLAPSE CINEMATIC ENGINE
   ========================================= */

/**
 * activateCollapseOverlays(on)
 * Toggles the always-on visual overlays while the collapse state is active.
 */
function activateCollapseOverlays(on) {
    const glitch   = document.getElementById('collapse-glitch-overlay');
    const vignette = document.getElementById('collapse-vignette');
    const banner   = document.getElementById('collapse-banner');
    if (glitch)   glitch.classList.toggle('active', on);
    if (vignette) vignette.classList.toggle('active', on);
    if (banner)   banner.classList.toggle('show', on);
}

/**
 * triggerCollapseEntrance()
 * Fires ONCE when the budget first crosses 100%.
 * Delivers: vibration pattern, alarm sound, white flash, screen shake burst.
 */
function triggerCollapseEntrance() {
    // ── 1. Device vibration (mobile & some laptops) ─────────────
    if (navigator.vibrate) {
        // Aggressive pattern: vibrate-pause-vibrate (feel like two big knocks)
        navigator.vibrate([300, 100, 300, 100, 500, 100, 200, 50, 200, 50, 800]);
    }

    // ── 2. Alarm sound via Web Audio API ────────────────────────
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();

        const playBeep = (freq, startTime, duration, gain = 0.4) => {
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();
            osc.connect(gainNode);
            gainNode.connect(ctx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, startTime);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.5, startTime + duration);
            gainNode.gain.setValueAtTime(gain, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        // Three descending alarm blasts
        playBeep(880, ctx.currentTime,        0.25, 0.5);
        playBeep(660, ctx.currentTime + 0.30, 0.25, 0.45);
        playBeep(440, ctx.currentTime + 0.60, 0.40, 0.4);
        // Low warning rumble
        playBeep(110, ctx.currentTime + 0.65, 0.6,  0.3);

    } catch(e) {
        console.warn('Web Audio not supported:', e);
    }

    // ── 3. White flash → red tint sequence ─────────────────────
    const flash = document.createElement('div');
    flash.style.cssText = `
        position:fixed; inset:0; z-index:99999;
        background:white; pointer-events:none;
        animation: none; opacity:1;
        transition: opacity 0.15s ease;
    `;
    document.body.appendChild(flash);
    // Flash white → fade to red → disappear
    requestAnimationFrame(() => {
        flash.style.background = 'rgba(220,0,0,0.5)';
        flash.style.opacity = '1';
        setTimeout(() => {
            flash.style.opacity = '0';
            setTimeout(() => flash.remove(), 200);
        }, 120);
    });

    // ── 4. Hyper-shake burst for 1 second then settle to normal shake ──
    document.body.style.setProperty('--collapse-intensity', '1');
    const shell = document.querySelector('.app-shell');
    if (shell) {
        shell.style.animation = 'collapseShake 0.08s cubic-bezier(.36,.07,.19,.97) infinite';
        setTimeout(() => {
            // Settle back to the CSS class-controlled shake speed
            shell.style.animation = '';
        }, 1200);
    }

    console.warn('🚨 FINANCIAL COLLAPSE TRIGGERED');
}

init();


