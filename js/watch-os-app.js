/**
 * AfterCare 360 — Watch OS Patient Interface
 * Smartwatch / WearOS inspired recovery monitoring
 */

document.addEventListener('DOMContentLoaded', () => {
    const data = window.AC360_DATA;
    const engine = window.AC360_AI;
    const sound = window.AC360_SOUND;

    const patient = data.patients.find(p => p.id === data.currentPatientId) || data.patients[0];
    const history = data.vitalsHistory[patient.id];

    // Determine mode based on recovery score + days post-op
    const isLongTerm = patient.recoveryScore >= 88 && patient.daysPostOp >= 20;

    // ─── DOM refs ────────────────────────────────────────
    const clockEl = document.getElementById('watch-clock');
    const dateEl = document.getElementById('watch-date-str');
    const scoreNum = document.getElementById('watch-score-num');
    const scoreArc = document.getElementById('watch-score-arc');
    const hrEl = document.getElementById('wv-hr');
    const tempEl = document.getElementById('wv-temp');
    const stepsEl = document.getElementById('wv-steps');
    const chipEl = document.getElementById('watch-risk-chip');
    const battEl = document.getElementById('watch-battery');
    const patNameEl = document.getElementById('wshell-patient-name');
    const procEl = document.getElementById('wshell-procedure');
    const dayEl = document.getElementById('wshell-day');
    const modeBanner = document.getElementById('mode-banner-state');

    // ─── Clock ───────────────────────────────────────────
    function updateClock() {
        const now = new Date('2026-02-25T19:27:00');
        const realNow = new Date();
        const diff = realNow - new Date('2026-02-25T19:27:00');
        const t = new Date(now.getTime() + diff);

        const hh = String(t.getHours()).padStart(2, '0');
        const mm = String(t.getMinutes()).padStart(2, '0');
        if (clockEl) clockEl.textContent = `${hh}:${mm}`;
        if (dateEl) dateEl.textContent = t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        setTimeout(updateClock, 10000);
    }
    updateClock();

    // ─── Header Info ─────────────────────────────────────
    if (patNameEl) patNameEl.textContent = patient.name;
    if (procEl) procEl.textContent = patient.procedure;
    if (dayEl) dayEl.textContent = `Day ${patient.daysPostOp} Post-Op`;

    // ─── Mode Banner ─────────────────────────────────────
    function setModeBanner() {
        const recoveryItem = document.getElementById('mode-recovery');
        const longtermItem = document.getElementById('mode-longterm');

        if (isLongTerm) {
            recoveryItem?.classList.replace('mode-active', 'mode-inactive');
            recoveryItem?.querySelector('.mode-dot')?.classList.replace('mode-dot-recovery', 'mode-dot-inactive');
            longtermItem?.classList.replace('mode-inactive', 'mode-active');
            longtermItem?.querySelector('.mode-dot')?.classList.replace('mode-dot-inactive', 'mode-dot-longterm');
            document.getElementById('longterm-panel')?.style.setProperty('display', 'block');
        }
    }
    setModeBanner();

    // ─── Score Ring ───────────────────────────────────────
    function renderRing() {
        const trend = engine.analyzeTrend(history);
        const risk = engine.generateRiskCategory(patient.recoveryScore, trend);
        const color = { green: '#22c55e', yellow: '#eab308', red: '#ef4444' }[risk.color] || '#38bdf8';

        if (scoreNum) { scoreNum.textContent = patient.recoveryScore; scoreNum.style.color = color; }

        if (scoreArc) {
            const r = 52;
            const circ = 2 * Math.PI * r;
            const off = circ * (1 - patient.recoveryScore / 100);
            scoreArc.setAttribute('stroke-dasharray', circ);
            scoreArc.setAttribute('stroke-dashoffset', off);
            scoreArc.setAttribute('stroke', color);
        }

        if (chipEl) {
            const labels = { green: 'Low Risk', yellow: 'Monitor', red: 'High Risk' };
            chipEl.textContent = labels[risk.color] || 'Assessing';
            chipEl.className = `watch-chip watch-chip-${risk.color}`;
            chipEl.innerHTML = `<span class="watch-chip-dot"></span> ${labels[risk.color] || 'Assessing'}`;
        }
    }
    renderRing();

    // ─── Vitals ───────────────────────────────────────────
    function renderVitals() {
        if (hrEl) hrEl.textContent = patient.vitals.heartRate + ' bpm';
        if (tempEl) tempEl.textContent = patient.vitals.temperature + '°C';
        if (stepsEl) stepsEl.textContent = (3200 + Math.floor(Math.random() * 800)).toLocaleString();
    }
    renderVitals();

    // ─── Live Vitals Stream ───────────────────────────────
    function startStream() {
        setInterval(() => {
            const newHR = patient.vitals.heartRate + Math.round((Math.random() - 0.5) * 4);
            const newTemp = (patient.vitals.temperature + (Math.random() - 0.5) * 0.1).toFixed(1);

            // Update watch face small vitals
            const wHR = document.getElementById('wv-hr-sm');
            const wTemp = document.getElementById('wv-temp-sm');
            if (wHR) wHR.textContent = newHR;
            if (wTemp) wTemp.textContent = newTemp + '°';

            // Update detailed panel
            if (hrEl) { hrEl.textContent = newHR + ' bpm'; hrEl.classList.add('vital-updated'); setTimeout(() => hrEl.classList.remove('vital-updated'), 500); }
            if (tempEl) { tempEl.textContent = newTemp + '°C'; tempEl.classList.add('vital-updated'); setTimeout(() => tempEl.classList.remove('vital-updated'), 500); }

            // SpO2
            const spo2Val = Math.min(100, Math.max(92, patient.vitals.oxygenSaturation + Math.round((Math.random() - 0.5) * 2)));
            const spo2El = document.getElementById('vdc-spo2');
            if (spo2El) spo2El.textContent = spo2Val + '%';
        }, 2500);
    }
    startStream();

    // ─── Battery Simulation ───────────────────────────────
    if (battEl) {
        let bat = 78;
        battEl.textContent = bat + '%';
        setInterval(() => { battEl.textContent = bat + '%'; }, 60000);
    }

    // ─── Recovery Chart ───────────────────────────────────
    function renderChart() {
        const canvas = document.getElementById('recovery-chart-os');
        if (!canvas || typeof Chart === 'undefined') return;

        const labels = history.map(h => h.date);
        const scores = history.map(h => h.score);
        const trend = engine.analyzeTrend(history);
        const risk = engine.generateRiskCategory(patient.recoveryScore, trend);
        const color = { green: '#22c55e', yellow: '#eab308', red: '#ef4444' }[risk.color] || '#38bdf8';

        new Chart(canvas, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Recovery Score',
                    data: scores,
                    borderColor: color,
                    backgroundColor: color + '14',
                    borderWidth: 2,
                    tension: 0.45,
                    fill: true,
                    pointRadius: 3,
                    pointBackgroundColor: color
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { backgroundColor: 'rgba(10,15,30,0.9)', bodyColor: '#e2e8f0', titleColor: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1 }
                },
                scales: {
                    x: { ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
                    y: { min: 0, max: 100, ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } }
                }
            }
        });
    }
    renderChart();

    // ─── Weekly Summary ───────────────────────────────────
    function renderSummary() {
        const panel = document.getElementById('watch-summary-panel');
        if (!panel) return;

        const trend = engine.analyzeTrend(history);
        const summary = engine.generateWeeklySummary(patient, history);
        const eta = engine.predictRecoveryCompletion(patient, trend);

        panel.innerHTML = `
      <div class="summary-stats-row">
        <div class="sum-stat"><span class="sum-stat-label">7-Day Avg</span><span class="sum-stat-value">${summary.averageScore}</span></div>
        <div class="sum-stat"><span class="sum-stat-label">Best Day</span><span class="sum-stat-value">${summary.bestDay}</span></div>
        <div class="sum-stat"><span class="sum-stat-label">Trend</span><span class="sum-stat-value trend-${summary.trend}">${summary.trend.charAt(0).toUpperCase() + summary.trend.slice(1)}</span></div>
        <div class="sum-stat"><span class="sum-stat-label">Days Left</span><span class="sum-stat-value">${eta.daysRemaining}</span></div>
      </div>
      <div class="sum-highlights">
        ${summary.highlights.map(h => `<p>• ${h}</p>`).join('')}
      </div>
      <div class="sum-recommendation">📋 ${summary.recommendation}</div>
      <div style="margin-top:0.5rem;font-size:0.78rem;color:rgba(255,255,255,0.4)">Projected Recovery: <strong style="color:#38bdf8">${eta.eta}</strong></div>
    `;
    }
    renderSummary();

    // ─── Long-Term Panel ──────────────────────────────────
    function renderLongTermPanel() {
        const ltPanel = document.getElementById('longterm-data-panel');
        if (!ltPanel) return;

        // Simulated long-term health stats
        const steps = 7842;
        const sleep = { total: 7.2, deep: 1.8, light: 3.6, rem: 1.8 };
        const hrv = 42;
        const calories = 1840;

        ltPanel.innerHTML = `
      <div class="longterm-stats-grid">
        <div class="lt-stat-card">
          <span class="lt-stat-icon">👣</span>
          <div>
            <div class="lt-stat-label">Daily Steps</div>
            <div class="lt-stat-value">${steps.toLocaleString()}</div>
            <div class="lt-stat-sub">Goal: 8,000</div>
          </div>
        </div>
        <div class="lt-stat-card">
          <span class="lt-stat-icon">🔥</span>
          <div>
            <div class="lt-stat-label">Calories</div>
            <div class="lt-stat-value">${calories}</div>
            <div class="lt-stat-sub">kcal burned</div>
          </div>
        </div>
        <div class="lt-stat-card">
          <span class="lt-stat-icon">💤</span>
          <div>
            <div class="lt-stat-label">Sleep Last Night</div>
            <div class="lt-stat-value">${sleep.total}h</div>
            <div class="lt-stat-sub">Recommended: 7–9h</div>
          </div>
        </div>
        <div class="lt-stat-card">
          <span class="lt-stat-icon">📶</span>
          <div>
            <div class="lt-stat-label">Heart Rate Variability</div>
            <div class="lt-stat-value">${hrv} ms</div>
            <div class="lt-stat-sub">Good recovery indicator</div>
          </div>
        </div>
      </div>

      <div style="margin-bottom:0.85rem">
        <div class="watch-panel-title" style="margin-bottom:0.6rem">💤 Sleep Breakdown</div>
        <div class="sleep-bar-wrap">
          <div class="sleep-row">
            <span class="sleep-label">Deep</span>
            <div class="sleep-track"><div class="sleep-bar-fill sleep-deep" style="width:${(sleep.deep / sleep.total) * 100}%"></div></div>
            <span class="sleep-value">${sleep.deep}h</span>
          </div>
          <div class="sleep-row">
            <span class="sleep-label">Light</span>
            <div class="sleep-track"><div class="sleep-bar-fill sleep-light" style="width:${(sleep.light / sleep.total) * 100}%"></div></div>
            <span class="sleep-value">${sleep.light}h</span>
          </div>
          <div class="sleep-row">
            <span class="sleep-label">REM</span>
            <div class="sleep-track"><div class="sleep-bar-fill sleep-rem" style="width:${(sleep.rem / sleep.total) * 100}%"></div></div>
            <span class="sleep-value">${sleep.rem}h</span>
          </div>
        </div>
        <div class="sleep-total">Total: <strong>${sleep.total}h</strong> — Good quality sleep</div>
      </div>

      <div class="fall-alert-cta">
        <div class="fall-alert-info">
          <span style="font-size:1.2rem">🛡️</span>
          <div>
            <div class="fall-alert-text">Fall Detection Active</div>
            <div class="fall-alert-sub">Monitoring balance and movement anomalies 24/7</div>
          </div>
        </div>
        <button class="fall-alert-btn" onclick="window.AC360_SOUND?.playNotification?.()">Test Alert</button>
      </div>
    `;
    }

    // Render long-term panel regardless of mode (can be toggled)
    renderLongTermPanel();

    // ─── Emergency Button ─────────────────────────────────
    document.getElementById('emergency-btn')?.addEventListener('click', () => {
        sound?.playAlert?.();
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = '🚨 Emergency alert sent to your care team and emergency contact.';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 4500);
        }
    });

    // ─── Mode Toggle ─────────────────────────────────────
    document.getElementById('toggle-mode-btn')?.addEventListener('click', function () {
        const ltPanel = document.getElementById('longterm-section');
        const isVisible = ltPanel?.style.display !== 'none' && ltPanel?.style.display !== '';
        if (ltPanel) ltPanel.style.display = isVisible ? 'none' : 'block';
        this.textContent = isVisible ? 'View Long-Term Health →' : 'View Recovery Mode →';
        sound?.playNotification?.();
    });

    // ─── Check-In ─────────────────────────────────────────
    document.getElementById('checkin-btn')?.addEventListener('click', () => {
        const modal = document.getElementById('checkin-modal');
        if (modal) { modal.style.display = 'flex'; sound?.playNotification?.(); }
    });
    document.getElementById('checkin-cancel')?.addEventListener('click', () => {
        const modal = document.getElementById('checkin-modal');
        if (modal) modal.style.display = 'none';
    });
    document.getElementById('checkin-submit')?.addEventListener('click', () => {
        const painVal = document.getElementById('ci-pain')?.value;
        const symptoms = {
            redness: parseInt(document.getElementById('ci-redness')?.value || 0),
            swelling: parseInt(document.getElementById('ci-swelling')?.value || 0),
            discharge: document.getElementById('ci-discharge')?.checked || false,
            warmth: parseInt(document.getElementById('ci-warmth')?.value || 0)
        };

        const woundAnalysis = engine.analyzeWound(symptoms);
        const newVitals = { ...patient.vitals, painLevel: parseInt(painVal || patient.vitals.painLevel) };
        const newScore = engine.calculateRecoveryScore(newVitals, woundAnalysis);
        patient.recoveryScore = newScore;
        patient.woundStage = woundAnalysis;

        const trend = engine.analyzeTrend(history);
        patient.currentRisk = engine.generateRiskCategory(newScore, trend).color;
        renderRing();

        const modal = document.getElementById('checkin-modal');
        if (modal) modal.style.display = 'none';
        sound?.playSuccess?.();

        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = '✓ Check-in submitted. Your care team has been updated.';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3500);
        }
    });
    document.getElementById('checkin-modal')?.addEventListener('click', function (e) {
        if (e.target === this) this.style.display = 'none';
    });
});
