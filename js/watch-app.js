/**
 * AfterCare 360 — Watch App (Patient Interface)
 * Simulates a wearable recovery monitoring interface
 */

document.addEventListener('DOMContentLoaded', () => {
    const data = window.AC360_DATA;
    const ai = window.AC360_AI;
    const sound = window.AC360_SOUND;

    // Load current patient
    const patient = data.patients.find(p => p.id === data.currentPatientId) || data.patients[0];
    const history = data.vitalsHistory[patient.id];

    // ─── DOM References ───────────────────────────────────────────
    const scoreEl = document.getElementById('recovery-score');
    const scoreArcEl = document.getElementById('score-arc');
    const riskBadgeEl = document.getElementById('risk-badge');
    const riskTextEl = document.getElementById('risk-text');
    const explanationEl = document.getElementById('ai-explanation');
    const etaEl = document.getElementById('recovery-eta');
    const heartRateEl = document.getElementById('vital-hr');
    const tempEl = document.getElementById('vital-temp');
    const spo2El = document.getElementById('vital-spo2');
    const bpEl = document.getElementById('vital-bp');
    const painEl = document.getElementById('vital-pain');
    const patientNameEl = document.getElementById('patient-name');
    const procedureEl = document.getElementById('patient-procedure');
    const daysPostOpEl = document.getElementById('days-postop');
    const checkInBtn = document.getElementById('checkin-btn');
    const woundScanBtn = document.getElementById('wound-scan-btn');
    const woundStatusEl = document.getElementById('wound-status');
    const woundDescEl = document.getElementById('wound-desc');
    const lastCheckInEl = document.getElementById('last-checkin');
    const surgeonEl = document.getElementById('surgeon-name');
    const alertBannerEl = document.getElementById('patient-alert-banner');
    const summaryPanel = document.getElementById('weekly-summary');

    // ─── Initialize Patient Data ──────────────────────────────────
    function init() {
        if (patientNameEl) patientNameEl.textContent = patient.name;
        if (procedureEl) procedureEl.textContent = patient.procedure;
        if (daysPostOpEl) daysPostOpEl.textContent = `Day ${patient.daysPostOp} Post-Op`;
        if (surgeonEl) surgeonEl.textContent = patient.surgeon;
        if (heartRateEl) heartRateEl.textContent = `${patient.vitals.heartRate} bpm`;
        if (tempEl) tempEl.textContent = `${patient.vitals.temperature}°C`;
        if (spo2El) spo2El.textContent = `${patient.vitals.oxygenSaturation}%`;
        if (bpEl) bpEl.textContent = patient.vitals.bloodPressure;
        if (painEl) painEl.textContent = `${patient.vitals.painLevel}/10`;

        const checkIns = data.checkInHistory[patient.id];
        if (lastCheckInEl && checkIns?.length) {
            lastCheckInEl.textContent = `Last check-in: ${checkIns[0].date}`;
        }

        renderScore();
        renderWoundStatus();
        renderAlerts();
        renderWeeklySummary();
        renderChart();
        startVitalsStream();
    }

    // ─── Score Ring ───────────────────────────────────────────────
    function renderScore() {
        const trend = ai.analyzeTrend(history);
        const risk = ai.generateRiskCategory(patient.recoveryScore, trend);
        const explain = ai.generateAIExplanation(patient.recoveryScore, risk.color, patient.vitals, trend);
        const eta = ai.predictRecoveryCompletion(patient, trend);

        if (scoreEl) {
            scoreEl.textContent = patient.recoveryScore;
            scoreEl.style.color = riskToColor(risk.color);
        }

        if (scoreArcEl) {
            const circumference = 2 * Math.PI * 54;
            const offset = circumference * (1 - patient.recoveryScore / 100);
            scoreArcEl.setAttribute('stroke-dasharray', circumference);
            scoreArcEl.setAttribute('stroke-dashoffset', offset);
            scoreArcEl.setAttribute('stroke', riskToColor(risk.color));
        }

        if (riskBadgeEl) {
            riskBadgeEl.textContent = risk.category;
            riskBadgeEl.className = `risk-badge risk-${risk.color}`;
        }

        if (riskTextEl) riskTextEl.textContent = risk.category;
        if (explanationEl) {
            explanationEl.textContent = explain;
            explanationEl.classList.add('fade-in');
        }
        if (etaEl) etaEl.textContent = `Projected Recovery: ${eta.eta} (${eta.confidence} confidence)`;
    }

    function riskToColor(color) {
        return { green: '#22c55e', yellow: '#eab308', red: '#ef4444' }[color] || '#38bdf8';
    }

    // ─── Wound Status Panel ───────────────────────────────────────
    function renderWoundStatus() {
        const stage = patient.woundStage;
        const samples = data.woundImages[stage];
        const latest = samples[samples.length - 1];

        if (woundStatusEl) {
            woundStatusEl.textContent = stage === 'healing' ? '✓ Healing Normally' : stage === 'at-risk' ? '⚠ Monitoring Required' : '🚨 Attention Needed';
            woundStatusEl.className = `wound-status-label wound-${stage}`;
        }
        if (woundDescEl) woundDescEl.textContent = latest.description;
    }

    // ─── Alerts Banner ────────────────────────────────────────────
    function renderAlerts() {
        if (!alertBannerEl) return;
        if (patient.alerts.length === 0) {
            alertBannerEl.style.display = 'none';
            return;
        }
        alertBannerEl.style.display = 'flex';
        const alert = patient.alerts[0];
        alertBannerEl.querySelector('.alert-msg').textContent = alert.message;
        if (alert.type === 'critical') {
            sound.playAlert();
            alertBannerEl.classList.add('critical');
        } else {
            sound.playNotification();
        }
    }

    // ─── Weekly Summary ───────────────────────────────────────────
    function renderWeeklySummary() {
        if (!summaryPanel) return;
        const summary = ai.generateWeeklySummary(patient, history);

        summaryPanel.innerHTML = `
      <div class="summary-header">
        <span class="summary-title">📊 Weekly AI Summary</span>
        <span class="summary-period">${summary.period}</span>
      </div>
      <div class="summary-stats">
        <div class="stat-item"><span class="stat-label">Avg. Score</span><span class="stat-value">${summary.averageScore}</span></div>
        <div class="stat-item"><span class="stat-label">Best Day</span><span class="stat-value">${summary.bestDay}</span></div>
        <div class="stat-item"><span class="stat-label">Trend</span><span class="stat-value trend-${summary.trend}">${summary.trend.charAt(0).toUpperCase() + summary.trend.slice(1)}</span></div>
      </div>
      <div class="summary-highlights">
        ${summary.highlights.map(h => `<p class="highlight-item">• ${h}</p>`).join('')}
      </div>
      <div class="summary-rec">💡 ${summary.recommendation}</div>
      <div class="summary-eta">🗓 ${summary.prediction.message} — Est. Recovery: <strong>${summary.prediction.eta}</strong></div>
    `;
    }

    // ─── Recovery Chart ───────────────────────────────────────────
    function renderChart() {
        const canvas = document.getElementById('recovery-chart');
        if (!canvas || typeof Chart === 'undefined') return;

        const labels = history.map(h => h.date);
        const scores = history.map(h => h.score);

        new Chart(canvas, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Recovery Score',
                    data: scores,
                    borderColor: riskToColor(patient.currentRisk),
                    backgroundColor: `${riskToColor(patient.currentRisk)}22`,
                    borderWidth: 2.5,
                    tension: 0.45,
                    fill: true,
                    pointBackgroundColor: riskToColor(patient.currentRisk),
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15,23,42,0.9)',
                        titleColor: '#94a3b8',
                        bodyColor: '#e2e8f0',
                        borderColor: 'rgba(56,189,248,0.3)',
                        borderWidth: 1
                    }
                },
                scales: {
                    x: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
                    y: { min: 0, max: 100, ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.05)' } }
                }
            }
        });
    }

    // ─── Live Vitals Streaming ────────────────────────────────────
    function startVitalsStream() {
        setInterval(() => {
            // Micro-fluctuation to simulate live wearable data
            const newHR = patient.vitals.heartRate + Math.round((Math.random() - 0.5) * 4);
            const newTemp = (patient.vitals.temperature + (Math.random() - 0.5) * 0.1).toFixed(1);
            const newSpo2 = Math.min(100, Math.max(90, patient.vitals.oxygenSaturation + Math.round((Math.random() - 0.5) * 2)));

            if (heartRateEl) heartRateEl.textContent = `${newHR} bpm`;
            if (tempEl) tempEl.textContent = `${newTemp}°C`;
            if (spo2El) spo2El.textContent = `${newSpo2}%`;

            // Pulse animation on vitals
            [heartRateEl, tempEl, spo2El].forEach(el => {
                el?.classList.add('vital-updated');
                setTimeout(() => el?.classList.remove('vital-updated'), 600);
            });
        }, 2500);
    }

    // ─── Check-In Form ────────────────────────────────────────────
    checkInBtn?.addEventListener('click', () => {
        const modal = document.getElementById('checkin-modal');
        if (modal) {
            modal.style.display = 'flex';
            modal.classList.add('fade-in');
            sound.playConfirm?.() || sound.playNotification();
        }
    });

    document.getElementById('checkin-submit')?.addEventListener('click', () => {
        const painInput = document.getElementById('ci-pain')?.value;
        const mobilityInput = document.getElementById('ci-mobility')?.value;
        const notesInput = document.getElementById('ci-notes')?.value;
        const symptoms = {
            redness: parseInt(document.getElementById('ci-redness')?.value || 0),
            swelling: parseInt(document.getElementById('ci-swelling')?.value || 0),
            discharge: document.getElementById('ci-discharge')?.checked || false,
            warmth: parseInt(document.getElementById('ci-warmth')?.value || 0)
        };

        const woundAnalysis = ai.analyzeWound(symptoms);
        const newVitals = { ...patient.vitals, painLevel: parseInt(painInput || patient.vitals.painLevel) };
        const newScore = ai.calculateRecoveryScore(newVitals, woundAnalysis);
        const trend = ai.analyzeTrend(history);
        const risk = ai.generateRiskCategory(newScore, trend);
        const explanation = ai.generateAIExplanation(newScore, risk.color, newVitals, trend);

        // Update patient data
        patient.recoveryScore = newScore;
        patient.woundStage = woundAnalysis;
        patient.currentRisk = risk.color;
        patient.vitals.painLevel = parseInt(painInput || patient.vitals.painLevel);

        // Update UI
        renderScore();
        renderWoundStatus();

        // Close modal
        const modal = document.getElementById('checkin-modal');
        if (modal) modal.style.display = 'none';

        sound.playSuccess();

        // Show confirmation
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = '✓ Check-in submitted. AI analysis complete.';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3500);
        }
    });

    document.getElementById('checkin-cancel')?.addEventListener('click', () => {
        const modal = document.getElementById('checkin-modal');
        if (modal) modal.style.display = 'none';
    });

    // ─── Wound Scan Simulation ────────────────────────────────────
    woundScanBtn?.addEventListener('click', () => {
        const scanPanel = document.getElementById('scan-panel');
        const scanProgress = document.getElementById('scan-progress');
        const scanResult = document.getElementById('scan-result');

        if (!scanPanel) return;
        scanPanel.style.display = 'block';
        scanPanel.classList.add('fade-in');
        if (scanResult) scanResult.style.display = 'none';
        if (scanProgress) {
            scanProgress.style.width = '0%';
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 8 + 4;
                if (progress >= 100) { progress = 100; clearInterval(interval); }
                scanProgress.style.width = `${progress}%`;
                if (progress === 100 && scanResult) {
                    setTimeout(() => {
                        scanResult.style.display = 'block';
                        scanResult.innerHTML = `
              <div class="scan-result-badge wound-${patient.woundStage}">
                ${patient.woundStage === 'healing' ? '✓ Healing Normally' : patient.woundStage === 'at-risk' ? '⚠ Monitor Closely' : '🚨 Medical Review Required'}
              </div>
              <p class="scan-result-text">${data.woundImages[patient.woundStage][2].description}</p>
            `;
                        sound.playSuccess();
                    }, 300);
                }
            }, 120);
        }
    });

    // ─── Close Modal on Backdrop Click ───────────────────────────
    document.getElementById('checkin-modal')?.addEventListener('click', function (e) {
        if (e.target === this) this.style.display = 'none';
    });

    init();
});
