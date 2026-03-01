/**
 * AfterCare 360 — AI Engine
 * Medically-informed automated recovery intelligence
 * Version 2.4.1
 */

const AC360_AI = (() => {
    // ─── Default Base Scoring Weights ─────────────────────────────────
    const DEFAULT_WEIGHTS = {
        vitals: 0.45,
        pain: 0.20,
        wound: 0.25,
        mobility: 0.10
    };

    // ─── Clinical Thresholds ────────────────────────────────────────
    const THRESHOLDS = {
        temperature: { optimal: [36.1, 37.2], warning: [37.3, 38.0], critical: [38.1, 99] },
        heartRate: { optimal: [60, 85], warning: [86, 100], critical: [101, 999] },
        oxygenSat: { optimal: [97, 100], warning: [94, 96], critical: [0, 93] },
        painLevel: { optimal: [0, 3], warning: [4, 6], critical: [7, 10] }
    };

    const WOUND_SCORES = { healing: 100, 'at-risk': 55, infected: 15 };
    const RISK_THRESHOLDS = { green: 70, yellow: 45 };

    // ─── Utility Helpers ────────────────────────────────────────────
    function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

    function scoreVital(value, thresholds) {
        const [oLow, oHigh] = thresholds.optimal;
        const [wLow, wHigh] = thresholds.warning;
        if (value >= oLow && value <= oHigh) return 100;
        if (value >= wLow && value <= wHigh) return 60;
        return 20;
    }

    function parseBP(bp) {
        const [sys, dia] = bp.split('/').map(Number);
        return { systolic: sys, diastolic: dia };
    }

    function scoreBP(bp) {
        const { systolic, diastolic } = parseBP(bp);
        if (systolic <= 120 && diastolic <= 80) return 100;
        if (systolic <= 130 && diastolic <= 85) return 75;
        if (systolic <= 140 && diastolic <= 90) return 45;
        return 20;
    }

    // ─── Trend Analyzer ─────────────────────────────────────────────
    function analyzeTrend(history) {
        if (!history || history.length < 3) return { direction: 'stable', strength: 0, persistent: false };

        const scores = history.map(h => h.score);
        const n = scores.length;
        const recent = scores.slice(-3);
        const earlier = scores.slice(0, 3);

        const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const earlierAvg = earlier.reduce((a, b) => a + b, 0) / earlier.length;
        const delta = recentAvg - earlierAvg;

        // Linear regression slope
        const xMean = (n - 1) / 2;
        const yMean = scores.reduce((a, b) => a + b, 0) / n;
        let num = 0, den = 0;
        scores.forEach((y, x) => { num += (x - xMean) * (y - yMean); den += (x - xMean) ** 2; });
        const slope = den !== 0 ? num / den : 0;

        // Persistent decline detection
        const persistent = recent.every((v, i) => i === 0 || v <= recent[i - 1]);

        return {
            direction: delta > 4 ? 'improving' : delta < -4 ? 'declining' : 'stable',
            delta: Math.abs(delta).toFixed(1),
            slope: slope.toFixed(2),
            persistent,
            recentAvg: recentAvg.toFixed(1),
            earlierAvg: earlierAvg.toFixed(1)
        };
    }

    // ─── Core Functions ─────────────────────────────────────────────

    /**
     * Calculates a 0–100 recovery score from weighted vital signs, wound state, and surgery profile.
     * @param {Object} vitals - Patient vitals object
     * @param {string} woundStage - 'healing' | 'at-risk' | 'infected'
     * @param {string} procedure - The name of the procedure (e.g. 'Hernia Repair')
     * @returns {Object} { score: 0-100, breakdown: {}, confidenceIndex: 0-100 }
     */
    function calculateRecoveryScore(vitals, woundStage, procedureData = null, missedCheckIns = 0) {
        // Vital normalizations
        const tempScore = scoreVital(vitals.temperature, THRESHOLDS.temperature);
        const hrScore = scoreVital(vitals.heartRate, THRESHOLDS.heartRate);
        const spo2Score = scoreVital(vitals.oxygenSaturation, THRESHOLDS.oxygenSat);
        const bpScore = scoreBP(vitals.bloodPressure);
        const combinedVitalsScore = (tempScore * 0.3) + (hrScore * 0.25) + (spo2Score * 0.3) + (bpScore * 0.15);

        const painScore = 100 - (vitals.painLevel / 10) * 100;
        const woundScore = WOUND_SCORES[woundStage] ?? 50;

        // Use default weights, or custom weights if a profile exists
        const weights = procedureData?.scoringWeights || DEFAULT_WEIGHTS;

        // Mobility is simulated based on pain/vitals for the demo calculation
        const mobilityScore = clamp((combinedVitalsScore * 0.5) + (painScore * 0.5), 0, 100);

        const rawScore =
            combinedVitalsScore * weights.vitals +
            painScore * weights.pain +
            woundScore * weights.wound +
            mobilityScore * weights.mobility;

        // Calculate Recovery Confidence Index (RCI)
        let rci = 98; // Base confidence
        rci -= (missedCheckIns * 15); // Large penalty for missed check-ins
        if (vitals.oxygenSaturation < 94) rci -= 10; // Signal instability

        const finalScore = clamp(Math.round(rawScore), 0, 100);
        rci = clamp(Math.round(rci), 0, 100);

        return {
            score: finalScore,
            rci: rci, // Recovery Confidence Index
            breakdown: {
                vitalStability: Math.round(combinedVitalsScore),
                woundHealing: woundScore,
                painSymptoms: Math.round(painScore),
                mobility: Math.round(mobilityScore),
                compliance: missedCheckIns === 0 ? 100 : Math.max(0, 100 - (missedCheckIns * 25)),
                trendStability: 90 // Default static for demo calculation, updated via trend engine
            }
        };
    }

    /**
     * Analyzes wound condition based on reported symptoms.
     * @param {Object} symptoms - { redness, swelling, discharge, warmth }
     * @returns {string} 'healing' | 'at-risk' | 'infected'
     */
    function analyzeWound(symptoms) {
        const { redness = 0, swelling = 0, discharge = false, warmth = 0 } = symptoms;
        const inflammationScore = redness + swelling + warmth + (discharge ? 4 : 0);

        if (inflammationScore >= 7) return 'infected';
        if (inflammationScore >= 3) return 'at-risk';
        return 'healing';
    }

    /**
     * Generates a color-coded risk category.
     * @param {number} score - Recovery score 0–100
     * @param {Object} trend - Output of analyzeTrend()
     * @returns {Object} { category, color, urgency }
     */
    function generateRiskCategory(score, trend) {
        let category, color, urgency;

        if (score >= RISK_THRESHOLDS.green) {
            category = 'Low Risk';
            color = 'green';
            urgency = 'routine';
        } else if (score >= RISK_THRESHOLDS.yellow) {
            category = 'Moderate Risk';
            color = 'yellow';
            urgency = 'monitor';
        } else {
            category = 'High Risk';
            color = 'red';
            urgency = 'urgent';
        }

        // Escalate if trend is persistently declining
        if (trend?.persistent && trend?.direction === 'declining' && color !== 'red') {
            color = color === 'green' ? 'yellow' : 'red';
            category = color === 'yellow' ? 'Elevated Risk (Trend)' : 'High Risk (Escalated)';
            urgency = color === 'red' ? 'urgent' : 'monitor';
        }

        return { category, color, urgency };
    }

    /**
     * Generates an empathetic, natural-language AI explanation for the patient.
     * @param {number} score - Recovery score
     * @param {string} riskColor - 'green' | 'yellow' | 'red'
     * @param {Object} vitals - Patient vitals
     * @param {Object} trend - Trend analysis result
     * @returns {string} Natural language explanation
     */
    function generateAIExplanation(score, riskColor, vitals, trend) {
        const trendPhrases = {
            improving: 'Your recovery trend is heading in the right direction. ',
            declining: 'There are some signs that need your doctor\'s attention. ',
            stable: 'Your recovery is progressing at a steady pace. '
        };

        const openings = {
            green: 'Great news! Your recovery is going very well.',
            yellow: 'Your recovery is progressing, though a few things need attention.',
            red: 'Your monitoring data shows some concerning signs. Please contact your care team.'
        };

        let explanation = openings[riskColor] + ' ';
        explanation += trendPhrases[trend?.direction ?? 'stable'];

        const concerns = [];
        if (vitals.temperature > 37.5) concerns.push(`your temperature (${vitals.temperature}°C) is slightly elevated`);
        if (vitals.heartRate > 90) concerns.push(`your heart rate (${vitals.heartRate} bpm) is higher than resting baseline`);
        if (vitals.oxygenSaturation < 96) concerns.push(`your oxygen saturation (${vitals.oxygenSaturation}%) needs monitoring`);
        if (vitals.painLevel >= 6) concerns.push(`your reported pain level (${vitals.painLevel}/10) is above the comfortable threshold`);

        if (concerns.length > 0) {
            explanation += `The system has noted that ${concerns.join(' and ')}. `;
        }

        if (riskColor === 'green') {
            explanation += 'Keep up your daily check-ins and physiotherapy exercises. You\'re on track.';
        } else if (riskColor === 'yellow') {
            explanation += 'Your care team has been automatically notified. No immediate action is required unless symptoms worsen.';
        } else {
            explanation += 'An automated alert has been sent to your doctor. If you feel unwell, please call your emergency contact immediately.';
        }

        return explanation;
    }

    /**
     * Predicts estimated recovery completion date.
     * @param {Object} patient - Full patient record
     * @param {Object} trend - Trend result
     * @returns {Object} { eta, confidence, message }
     */
    function predictRecoveryCompletion(patient, trend) {
        const { recoveryScore, daysPostOp, expectedRecovery } = patient;
        const expectedDate = new Date(expectedRecovery);
        const today = new Date('2026-02-25');
        const daysRemaining = Math.ceil((expectedDate - today) / (1000 * 60 * 60 * 24));

        let adjustedDays = daysRemaining;
        let confidence = 'Medium';
        let message = '';

        if (recoveryScore >= 85 && trend?.direction === 'improving') {
            adjustedDays = Math.max(1, daysRemaining - Math.floor(daysRemaining * 0.15));
            confidence = 'High';
            message = 'Recovery is ahead of schedule. Projected early completion.';
        } else if (recoveryScore < 50 || trend?.direction === 'declining') {
            adjustedDays = daysRemaining + Math.ceil(daysRemaining * 0.20);
            confidence = 'Low';
            message = 'Recovery may take longer than expected. Contact your care team.';
        } else {
            message = 'Recovery is progressing on schedule.';
        }

        const eta = new Date(today);
        eta.setDate(eta.getDate() + adjustedDays);

        return {
            eta: eta.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
            confidence,
            daysRemaining: adjustedDays,
            message
        };
    }

    /**
     * Generates a 7-day weekly summary report.
     * @param {Object} patient - Full patient record
     * @param {Array} history - VitalsHistory array
     * @returns {Object} Weekly summary object
     */
    function generateWeeklySummary(patient, history) {
        const trend = analyzeTrend(history);
        const scores = history.map(h => h.score);
        const avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
        const minScore = Math.min(...scores);
        const maxScore = Math.max(...scores);
        const prediction = predictRecoveryCompletion(patient, trend);

        const highlights = [];
        if (trend.direction === 'improving') highlights.push('Consistent improvement across the past 7 days.');
        if (trend.direction === 'declining') highlights.push('Gradual decline detected — escalation protocol active.');
        if (patient.checkInsMissed > 0) highlights.push(`${patient.checkInsMissed} missed check-in(s) detected during this period.`);
        if (patient.vitals.temperature > 37.5) highlights.push('Elevated temperature trend warrants monitoring.');
        if (patient.activeAlerts && patient.activeAlerts.length > 0) highlights.push(`${patient.activeAlerts.length} automated alert(s) dispatched to care team.`);

        return {
            period: 'Last 7 Days',
            averageScore: avgScore,
            bestDay: maxScore,
            worstDay: minScore,
            trend: trend.direction,
            slope: trend.slope,
            prediction,
            highlights: highlights.length ? highlights : ['No significant concerns during this period.'],
            recommendation: trend.direction === 'declining'
                ? 'Clinical review recommended within 24 hours.'
                : trend.direction === 'stable' && parseFloat(avgScore) < 60
                    ? 'Schedule telehealth follow-up for further assessment.'
                    : 'Continue current recovery plan. Maintain daily check-ins.'
        };
    }

    // Expose public API
    return {
        calculateRecoveryScore,
        analyzeWound,
        generateRiskCategory,
        generateAIExplanation,
        predictRecoveryCompletion,
        generateWeeklySummary,
        analyzeTrend
    };
})();

window.AC360_AI = AC360_AI;
