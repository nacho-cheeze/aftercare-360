/**
 * AfterCare 360 — Doctor Dashboard App (Elegant Spacious Redesign)
 */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.AC360_DATA;
  const ai = window.AC360_AI;
  const sound = window.AC360_SOUND;

  let activePatientId = null;
  let chartInstances = {};

  // Sort by risk: Red(0), Yellow(1), Green(2)
  const riskOrder = { red: 0, yellow: 1, green: 2 };
  const sortedPatients = [...data.patients].sort((a, b) =>
    riskOrder[a.currentRisk] - riskOrder[b.currentRisk]
  );

  function init() {
    renderAlertBanner();
    renderPatientList();
    renderAnalyticsView();
    // Default select highest risk
    if (sortedPatients.length > 0) {
      window.selectPatient(sortedPatients[0].id);
    }
  }

  // ─── ALERTS ──────────────────────────────────────────────────
  function renderAlertBanner() {
    const banner = document.getElementById('doctor-alert-banner');
    if (!banner) return;

    const critical = sortedPatients.filter(p => p.currentRisk === 'red');
    if (critical.length === 0) {
      banner.style.display = 'none';
      document.getElementById('alert-badge').style.display = 'none';
      return;
    }

    document.getElementById('alert-badge').style.display = 'inline-flex';
    document.getElementById('alert-badge').textContent = critical.length;

    const names = critical.map(p => p.name).join(', ');
    banner.style.display = 'flex';
    banner.innerHTML = `
      <span>🚨</span>
      <span class="msg">CRITICAL: ${critical.length} patient(s) need review (${names})</span>
      <button onclick="this.parentElement.style.display='none'">Dismiss</button>
    `;
    if (sound?.playAlert) sound.playAlert();
  }

  // ─── ROSTER (LEFT COLUMN) ────────────────────────────────────
  function renderPatientList() {
    const list = document.getElementById('patient-list');
    const headerCount = document.getElementById('roster-count');
    if (!list) return;

    if (headerCount) headerCount.textContent = `${sortedPatients.length} Active`;

    list.innerHTML = sortedPatients.map(p => {
      const trend = Math.random() > 0.5 ? '↗' : '↘'; // mock
      return `
        <div class="patient-card risk-${p.currentRisk}" data-id="${p.id}" onclick="window.selectPatient('${p.id}')">
          <div class="p-avatar">${p.name.charAt(0)}</div>
          <div class="p-info">
            <div class="p-name">${p.name}</div>
            <div class="p-meta">${p.procedure} · Day ${p.daysPostOp}</div>
          </div>
          <div class="p-score">
            <span class="score-num">${p.recoveryScore}</span>
            <span class="trend-icon">${trend}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  window.selectPatient = function (id) {
    activePatientId = id;
    const p = data.patients.find(x => x.id === id);
    if (!p) return;

    // Highlight roster
    document.querySelectorAll('.patient-card').forEach(el => {
      if (el.dataset.id === id) el.classList.add('active');
      else el.classList.remove('active');
    });

    if (sound?.playConfirm) sound.playConfirm();

    renderClinicalFocus(p);
  };

  // ─── CLINICAL FOCUS (RIGHT COLUMN) ───────────────────────────
  function renderClinicalFocus(p) {
    const panel = document.getElementById('patient-detail');
    if (!panel) return;

    // Calculate score & trend exactly as AI would
    const history = data.vitalsHistory[p.id];
    let trendObj = { direction: 'stable' };
    if (ai?.analyzeTrend) trendObj = ai.analyzeTrend(history);
    let riskObj = { category: 'Stable', color: p.currentRisk };
    if (ai?.generateRiskCategory) riskObj = ai.generateRiskCategory(p.recoveryScore, trendObj);

    panel.innerHTML = `
      <!-- Header -->
      <div class="clinical-header risk-${riskObj.color}">
        <div class="ch-identity">
          <h1 class="ch-name">${p.name}</h1>
          <div class="ch-details">
            <span class="ch-tag">🏥 ${p.ward}</span>
            <span class="ch-tag">🔪 ${p.procedure} (Day ${p.daysPostOp})</span>
            <span class="ch-tag">👨‍⚕️ ${p.surgeon}</span>
          </div>
        </div>
        <div class="ch-score-block risk-${riskObj.color}">
          <span class="ch-score-label">${riskObj.category}</span>
          <span class="ch-score-val">${p.recoveryScore}</span>
        </div>
      </div>

      <!-- Vitals Showcase -->
      <div class="vitals-showcase">
        ${renderVitalBox('Heart Rate', p.vitals.heartRate + ' bpm', '❤️', p.vitals.heartRate > 100 ? 'warn' : 'ok')}
        ${renderVitalBox('Temperature', p.vitals.temperature + ' °C', '🌡️', p.vitals.temperature > 37.8 ? 'warn' : 'ok')}
        ${renderVitalBox('SpO₂', p.vitals.oxygenSaturation + ' %', '🫁', p.vitals.oxygenSaturation < 95 ? 'crit' : 'ok')}
        ${renderVitalBox('Blood Pressure', p.vitals.bloodPressure, '💊', 'ok')}
        ${renderVitalBox('Pain Level', p.vitals.painLevel + ' /10', '🩹', p.vitals.painLevel > 5 ? 'warn' : 'ok')}
        ${renderVitalBox('Wound Status', p.woundStage.toUpperCase(), '🩺', p.woundStage !== 'healing' ? 'warn' : 'ok')}
      </div>

      <!-- AI and Chart Split -->
      <div class="data-split">
        <div class="panel-card" id="ai-summary-container">
          <h3 class="panel-title"><span>🤖</span> AI Intelligence Readout</h3>
          <div id="ai-content" class="ai-readout"></div>
        </div>
        <div class="panel-card">
          <h3 class="panel-title"><span>📈</span> 7-Day Recovery Trajectory</h3>
          <div class="chart-wrapper">
             <canvas id="trend-chart"></canvas>
          </div>
        </div>
      </div>

      <!-- Wound Timeline -->
      <div class="panel-card wound-horizontal" id="wound-timeline-container">
         <h3 class="panel-title"><span>🩹</span> Wound Progression Visualizer</h3>
         <div id="wound-track" class="wound-track"></div>
      </div>
    `;

    // Now populate sub-components into the injected DOM
    populateAISummary(p, history, trendObj, riskObj);
    populateTrendChart(p, history, riskObj.color);
    populateWoundTimeline(p);
  }

  function renderVitalBox(name, reading, icon, statusClass) {
    return `
      <div class="vital-box ${statusClass}">
        <div class="vital-header">
          <div class="vital-icon">${icon}</div>
          <span class="vital-name">${name}</span>
        </div>
        <div class="vital-reading">${reading}</div>
      </div>
    `;
  }

  // ─── AI SUB-COMPONENT ────────────────────────────────────────
  function populateAISummary(p, history, trendObj, riskObj) {
    const el = document.getElementById('ai-content');
    if (!el || !ai?.generateWeeklySummary) return;

    const summary = ai.generateWeeklySummary(p, history);
    const eta = ai.predictRecoveryCompletion(p, trendObj);

    el.innerHTML = `
      <div class="ai-block">
        <div class="ai-block-title">Clinical Narrative</div>
        <div class="ai-block-content">Over the last 7 days, recovery trend is <strong>${summary.trend.toUpperCase()}</strong>. ${summary.highlights.join(' ')}</div>
      </div>
      <div class="ai-block">
        <div class="ai-block-title">AI Recommendation</div>
        <div class="ai-block-content" style="color:var(--accent)">📋 ${summary.recommendation}</div>
      </div>
      <div class="ai-block" style="background:transparent; border:none; padding:0;">
        <div class="ai-block-title">Predicted Full Recovery</div>
        <div class="ai-block-content" style="font-family:var(--font-mono); font-size:1.1rem; color:var(--text-primary)">
          ⏳ ${eta.eta} <span style="font-size:0.8rem; color:var(--text-muted)">(${eta.confidence} confidence)</span>
        </div>
      </div>
    `;
  }

  // ─── CHART SUB-COMPONENT ─────────────────────────────────────
  function populateTrendChart(p, history, rColor) {
    const canvas = document.getElementById('trend-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    if (chartInstances.trend) chartInstances.trend.destroy();

    const colors = {
      red: '#F87171',
      yellow: '#FBBF24',
      green: '#34D399'
    };
    const cHex = colors[rColor] || '#E5C383';

    chartInstances.trend = new Chart(canvas, {
      type: 'line',
      data: {
        labels: history.map(x => x.date),
        datasets: [{
          label: 'Score',
          data: history.map(x => x.score),
          borderColor: cHex,
          backgroundColor: `${cHex}20`,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: cHex,
          pointRadius: 4,
          pointBorderWidth: 0
        }, {
          label: 'Baseline (70)',
          data: Array(history.length).fill(70),
          borderColor: 'rgba(255,255,255,0.15)',
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#9CA3AF' } },
          y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#9CA3AF' } }
        }
      }
    });
  }

  // ─── WOUND SUB-COMPONENT ─────────────────────────────────────
  function populateWoundTimeline(p) {
    const el = document.getElementById('wound-track');
    if (!el) return;

    const stages = data.woundImages[p.woundStage] || data.woundImages['healing'];

    el.innerHTML = stages.map((st, i) => {
      const isCurrent = (i === stages.length - 1);
      const icon = isCurrent && p.woundStage === 'infected' ? '🔴' : isCurrent && p.woundStage === 'at-risk' ? '🟡' : '🟢';
      return `
        <div class="wound-stage-card ${isCurrent ? 'current' : ''}">
          <div class="ws-icon">${icon}</div>
          <div class="ws-label">${st.label}</div>
          <div class="ws-desc">${st.description}</div>
        </div>
      `;
    }).join('');
  }

  // ─── ANALYTICS ───────────────────────────────────────────────
  function renderAnalyticsView() {
    // 1. Chart
    const canvas = document.getElementById('benchmark-chart-analytics');
    if (canvas && typeof Chart !== 'undefined') {
      if (chartInstances.benchmarkAnalytics) chartInstances.benchmarkAnalytics.destroy();

      const colors = { red: '#F87171', yellow: '#FBBF24', green: '#34D399' };

      chartInstances.benchmarkAnalytics = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: sortedPatients.map(x => x.name.split(' ')[0]),
          datasets: [{
            data: sortedPatients.map(x => x.recoveryScore),
            backgroundColor: sortedPatients.map(x => colors[x.currentRisk]),
            borderRadius: 8
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#9CA3AF' } },
            y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#9CA3AF' } }
          }
        }
      });
    }

    // 2. Data Table
    const tbody = document.getElementById('daily-patient-rows');
    if (tbody) {
      tbody.innerHTML = sortedPatients.map(p => `
        <tr>
          <td class="td-name">
            <span style="color:var(--risk-${p.currentRisk}); margin-right:6px">●</span>
            ${p.name}
          </td>
          <td>${p.procedure}</td>
          <td>${p.daysPostOp}</td>
          <td class="td-mono">${p.vitals.heartRate} <small>bpm</small></td>
          <td class="td-mono">${p.vitals.temperature} <small>°C</small></td>
          <td class="td-mono">${p.vitals.oxygenSaturation} <small>%</small></td>
          <td class="td-mono">${p.vitals.bloodPressure}</td>
          <td class="td-mono" style="${p.vitals.painLevel > 5 ? 'color:var(--risk-red)' : ''}">${p.vitals.painLevel}/10</td>
          <td class="td-mono" style="color:var(--risk-${p.currentRisk}); font-weight:700">${p.recoveryScore}</td>
        </tr>
      `).join('');
    }
  }

  // ─── SEARCH ──────────────────────────────────────────────────
  document.getElementById('patient-search')?.addEventListener('input', function (e) {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('.patient-card').forEach(el => {
      const name = el.querySelector('.p-name').textContent.toLowerCase();
      el.style.display = name.includes(q) ? 'flex' : 'none';
    });
  });

  init();
});
