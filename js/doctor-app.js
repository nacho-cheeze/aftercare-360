/**
 * AfterCare 360 — Doctor Dashboard App
 * Clinical command-center for monitoring multiple patients
 */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.AC360_DATA;
  const ai = window.AC360_AI;
  const sound = window.AC360_SOUND;

  let activePatientId = null;
  let chartInstances = {};

  // ─── Sort Patients by Risk ────────────────────────────────────
  const riskOrder = { red: 0, yellow: 1, green: 2 };
  const sortedPatients = [...data.patients].sort((a, b) =>
    riskOrder[a.currentRisk] - riskOrder[b.currentRisk]
  );

  // ─── Init ─────────────────────────────────────────────────────
  function init() {
    renderAlertBanner();
    renderPatientList();
    renderAnalyticsView();
    selectPatient(sortedPatients[0].id);
  }

  // ─── Alert Banner ─────────────────────────────────────────────
  function renderAlertBanner() {
    const banner = document.getElementById('doctor-alert-banner');
    if (!banner) return;

    const critical = sortedPatients.filter(p => p.currentRisk === 'red');
    if (critical.length === 0) { banner.style.display = 'none'; return; }

    const names = critical.map(p => p.name).join(', ');
    banner.style.display = 'flex';
    banner.innerHTML = `
      <span class="alert-icon">🚨</span>
      <span class="alert-msg"><strong>${critical.length} patient${critical.length > 1 ? 's' : ''} require immediate attention:</strong> ${names}</span>
      <button class="alert-dismiss" onclick="this.parentElement.style.display='none'">Dismiss</button>
    `;
    sound.playAlert();
  }

  // ─── Patient List ─────────────────────────────────────────────
  function renderPatientList() {
    const list = document.getElementById('patient-list');
    if (!list) return;

    list.innerHTML = sortedPatients.map(p => {
      const trend = ai.analyzeTrend(data.vitalsHistory[p.id]);
      const trendIcon = trend.direction === 'improving' ? '↗' : trend.direction === 'declining' ? '↘' : '→';
      return `
        <div class="patient-item risk-${p.currentRisk}" data-id="${p.id}" onclick="window.selectPatient('${p.id}')">
          <div class="patient-avatar risk-avatar-${p.currentRisk}">${p.name.split(' ').map(n => n[0]).join('')}</div>
          <div class="patient-item-info">
            <div class="patient-item-name">${p.name}</div>
            <div class="patient-item-sub">${p.procedure} · Day ${p.daysPostOp}</div>
            <div class="patient-item-sub">${p.surgeon}</div>
          </div>
          <div class="patient-item-score">
            <span class="score-number" style="color:${riskColor(p.currentRisk)}">${p.recoveryScore}</span>
            <span class="trend-icon">${trendIcon}</span>
            <span class="risk-dot risk-dot-${p.currentRisk}"></span>
          </div>
        </div>
      `;
    }).join('');
  }

  function riskColor(c) { return { green: '#22c55e', yellow: '#eab308', red: '#ef4444' }[c] || '#38bdf8'; }

  // ─── Select & Render Patient Detail ──────────────────────────
  window.selectPatient = function (id) {
    activePatientId = id;
    const p = data.patients.find(p => p.id === id);
    if (!p) return;

    // Highlight active
    document.querySelectorAll('.patient-item').forEach(el => {
      el.classList.toggle('active', el.dataset.id === id);
    });

    sound.playConfirm?.() || sound.playNotification();

    renderPatientDetail(p);
    renderTrendChart(p);
    renderWoundTimeline(p);
    renderAISummary(p);
  };

  // ─── Patient Detail Panel ─────────────────────────────────────
  function renderPatientDetail(p) {
    const panel = document.getElementById('patient-detail');
    if (!panel) return;

    const trend = ai.analyzeTrend(data.vitalsHistory[p.id]);
    const risk = ai.generateRiskCategory(p.recoveryScore, trend);

    panel.innerHTML = `
      <div class="detail-header">
        <div class="detail-avatar risk-avatar-${p.currentRisk}">${p.name.split(' ').map(n => n[0]).join('')}</div>
        <div class="detail-identity">
          <h2 class="detail-name">${p.name}</h2>
          <p class="detail-sub">${p.age} yrs · ${p.gender} · ${p.procedure}</p>
          <p class="detail-sub">Surgeon: ${p.surgeon}</p>
          <p class="detail-sub">Discharged: ${p.discharged} · Expected Recovery: ${p.expectedRecovery}</p>
        </div>
        <div class="detail-risk-badge risk-badge-${risk.color}">
          <span class="badge-label">${risk.category}</span>
          <span class="badge-score">${p.recoveryScore}<small>/100</small></span>
        </div>
      </div>

      <div class="vitals-grid">
        ${vitalCard('Heart Rate', p.vitals.heartRate + ' bpm', p.vitals.heartRate > 100 ? 'warn' : 'ok', '❤️')}
        ${vitalCard('Temperature', p.vitals.temperature + '°C', p.vitals.temperature > 37.5 ? 'warn' : 'ok', '🌡️')}
        ${vitalCard('SpO₂', p.vitals.oxygenSaturation + '%', p.vitals.oxygenSaturation < 96 ? 'warn' : 'ok', '🫁')}
        ${vitalCard('Blood Pressure', p.vitals.bloodPressure, 'ok', '💊')}
        ${vitalCard('Pain Level', p.vitals.painLevel + '/10', p.vitals.painLevel >= 6 ? 'warn' : 'ok', '🩹')}
        ${vitalCard('Wound Status', p.woundStage, p.woundStage !== 'healing' ? 'warn' : 'ok', '🩺')}
      </div>

      <div class="detail-notes">
        <h4>Clinical Notes</h4>
        <p>${p.clinicalNotes}</p>
      </div>

      ${p.activeAlerts.length > 0 ? `
        <div class="detail-alerts">
          <h4>Active Alerts</h4>
          ${p.activeAlerts.map(a => `<div class="alert-item alert-${a.severity}"><span>${a.severity === 'critical' ? '🚨' : '⚠️'}</span> <span>${a.message}</span><span class="alert-time">${a.time}</span></div>`).join('')}
        </div>` : ''}
    `;
  }

  function vitalCard(label, value, status, icon) {
    return `<div class="vital-card vital-${status}"><span class="vital-icon">${icon}</span><span class="vital-label">${label}</span><span class="vital-val">${value}</span></div>`;
  }

  // ─── Trend Chart ──────────────────────────────────────────────
  function renderTrendChart(p) {
    const canvas = document.getElementById('trend-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    if (chartInstances.trend) { chartInstances.trend.destroy(); }

    const history = data.vitalsHistory[p.id];
    const labels = history.map(h => h.date);
    const scores = history.map(h => h.score);
    const color = riskColor(p.currentRisk);

    chartInstances.trend = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Recovery Score',
            data: scores,
            borderColor: color,
            backgroundColor: `${color}18`,
            borderWidth: 2.5,
            tension: 0.45,
            fill: true,
            pointBackgroundColor: color,
            pointRadius: 4,
            pointHoverRadius: 6
          },
          {
            label: 'Target (70)',
            data: Array(labels.length).fill(70),
            borderColor: 'rgba(100,116,139,0.6)',
            borderDash: [6, 4],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: '#94a3b8', font: { size: 12 } } },
          tooltip: { backgroundColor: 'rgba(15,23,42,0.92)', titleColor: '#94a3b8', bodyColor: '#e2e8f0', borderColor: 'rgba(56,189,248,0.3)', borderWidth: 1 }
        },
        scales: {
          x: { ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { min: 0, max: 100, ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } }
        }
      }
    });
  }

  // ─── Wound Timeline ───────────────────────────────────────────
  function renderWoundTimeline(p) {
    const container = document.getElementById('wound-timeline');
    if (!container) return;

    const stages = data.woundImages[p.woundStage] || data.woundImages['healing'];
    container.innerHTML = `
      <div class="card-title">🩺 Wound Progression — ${p.name}</div>
      <div class="timeline-header"><span class="timeline-stage stage-${p.woundStage}">${p.woundStage.toUpperCase()}</span></div>
      <div class="timeline-items">
        ${stages.map((stage, i) => `
          <div class="timeline-item ${i === stages.length - 1 ? 'current' : ''}">
            <div class="timeline-dot ${i === stages.length - 1 ? 'dot-current' : ''}"></div>
            <div class="timeline-card">
              <div class="timeline-wound-visual wound-vis-${p.woundStage} ${i === stages.length - 1 ? 'wound-latest' : ''}">
                <div class="wound-icon">${i === stages.length - 1 && p.woundStage === 'infected' ? '🔴' : i === stages.length - 1 && p.woundStage === 'at-risk' ? '🟡' : '🟢'}</div>
                <div class="wound-label">${stage.label}</div>
              </div>
              <p class="timeline-desc">${stage.description}</p>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ─── AI Summary Panel ─────────────────────────────────────────
  function renderAISummary(p) {
    const panel = document.getElementById('ai-summary');
    if (!panel) return;

    const history = data.vitalsHistory[p.id];
    const trend = ai.analyzeTrend(history);
    const summary = ai.generateWeeklySummary(p, history);
    const risk = ai.generateRiskCategory(p.recoveryScore, trend);
    const eta = ai.predictRecoveryCompletion(p, trend);

    panel.innerHTML = `
      <div class="ai-header">
        <span class="ai-brain-icon">🤖</span>
        <div>
          <h4>AI Clinical Summary — ${p.name}</h4>
          <p class="ai-sub">Generated ${new Date().toLocaleTimeString()}</p>
        </div>
      </div>

      <div class="ai-risk-block ai-risk-${risk.color}">
        <span class="ai-risk-label">Risk Category</span>
        <span class="ai-risk-value">${risk.category}</span>
        <span class="ai-urgency">Action: ${risk.urgency.toUpperCase()}</span>
      </div>

      <div class="ai-stats-row">
        <div class="ai-stat"><span>7-Day Avg</span><strong>${summary.averageScore}</strong></div>
        <div class="ai-stat"><span>Trend</span><strong class="trend-${summary.trend}">${summary.trend}</strong></div>
        <div class="ai-stat"><span>Confidence</span><strong>${eta.confidence}</strong></div>
        <div class="ai-stat"><span>Days Left</span><strong>${eta.daysRemaining}</strong></div>
      </div>

      <div class="ai-highlights">
        <h5>AI Observations</h5>
        ${summary.highlights.map(h => `<p class="ai-hl-item">• ${h}</p>`).join('')}
      </div>

      <div class="ai-recommendation">
        <span>📋 Recommendation:</span> ${summary.recommendation}
      </div>

      <div class="ai-eta">
        <span>🗓 Projected Recovery:</span> <strong>${eta.eta}</strong> — ${eta.message}
      </div>
    `;
  }

  // ─── Analytics View ───────────────────────────────────────────
  function renderAnalyticsView() {
    renderAutomationStats();
    renderScoreDistribution();
  }

  // ─── Automation Stats Panel ───────────────────────────────────
  function renderAutomationStats() {
    const panelIds = ['automation-panel-analytics'];
    const stats = data.automationStats;

    panelIds.forEach(panelId => {
      const panel = document.getElementById(panelId);
      if (!panel) return;

      panel.innerHTML = `
          <div class="card-title">⚡ Automation Stats</div>
          <div class="auto-stats-grid">
            ${autoStat('Nursing Hours Saved', stats.nursingHoursSaved, 'hrs', '🩺', `Equivalent to ${Math.round(stats.nursingHoursSaved / 8)} full shifts automated`)}
            ${autoStat('Alerts Dispatched', stats.alertsDispatched, '', '📡', 'Real-time escalation without manual intervention')}
            ${autoStat('Readmissions Prevented', stats.readmissionsPrevented, '', '🏥', 'Estimated clinical intervention savings')}
            ${autoStat('Check-ins Received', stats.checkInsReceived, '', '✅', 'Patient-submitted and AI-analyzed remotely')}
            ${autoStat('Escalations Triggered', stats.escalationsTriggered, '', '🚨', 'High-risk events requiring immediate action')}
            ${autoStat('Avg Response Time', 0, '', '⏱', `System average: ${stats.avgResponseTime}`)}
          </div>
        `;

      // Animate stats in
      setTimeout(() => {
        panel.querySelectorAll('.auto-stat-value').forEach(el => {
          const target = parseInt(el.getAttribute('data-target'));
          if (isNaN(target) || target === 0) {
            el.textContent = el.getAttribute('data-static') || el.textContent;
            return;
          }
          let current = 0;
          const step = Math.ceil(target / 40);
          const interval = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = current + (el.getAttribute('data-suffix') || '');
            if (current >= target) clearInterval(interval);
          }, 40);
        });
      }, 400);
    });
  }

  function autoStat(label, value, suffix, icon, note) {
    return `
      <div class="auto-stat-card">
        <span class="auto-stat-icon">${icon}</span>
        <div class="auto-stat-info">
          <span class="auto-stat-label">${label}</span>
          <span class="auto-stat-value" data-target="${value}" data-suffix="${suffix}">${value > 0 ? '0' + suffix : note.split(':')[1]?.trim() || '—'}</span>
          <span class="auto-stat-note">${note}</span>
        </div>
      </div>
    `;
  }

  // ─── Score Distribution Chart ─────────────────────────────────
  function renderScoreDistribution() {
    const canvas = document.getElementById('benchmark-chart-analytics');
    if (!canvas || typeof Chart === 'undefined') return;

    if (chartInstances.benchmarkAnalytics) { chartInstances.benchmarkAnalytics.destroy(); }

    const patients = data.patients;
    const labels = patients.map(p => p.name.split(' ')[0]);
    const scores = patients.map(p => p.recoveryScore);
    const colors = patients.map(p => riskColor(p.currentRisk));

    chartInstances.benchmarkAnalytics = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Recovery Score',
          data: scores,
          backgroundColor: colors.map(c => c + '99'),
          borderColor: colors,
          borderWidth: 2,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(15,23,42,0.92)',
            titleColor: '#94a3b8',
            bodyColor: '#e2e8f0',
            borderColor: 'rgba(56,189,248,0.3)',
            borderWidth: 1,
            callbacks: {
              label: ctx => ` Score: ${ctx.parsed.y}/100`
            }
          }
        },
        scales: {
          x: { ticks: { color: '#94a3b8', font: { size: 12 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { min: 0, max: 100, ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } }
        }
      }
    });
  }

  // ─── Search Filter ────────────────────────────────────────────
  document.getElementById('patient-search')?.addEventListener('input', function () {
    const q = this.value.toLowerCase();
    document.querySelectorAll('.patient-item').forEach(item => {
      const name = item.querySelector('.patient-item-name')?.textContent?.toLowerCase() || '';
      item.style.display = name.includes(q) ? '' : 'none';
    });
  });

  init();
});
