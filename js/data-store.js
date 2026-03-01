/**
 * AfterCare 360 — Data Store
 * Mock patient database with the 5 focus surgeries:
 * Hernia Repair, Appendectomy, Cesarean Section, Tonsillectomy, Hysterectomy
 */

window.AC360_DATA = (function () {

  const patients = [
    {
      id: 'P001',
      name: 'Nalwanga Queen',
      age: 34, gender: 'Female',
      procedure: 'Cesarean Section',
      surgeon: 'Dr. Nakato Prossy',
      ward: 'Maternity Ward A',
      discharged: '2026-02-22',
      expectedRecovery: '2026-03-22',
      daysPostOp: 3,
      recoveryScore: 31,
      currentRisk: 'red',
      woundStage: 'infected',
      vitals: {
        heartRate: 102,
        temperature: 38.4,
        oxygenSaturation: 94,
        bloodPressure: '145/92',
        painLevel: 8
      },
      clinicalNotes: 'URGENT: Possible wound infection post C-section. High fever, elevated HR. Doctor notified at 06:20. Antibiotics initiated.',
      activeAlerts: [
        { severity: 'critical', message: 'Temperature 38.4°C — possible post-op infection', time: '06:20' },
        { severity: 'critical', message: 'Heart rate 102 bpm — elevated tachycardia', time: '06:22' }
      ]
    },
    {
      id: 'P002',
      name: 'Musoke Ethan',
      age: 28, gender: 'Male',
      procedure: 'Appendectomy',
      surgeon: 'Dr. Ssebunya Ronald',
      ward: 'General Surgery Ward',
      discharged: '2026-02-20',
      expectedRecovery: '2026-03-05',
      daysPostOp: 5,
      recoveryScore: 61,
      currentRisk: 'yellow',
      woundStage: 'at-risk',
      vitals: {
        heartRate: 88,
        temperature: 37.6,
        oxygenSaturation: 96,
        bloodPressure: '128/84',
        painLevel: 5
      },
      clinicalNotes: 'Appendectomy recovery Day 5. Mild wound redness noted. Pain controlled. Monitoring for signs of adhesion.',
      activeAlerts: [
        { severity: 'warning', message: 'Wound redness score elevated — monitoring', time: '08:15' }
      ]
    },
    {
      id: 'P003',
      name: 'Kiggundu Moses',
      age: 52, gender: 'Male',
      procedure: 'Hernia Repair',
      surgeon: 'Dr. Mutebi Geoffrey',
      ward: 'General Surgery Ward',
      discharged: '2026-02-18',
      expectedRecovery: '2026-03-15',
      daysPostOp: 7,
      recoveryScore: 55,
      currentRisk: 'yellow',
      woundStage: 'at-risk',
      vitals: {
        heartRate: 79,
        temperature: 37.4,
        oxygenSaturation: 97,
        bloodPressure: '138/86',
        painLevel: 6
      },
      clinicalNotes: 'Inguinal hernia repair. Day 7 post-op. Patient reports significant groin discomfort on movement. Advised limited physical activity.',
      activeAlerts: [
        { severity: 'warning', message: 'Pain level 6/10 — review analgesia protocol', time: '09:00' }
      ]
    },
    {
      id: 'P004',
      name: 'Namukasa Grace',
      age: 41, gender: 'Female',
      procedure: 'Hysterectomy',
      surgeon: 'Dr. Namutebi Juliet',
      ward: 'Gynaecology Ward',
      discharged: '2026-02-17',
      expectedRecovery: '2026-03-17',
      daysPostOp: 8,
      recoveryScore: 84,
      currentRisk: 'green',
      woundStage: 'healing',
      vitals: {
        heartRate: 72,
        temperature: 36.8,
        oxygenSaturation: 98,
        bloodPressure: '118/76',
        painLevel: 2
      },
      clinicalNotes: 'Laparoscopic hysterectomy. Day 8 — recovery proceeding excellently. Wound healing normally. Discharged with physiotherapy plan.',
      activeAlerts: []
    },
    {
      id: 'P005',
      name: 'Ssemwogerere Brian',
      age: 16, gender: 'Male',
      procedure: 'Tonsillectomy',
      surgeon: 'Dr. Kibuuka Daniel',
      ward: 'ENT Ward',
      discharged: '2026-02-23',
      expectedRecovery: '2026-03-06',
      daysPostOp: 2,
      recoveryScore: 72,
      currentRisk: 'green',
      woundStage: 'healing',
      vitals: {
        heartRate: 76,
        temperature: 37.1,
        oxygenSaturation: 99,
        bloodPressure: '112/70',
        painLevel: 3
      },
      clinicalNotes: 'Tonsillectomy Day 2. Throat pain managed with liquid analgesia. Hydration good. Patient tolerated soft diet.',
      activeAlerts: []
    }
  ];

  // Vitals history — 7 days per patient
  const vitalsHistory = {
    P001: [
      { date: '19 Feb', score: 48, hr: 90, temp: 37.2 },
      { date: '20 Feb', score: 44, hr: 94, temp: 37.6 },
      { date: '21 Feb', score: 40, hr: 98, temp: 38.0 },
      { date: '22 Feb', score: 35, hr: 101, temp: 38.2 },
      { date: '23 Feb', score: 31, hr: 102, temp: 38.4 },
      { date: '24 Feb', score: 28, hr: 105, temp: 38.6 },
      { date: '25 Feb', score: 31, hr: 102, temp: 38.4 }
    ],
    P002: [
      { date: '19 Feb', score: 55, hr: 86, temp: 37.3 },
      { date: '20 Feb', score: 58, hr: 85, temp: 37.4 },
      { date: '21 Feb', score: 60, hr: 87, temp: 37.5 },
      { date: '22 Feb', score: 62, hr: 86, temp: 37.5 },
      { date: '23 Feb', score: 61, hr: 88, temp: 37.6 },
      { date: '24 Feb', score: 60, hr: 89, temp: 37.7 },
      { date: '25 Feb', score: 61, hr: 88, temp: 37.6 }
    ],
    P003: [
      { date: '19 Feb', score: 50, hr: 82, temp: 37.1 },
      { date: '20 Feb', score: 52, hr: 80, temp: 37.2 },
      { date: '21 Feb', score: 54, hr: 79, temp: 37.3 },
      { date: '22 Feb', score: 55, hr: 78, temp: 37.4 },
      { date: '23 Feb', score: 56, hr: 79, temp: 37.4 },
      { date: '24 Feb', score: 55, hr: 80, temp: 37.4 },
      { date: '25 Feb', score: 55, hr: 79, temp: 37.4 }
    ],
    P004: [
      { date: '19 Feb', score: 62, hr: 80, temp: 36.9 },
      { date: '20 Feb', score: 67, hr: 78, temp: 36.8 },
      { date: '21 Feb', score: 71, hr: 75, temp: 36.8 },
      { date: '22 Feb', score: 76, hr: 73, temp: 36.7 },
      { date: '23 Feb', score: 79, hr: 72, temp: 36.8 },
      { date: '24 Feb', score: 82, hr: 72, temp: 36.8 },
      { date: '25 Feb', score: 84, hr: 72, temp: 36.8 }
    ],
    P005: [
      { date: '19 Feb', score: 65, hr: 80, temp: 37.0 },
      { date: '20 Feb', score: 68, hr: 78, temp: 36.9 },
      { date: '21 Feb', score: 70, hr: 77, temp: 37.0 },
      { date: '22 Feb', score: 72, hr: 76, temp: 37.0 },
      { date: '23 Feb', score: 71, hr: 76, temp: 37.1 },
      { date: '24 Feb', score: 72, hr: 76, temp: 37.1 },
      { date: '25 Feb', score: 72, hr: 76, temp: 37.1 }
    ]
  };

  // Wound images / stage descriptors
  const woundDescriptions = {
    healing: {
      icon: '🟢',
      label: 'Healing Normally',
      description: 'Healthy granulation tissue visible. Normal healing progression.',
      color: 'healing'
    },
    'at-risk': {
      icon: '🟡',
      label: 'Monitor Closely',
      description: 'Mild signs of inflammation. Increased monitoring recommended.',
      color: 'at-risk'
    },
    infected: {
      icon: '🔴',
      label: 'Attention Required',
      description: 'Signs of infection observed. Immediate clinical review recommended.',
      color: 'infected'
    }
  };

  // Wound timeline stages per status
  const woundImages = {
    healing: [
      { label: 'Day 1–2: Inflammation', description: 'Initial post-op swelling and redness — expected response.' },
      { label: 'Day 3–5: Proliferation', description: 'Tissue beginning to knit. Slight drainage may be present.' },
      { label: 'Day 6–8: Remodelling', description: 'Healthy granulation tissue visible. Wound closing normally.' }
    ],
    'at-risk': [
      { label: 'Day 1–2: Inflammation', description: 'Initial post-op swelling and redness — expected response.' },
      { label: 'Day 3–5: Elevated Redness', description: 'Wound edges showing persistent redness. Monitor closely.' },
      { label: 'Current: At Risk', description: 'Mild signs of inflammation detected. Increased monitoring recommended.' }
    ],
    infected: [
      { label: 'Day 1–2: Inflammation', description: 'Initial post-op swelling and redness — expected response.' },
      { label: 'Day 3–4: Deterioration', description: 'Wound showing signs of breakdown. Fever and elevated HR noted.' },
      { label: 'Current: Infected', description: 'Active infection confirmed. Antibiotics initiated. Immediate review required.' }
    ]
  };

  // Detailed Surgery profiles for accurate AI recovery modeling
  const surgeryProfiles = {
    'Hernia Repair': {
      typicalRecoveryDays: 14,
      scoringWeights: { vitals: 0.40, pain: 0.35, wound: 0.15, mobility: 0.10 },
      criticalComplications: ['severe pain spike', 'bulge at site'],
      maxDelayAllowedDays: 2
    },
    'Appendectomy': {
      typicalRecoveryDays: 21,
      scoringWeights: { vitals: 0.50, pain: 0.20, wound: 0.20, mobility: 0.10 },
      criticalComplications: ['fever > 38.0', 'sharp abdominal pain'],
      maxDelayAllowedDays: 3
    },
    'Cesarean Section': {
      typicalRecoveryDays: 42,
      scoringWeights: { vitals: 0.35, pain: 0.25, wound: 0.30, mobility: 0.10 },
      criticalComplications: ['heavy bleeding', 'incision infection', 'fever'],
      maxDelayAllowedDays: 5
    },
    'Tonsillectomy': {
      typicalRecoveryDays: 14,
      scoringWeights: { vitals: 0.30, pain: 0.50, wound: 0.0, mobility: 0.20 },
      criticalComplications: ['bright red bleeding', 'dehydration'],
      maxDelayAllowedDays: 1
    },
    'Hysterectomy': {
      typicalRecoveryDays: 42,
      scoringWeights: { vitals: 0.40, pain: 0.30, wound: 0.20, mobility: 0.10 },
      criticalComplications: ['heavy bleeding', 'shortness of breath', 'fever'],
      maxDelayAllowedDays: 7
    }
  };

  // Automation stats
  const automationStats = {
    nursingHoursSaved: 142,
    alertsDispatched: 23,
    readmissionsPrevented: 4,
    checkInsReceived: 89,
    escalationsTriggered: 3,
    avgResponseTime: '4.2 min'
  };

  // Messages from doctor (for watch swipe left)
  const doctorMessages = {
    P004: [
      { type: 'reminder', icon: '💊', title: 'Take Ibuprofen', body: 'Take 400mg with food at 20:00. Do not take on empty stomach.', time: '20:00' },
      { type: 'message', icon: '🩺', title: 'Dr. Namutebi', body: 'Looking good, Namukasa! Keep up the daily walks. See you Thursday.', time: '14:30' },
      { type: 'reminder', icon: '🤸', title: 'Physiotherapy Exercise', body: 'Complete your 10-minute pelvic floor exercise routine tonight.', time: '21:00' }
    ],
    P001: [
      { type: 'alert', icon: '🚨', title: 'Urgent: Check Temperature', body: 'Your temperature is elevated. Dr. Nakato has been notified.', time: 'Now' },
      { type: 'reminder', icon: '💊', title: 'Amoxicillin', body: 'Take prescribed antibiotic course — 500mg every 8 hours.', time: 'Due now' }
    ],
    P002: [
      { type: 'message', icon: '🩺', title: 'Dr. Ssebunya', body: 'Good progress, Musoke. Keep the wound clean and dry.', time: '09:15' },
      { type: 'reminder', icon: '💊', title: 'Pain Medication', body: 'Paracetamol 500mg — take if pain exceeds 5/10.', time: '12:00' }
    ],
    P003: [
      { type: 'reminder', icon: '🚶', title: 'Light Walking', body: 'Take a 10-minute gentle walk this afternoon. Avoid lifting.', time: '16:00' },
      { type: 'message', icon: '🩺', title: 'Dr. Mutebi', body: 'Your latest check-in looks acceptable. Maintain rest schedule.', time: '11:00' }
    ],
    P005: [
      { type: 'reminder', icon: '💧', title: 'Hydration', body: 'Drink at least 8 glasses of water today. Avoid acidic drinks.', time: 'Ongoing' },
      { type: 'reminder', icon: '🍦', title: 'Soft Diet Reminder', body: 'Only soft foods tonight — ice cream, yoghurt, or soup.', time: '18:00' }
    ]
  };

  // Medication schedule (for watch swipe right)
  const medications = {
    P001: [
      { name: 'Amoxicillin', dose: '500mg', time: '08:00', taken: true },
      { name: 'Paracetamol', dose: '1g', time: '14:00', taken: false },
      { name: 'Amoxicillin', dose: '500mg', time: '16:00', taken: false },
      { name: 'Paracetamol', dose: '1g', time: '22:00', taken: false }
    ],
    P002: [
      { name: 'Ibuprofen', dose: '400mg', time: '08:00', taken: true },
      { name: 'Paracetamol', dose: '500mg', time: '12:00', taken: true },
      { name: 'Ibuprofen', dose: '400mg', time: '16:00', taken: false },
      { name: 'Paracetamol', dose: '500mg', time: '20:00', taken: false }
    ],
    P003: [
      { name: 'Tramadol', dose: '50mg', time: '08:00', taken: true },
      { name: 'Omeprazole', dose: '20mg', time: '12:00', taken: false },
      { name: 'Tramadol', dose: '50mg', time: '20:00', taken: false }
    ],
    P004: [
      { name: 'Ibuprofen', dose: '400mg', time: '08:00', taken: true },
      { name: 'Ferrous Sulphate', dose: '200mg', time: '12:00', taken: true },
      { name: 'Ibuprofen', dose: '400mg', time: '20:00', taken: false }
    ],
    P005: [
      { name: 'Liquid Paracetamol', dose: '250mg/5ml', time: '08:00', taken: true },
      { name: 'Chlorhexidine Gargle', dose: '10ml', time: '12:00', taken: false },
      { name: 'Liquid Paracetamol', dose: '250mg/5ml', time: '20:00', taken: false }
    ]
  };

  // Check-in history
  const checkInHistory = {
    P001: [
      { date: '2026-02-24', morning: true, evening: true, score: 28, notes: 'High fever, pain 9/10' },
      { date: '2026-02-25', morning: true, evening: false, score: 31, notes: 'Still feverish' }
    ],
    P004: [
      { date: '2026-02-24', morning: true, evening: true, score: 82, notes: 'Feeling better today' },
      { date: '2026-02-25', morning: true, evening: false, score: 84, notes: 'Pain improving' }
    ]
  };

  return {
    patients,
    vitalsHistory,
    woundDescriptions,
    woundImages,
    surgeryProfiles,
    automationStats,
    doctorMessages,
    medications,
    checkInHistory,
    currentPatientId: 'P004' // Default to Namukasa (healthy, good demo)
  };
})();
