/* =========================================
   ANALYTICS MODULE
   Intelligence Engine, Personality Analysis, Risk Score, Goal Forecast, Insights
   ========================================= */

function calculatePersonality(totalSpent, dataSet) {
    const personalityTitle = document.getElementById('personality-title');
    const personalityDesc = document.getElementById('personality-desc');
    if (!personalityTitle || !personalityDesc) return;

    if (dataSet.length < 3 || totalSpent === 0) {
        personalityTitle.innerText = "Need more data"; personalityDesc.innerText = "Add a few more expenses";
        return;
    }

    const totals = getCategoryTotals(dataSet);
    let maxCat = ''; let maxPct = 0;
    for (const [cat, amt] of Object.entries(totals)) {
        const pct = amt / totalSpent;
        if (pct > maxPct) { maxPct = pct; maxCat = cat; }
    }

    let title = "Balanced Planner"; let desc = "Your expenses are well distributed.";
    if (maxCat === 'Shopping' && maxPct > 0.3) { title = "Impulse Buyer"; desc = "High focus on material goods."; }
    else if (maxCat === 'Food' && maxPct > 0.4) { title = "Lifestyle Spender"; desc = "You highly value culinary experiences."; }
    else if (maxCat === 'Travel' && maxPct > 0.35) { title = "Explorer"; desc = "Significant travel / commute costs."; }
    else if (maxCat === 'Bills' && maxPct > 0.6) { title = "Survival Mode"; desc = "Necessities consume most of your budget."; }

    if (settings.mode === 'Student' && maxCat === 'Food') desc = "Standard student eating out habit detected.";

    // Advanced Timeline Trend comparison
    const today = new Date();
    const oneWeekAgo = new Date(); oneWeekAgo.setDate(today.getDate() - 7);
    const twoWeeksAgo = new Date(); twoWeeksAgo.setDate(today.getDate() - 14);
    let thisWeekSpend = 0; let lastWeekSpend = 0;
    dataSet.forEach(e => {
        if (e.category === maxCat) {
            const ed = new Date(e.date);
            if (!isNaN(ed)) {
                if (ed >= oneWeekAgo) thisWeekSpend += (parseFloat(e.amount) || 0);
                else if (ed >= twoWeeksAgo && ed < oneWeekAgo) lastWeekSpend += (parseFloat(e.amount) || 0);
            }
        }
    });

    let trendStr = "";
    if (lastWeekSpend > 0) {
        const pctChange = ((thisWeekSpend - lastWeekSpend) / lastWeekSpend) * 100;
        if (pctChange > 15) trendStr = `<br><span style="color:#ef4444; font-size:0.85em;">📈 ${maxCat} up ${Math.floor(pctChange)}% this week vs last!</span>`;
        else if (pctChange < -15) trendStr = `<br><span style="color:#10b981; font-size:0.85em;">📉 Great job reducing ${maxCat} by ${Math.abs(Math.floor(pctChange))}% this week!</span>`;
    }

    personalityTitle.innerText = title;
    personalityDesc.innerHTML = desc + trendStr;
}

function calculateGoalForecast(predictedTotal) {
    const predictedSavings = document.getElementById('predicted-savings');
    const savingsStatus = document.getElementById('savings-status');
    if (!predictedSavings || !savingsStatus) return;

    if (settings.goal <= 0 || settings.budget <= 0) {
        predictedSavings.innerText = "N/A"; savingsStatus.innerText = "Set a budget & save goal"; predictedSavings.className = ''; return;
    }
    const expectedSavings = settings.budget - predictedTotal;
    if (expectedSavings >= settings.goal) {
        predictedSavings.innerText = formatCurrency(expectedSavings); savingsStatus.innerText = `Will meet ${formatCurrency(settings.goal)} goal! ✅`; predictedSavings.className = 'success-text';
    } else if (expectedSavings > 0) {
        predictedSavings.innerText = formatCurrency(expectedSavings); savingsStatus.innerText = `Short of ${formatCurrency(settings.goal)} goal ⚠️`; predictedSavings.className = '';
    } else {
        predictedSavings.innerText = "₹0"; savingsStatus.innerText = "Projected overspend! ❌"; predictedSavings.className = 'danger-text';
    }
}

function generateSmartInsights(dataSet) {
    const insightTitle = document.getElementById('insight-title');
    if (!insightTitle || dataSet.length < 5) return;
    let weekendSpend = 0; let weekdaySpend = 0;
    let weekendCount = 0; let weekdayCount = 0;
    dataSet.forEach(exp => {
        const day = new Date(exp.date).getDay();
        if (day === 0 || day === 6) { weekendSpend += parseFloat(exp.amount)||0; weekendCount++; }
        else { weekdaySpend += parseFloat(exp.amount)||0; weekdayCount++; }
    });
    const avgWeekend = weekendCount ? weekendSpend / weekendCount : 0;
    const avgWeekday = weekdayCount ? weekdaySpend / weekdayCount : 0;
    if (avgWeekend > avgWeekday * 1.5 && avgWeekday > 0) insightTitle.innerText = "Weekend Splurger: You spend 50%+ more on weekends!";
    else if (avgWeekday > avgWeekend * 1.5 && avgWeekend > 0) insightTitle.innerText = "Weekday Warrior: Workdays consume most of your money.";
    else insightTitle.innerText = "Consistent Spender: No massive daily variance detected.";
}

/* ---- FINANCIAL RISK SCORE (NEW) ---- */
function calculateRiskScore(totalSpent, predictedTotal, safeBudget, daysLeft, daysInMonth) {
    if (safeBudget <= 0) return 0;

    // Factor 1: Burn velocity (how fast spending vs budget)
    const burnPct = Math.min(1, totalSpent / safeBudget);

    // Factor 2: Overspend likelihood
    const overLikelihood = Math.min(1, predictedTotal > 0 ? predictedTotal / safeBudget : 0);

    // Factor 3: Time pressure (fewer days = higher risk)
    const timePressure = 1 - (daysLeft / daysInMonth);

    const rawScore = (burnPct * 0.4) + (overLikelihood * 0.4) + (timePressure * 0.2);
    return Math.round(Math.min(100, rawScore * 100));
}

function updateRiskScore(score) {
    const el = document.getElementById('risk-score-value');
    const label = document.getElementById('risk-score-label');
    const ring = document.getElementById('risk-ring-fill');
    if (!el || !label) return;

    el.innerText = score + '%';
    
    let riskLabel = 'Low Risk ✅';
    let color = '#10b981';
    if (score >= 85) { riskLabel = 'CRITICAL ☠️'; color = '#ef4444'; }
    else if (score >= 65) { riskLabel = 'High Risk ⚠️'; color = '#ef4444'; }
    else if (score >= 40) { riskLabel = 'Medium Risk 🟡'; color = '#f59e0b'; }
    
    el.style.color = color;
    label.innerText = riskLabel;
    label.style.color = color;

    // Animate the SVG ring fill
    if (ring) {
        const circumference = 2 * Math.PI * 28; // r=28
        const offset = circumference - (score / 100) * circumference;
        ring.style.stroke = color;
        ring.style.strokeDasharray = `${circumference}`;
        ring.style.strokeDashoffset = offset;
    }
}

/* ---- LIFE IMPACT MODE (NEW) ---- */
function updateLifeImpact(predictedTotal, safeBudget) {
    const el = document.getElementById('life-impact-value');
    const label = document.getElementById('life-impact-label');
    if (!el || !label) return;

    if (safeBudget <= 0) {
        el.innerText = 'N/A';
        label.innerText = 'Set a budget to see your annual projection';
        return;
    }

    const monthlyDiff = safeBudget - predictedTotal;
    const annualImpact = monthlyDiff * 12;

    if (annualImpact >= 0) {
        el.innerText = formatCurrency(Math.abs(annualImpact));
        el.style.color = '#10b981';
        label.innerText = '💚 saved this year at current rate';
        label.style.color = '#10b981';
    } else {
        el.innerText = formatCurrency(Math.abs(annualImpact));
        el.style.color = '#ef4444';
        label.innerText = '🔴 lost this year at current rate';
        label.style.color = '#ef4444';
    }
}

/* ---- SMART ALERT STRINGS (NEW) ---- */
function generateSmartAlert(totalSpent, predictedTotal, safeBudget, daysLeft) {
    const alertBanner = document.getElementById('alert-banner');
    const alertMessage = document.getElementById('alert-message');
    const alertIcon = document.getElementById('alert-icon');
    if (!alertBanner) return;

    alertBanner.className = 'alert-banner hidden';

    if (safeBudget <= 0) return;

    if (totalSpent > safeBudget) {
        alertBanner.className = 'alert-banner danger';
        alertIcon.innerText = '💥';
        alertMessage.innerText = `Budget broken! Overspent by ${formatCurrency(totalSpent - safeBudget)}. Stop all non-essential spending NOW.`;
    } else if (predictedTotal > safeBudget) {
        const daysUntilBroke = (daysLeft > 0 && (safeBudget - totalSpent) > 0)
            ? Math.floor((safeBudget - totalSpent) / ((totalSpent / Math.max(1, 30 - daysLeft))))
            : 0;
        alertBanner.className = 'alert-banner danger';
        alertIcon.innerText = '🚨';
        if (daysUntilBroke > 0 && daysUntilBroke < daysLeft) {
            alertMessage.innerText = `⚡ At this rate, you'll run out of budget in ${daysUntilBroke} days — ${daysLeft - daysUntilBroke} days before month ends!`;
        } else {
            alertMessage.innerText = `📈 Current trend → ${formatCurrency(predictedTotal - safeBudget)} overspend this month. Reduce daily limit now!`;
        }
    } else if (predictedTotal > safeBudget * 0.8) {
        alertBanner.className = 'alert-banner warning';
        alertIcon.innerText = '🟡';
        alertMessage.innerText = `Approaching limit. Predicted spend is ${Math.round((predictedTotal/safeBudget)*100)}% of budget. Safe limit: ${formatCurrency((safeBudget - totalSpent) / Math.max(1,daysLeft))}/day.`;
    }
}
