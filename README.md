a# AfterCare 360 — Internal Technical Documentation

**INTERNAL USE ONLY — Developer Reference**
This document is not referenced from the live application and is strictly for the development team.

---

## 1. Architecture Overview

AfterCare 360 is a fully client-side web application (HTML + Vanilla JS + CSS). There is no backend server — all processing occurs in the browser using JavaScript modules. This makes the prototype runnable locally and deployable instantly on any static host (Netlify, Vercel, GitHub Pages).

```
Browser (Client Only)
│
├── index.html          →  Landing page (marketing + demo entry)
├── patient-watch.html  →  Patient monitoring interface
├── doctor-dashboard.html → Clinical command center
├── help.html           →  Patient education & support
│
├── js/data-store.js    →  Mock patient database (5 patients, vitals history)
├── js/ai-engine.js     →  Core AI scoring + NLP explanation module
├── js/sound-engine.js  →  Web Audio API tone synthesis + Web Speech API narration
├── js/main.js          →  Landing page scroll animations + particle canvas
├── js/watch-app.js     →  Patient watch interface controller
├── js/doctor-app.js    →  Doctor dashboard controller
└── js/help-system.js   →  Help page walkthrough + accessibility system
```

---

## 2. AI Engine Logic

### calculateRecoveryScore(vitals, woundStage)
Combines six clinical indicators into a 0–100 score using configurable weighted coefficients:

| Indicator | Weight | Source |
|---|---|---|
| Temperature | 18% | THRESHOLDS.temperature |
| Heart Rate | 15% | THRESHOLDS.heartRate |
| SpO₂ | 20% | THRESHOLDS.oxygenSat |
| Blood Pressure | 12% | scoreBP() |
| Pain Level | 15% | Linear inversion |
| Wound Condition | 20% | WOUND_SCORES map |

Each indicator is individually scored to 100 based on clinical safe ranges, then multiplied by its weight and summed. `clamp(0, 100)` prevents out-of-range values.

### analyzeWound(symptoms)
Accepts `{ redness, swelling, discharge, warmth }` (integer ratings 0–3 + boolean).
Computes `inflammationScore = redness + swelling + warmth + (discharge ? 4 : 0)`.
- **≥ 7** → `infected`
- **≥ 3** → `at-risk`
- **< 3** → `healing`

### generateRiskCategory(score, trend)
Maps score ranges to Green/Yellow/Red with an escalation override:
- **Green**: score ≥ 70
- **Yellow**: score ≥ 45
- **Red**: score < 45

**Escalation override**: If `trend.persistent === true && trend.direction === 'declining'`, risk color is escalated one level up (Green→Yellow, Yellow→Red).

### generateAIExplanation(score, riskColor, vitals, trend)
Constructs a patient-friendly natural language explanation using template phrases for:
1. Risk-based opening sentence
2. Trend direction phrase
3. Dynamic concern list based on which vitals exceed safe thresholds
4. Risk-appropriate closing advice

### analyzeTrend(history)
Uses linear regression on the 7-day history array to calculate slope.
- **Direction**: determined by comparing 3-day recent average vs. 3-day earlier average (Δ > 4 = improving, Δ < -4 = declining)
- **Persistent**: `true` if last 3 values are monotonically non-increasing

### predictRecoveryCompletion(patient, trend)
Adjusts expected recovery date based on score and trend:
- **Score ≥ 85 & improving** → days reduced by 15% (ahead of schedule)
- **Score < 50 or declining** → days increased by 20% (behind schedule)
- **Else** → unchanged (on schedule)

### generateWeeklySummary(patient, history)
Aggregates 7-day data into avg/min/max scores, identifies highlights (missed check-ins, fever trends, alert count), and produces a recommendation string.

---

## 3. Automation Logic Breakdown

All automation in AfterCare 360 is simulated client-side:

| Automation Event | Trigger Logic | Output |
|---|---|---|
| Alert banner | `currentRisk === 'red'` | Banner shown; `playAlert()` fires |
| Notification sound | Non-critical alert | `playNotification()` fires |
| Success sound | Check-in submitted | `playSuccess()` fires |
| Auto sort patient list | `sortedPatients` sorted by `riskOrder[currentRisk]` | Red patients always appear first |
| AI summary update | `selectPatient()` called | `renderAISummary()` called with fresh data |
| Live vitals stream | `setInterval(2500ms)` | Micro-fluctuation on HR, Temp, SpO₂ with CSS flash animation |
| Escalation detection | `trend.persistent && trend.direction === 'declining'` | `generateRiskCategory()` escalates color |

---

## 4. Sound Engine

**Technology**: Web Audio API (no audio files required — all synthesized).
- `playNotification()`: Two ascending sine tones (880Hz → 1046Hz)
- `playAlert()`: Three repeated square-wave pulses at 698Hz
- `playSuccess()`: Four-note ascending chime (C5 → G5 → C6)
- `playAmbient()`: Periodic low-frequency sine pulse at 220Hz

**Voice narration**: `speak(text)` uses `window.speechSynthesis` (Web Speech API) with rate=0.88 and a preferred English voice. Used exclusively on the help page.

---

## 5. File Structure Explanation

```
aftercare360/
├── walkthrough.md         ← This file (internal only)
├── index.html             ← Marketing landing page
├── patient-watch.html     ← Patient recovery portal
├── doctor-dashboard.html  ← Clinical monitoring dashboard
├── help.html              ← Patient education page
├── css/
│   ├── styles.css         ← Global design system + utilities
│   ├── watch.css          ← Patient interface specific styles
│   ├── doctor.css         ← Doctor dashboard specific styles
│   └── help.css           ← Help page specific styles
├── js/
│   ├── data-store.js      ← Mock database (5 patients + history)
│   ├── ai-engine.js       ← AI scoring + trend + prediction engine
│   ├── sound-engine.js    ← Web Audio synthesis + TTS
│   ├── main.js            ← Landing page logic
│   ├── watch-app.js       ← Patient watch controller
│   ├── doctor-app.js      ← Doctor dashboard controller
│   └── help-system.js     ← Help page controller
└── assets/
    ├── logo.png           ← App logo (AI-generated)
    ├── favicon.ico        ← Browser tab icon
    └── [other assets]
```

---

## 6. Scalability Model

### Phase 1 — Current Prototype (Present)
- Fully static, client-side only
- 5 simulated patients
- Runs on any device with a browser, no installation required
- Deployable instantly to Netlify/Vercel/GitHub Pages

### Phase 2 — Backend Integration (With Funding)
- Replace `data-store.js` with REST API calls to a Node.js/Express backend
- Database: PostgreSQL for patient records + TimescaleDB for time-series vitals
- Authentication: JWT tokens with role-based access (patient vs. doctor)
- Real wearable integration: Bluetooth Low Energy (BLE) → smartphone → API

### Phase 3 — Hospital Integration (Year 2)
- HL7 FHIR API compliance for Electronic Health Record (EHR) integration
- Integration with hospital systems: Epic, Cerner, MEDITECH
- Mobile apps: React Native for iOS and Android
- Medical device certification process (NAFDAC, CE, FDA clearance)

### Phase 4 — Scale & AI Improvement (Year 3+)
- Train ML models (TensorFlow/PyTorch) on anonymized patient cohort data
- Computer vision wound analysis using actual camera images
- Population-level analytics dashboard for hospital administrators
- Expansion to chronic disease management (diabetes, cardiac recovery)

---

## 7. Data Privacy Considerations

- **Current prototype**: All data is stored in browser memory (`window.AC360_DATA`). No data leaves the device. No network requests are made.
- **Production plan**:
  - End-to-end encryption (AES-256) for all data in transit (TLS 1.3) and at rest
  - Zero-knowledge architecture: hospital admins cannot access individual patient records
  - HIPAA (US), NDPR (Nigeria), GDPR (EU) compliance frameworks
  - Data minimization: only clinically necessary data is collected
  - Patient consent workflow with full data export and deletion rights
  - Audit logs for every data access event (immutable, tamper-evident)

---

## 8. Funding Roadmap

### Seed Round Target: ₦50M (~$30K USD)
- Hardware: 50 wearable monitoring prototypes
- Cloud hosting: AWS / Azure healthcare region setup
- Legal: Device registration, data protection legal review
- Team: 2 developers, 1 clinical advisor (part-time)

### Series A Target: ₦500M (~$300K USD)
- Full development team (5 engineers, 1 UX, 1 clinician)
- Hospital pilot program: 3 partner hospitals, 200 patients
- AI model training infrastructure
- Regulatory clearance process

### Revenue Model
- SaaS subscription per hospital: ₦150,000/month per ward
- Per-patient monitoring fee: ₦2,500/month (split with insurance)
- API licensing to EHR vendors

---

## 9. Deployment Plan

### Immediate (Today)
```
Open: c:\digital expo projects\aftercare 360\index.html in any browser
```

### Static Hosting (This Week)
```
1. Create account at netlify.com
2. Drag and drop the project folder
3. Get instant HTTPS URL → e.g., https://aftercare360.netlify.app
```

### Production Deployment (Future)
```bash
# Backend (Node.js)
npm install
npm run build
pm2 start server.js --name aftercare360

# Database
psql -f schema.sql
# Configure .env with DB credentials

# Nginx + SSL
certbot --nginx -d aftercare360.ng
```

---

## 10. Future Hospital Integration Plan

### Technical Integration Layer
- **HL7 FHIR R4 API**: Standard for health data interoperability
- **SMART on FHIR**: OAuth2-based authorization for EHR apps
- **IHE Profiles**: Cross-enterprise document sharing for wound images
- **Device Integration**: BLE/ANT+ wearable data pipelines

### Clinical Workflow Integration
- Auto-populate discharge summaries with AfterCare 360 activation instructions
- Ward nurses receive a daily "attention list" of yellow/red patients
- Surgeons see post-op recovery analytics on their existing dashboard
- Pharmacy: pain medication effectiveness linked to pain trend data

### Hospital Benefits Dashboard
- Estimated readmission prevention cost savings
- Nurse hours reclaimed through automation
- Average recovery duration reduction vs. control group
- Patient satisfaction scores integrated with recovery outcomes

---

## 11. Technical Expansion Strategy

### AI Layer Expansion
- **Computer Vision**: Replace symptom-based wound assessment with actual image CNN (ResNet-50 fine-tuned on wound dataset)
- **Predictive Risk Modeling**: XGBoost ensemble trained on 10,000+ post-op cases
- **NLP Clinical Notes**: GPT-based summarization of free-text patient notes into structured clinical data
- **Multi-modal Fusion**: Combine vitals + wound images + patient-reported outcomes into single risk model

### Platform Expansion
- **Telemedicine Integration**: Video call directly from the dashboard to the patient
- **Automated Prescription Renewal**: AI detects pain trends → suggests prescription review to doctor
- **Caregiver Portal**: Family member access with simplified status view
- **Insurance API**: Real-time risk reporting to health insurers for premium adjustment

### Infrastructure
- **Edge Computing**: Process sensitive vitals data on-device (privacy-preserving ML)
- **Offline-First Architecture**: Service workers for complete offline functionality
- **Multi-Region Deployment**: Lagos, Abuja, Port Harcourt nodes for low-latency Nigeria coverage
- **API Marketplace**: AfterCare 360 as a B2B API for other health apps (recovery scoring as a service)

---

*Last updated: February 25, 2026*
*Document version: 1.0.0*
*Classification: Internal — Development Team Only*
