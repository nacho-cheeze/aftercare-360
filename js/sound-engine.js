/**
 * AfterCare 360 — Sound Engine
 * Professional audio feedback using Web Audio API synthesis
 * Generates medical-grade tones without external audio files
 */

const AC360_SOUND = (() => {
    let audioCtx = null;
    let ambientInterval = null;
    let masterGain = null;

    function getContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            masterGain = audioCtx.createGain();
            masterGain.gain.value = 0.35;
            masterGain.connect(audioCtx.destination);
        }
        // Resume if suspended (browser autoplay policy)
        if (audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
    }

    function playTone({ frequency, duration, type = 'sine', volume = 0.4, fadeOut = true, delay = 0 }) {
        const ctx = getContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(masterGain);

        osc.type = type;
        osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);

        gain.gain.setValueAtTime(0, ctx.currentTime + delay);
        gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.01);

        if (fadeOut) {
            gain.gain.setValueAtTime(volume, ctx.currentTime + delay + duration * 0.7);
            gain.gain.linearRampToValueAtTime(0, ctx.currentTime + delay + duration);
        }

        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration + 0.05);
    }

    function addFilter(type, frequency) {
        const ctx = getContext();
        const filter = ctx.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        filter.connect(masterGain);
        return filter;
    }

    /**
     * Play a calm, two-note notification tone (non-urgent)
     */
    function playNotification() {
        playTone({ frequency: 880, duration: 0.18, type: 'sine', volume: 0.3 });
        playTone({ frequency: 1046, duration: 0.22, type: 'sine', volume: 0.25, delay: 0.20 });
    }

    /**
     * Play a three-pulse urgent alert tone for critical patients
     */
    function playAlert() {
        const pulses = [0, 0.28, 0.56];
        pulses.forEach(d => {
            playTone({ frequency: 698, duration: 0.2, type: 'square', volume: 0.5, delay: d });
        });
    }

    /**
     * Play a warm success chime
     */
    function playSuccess() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            playTone({ frequency: freq, duration: 0.22, type: 'sine', volume: 0.3, delay: i * 0.12 });
        });
    }

    /**
     * Play a soft confirm beep
     */
    function playConfirm() {
        playTone({ frequency: 660, duration: 0.14, type: 'sine', volume: 0.25 });
    }

    /**
     * Speak text using the built-in Web Speech API (voice narration for help page)
     * @param {string} text - Text to narrate
     * @param {Function} onEnd - Callback when speech ends
     */
    function speak(text, onEnd) {
        if (!('speechSynthesis' in window)) {
            console.warn('AC360: Speech synthesis not supported.');
            if (onEnd) onEnd();
            return;
        }

        window.speechSynthesis.cancel(); // Stop any ongoing speech

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.88;
        utterance.pitch = 1.0;
        utterance.volume = 0.9;

        // Prefer a calm, clear English voice
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(v =>
            v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Google'))
        ) || voices.find(v => v.lang.startsWith('en')) || voices[0];

        if (preferred) utterance.voice = preferred;
        if (onEnd) utterance.onend = onEnd;

        window.speechSynthesis.speak(utterance);
    }

    /**
     * Stop active narration
     */
    function stopSpeech() {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }

    /**
     * Play subtle ambient pulse (ambient medical monitoring feel)
     * @param {boolean} start - true to start, false to stop
     */
    function playAmbient(start = true) {
        if (!start) {
            clearInterval(ambientInterval);
            return;
        }
        const pattern = [0.20, 0.18, 0.20, 0.18];
        let idx = 0;
        function pulse() {
            playTone({ frequency: 220 + idx * 10, duration: 0.06, type: 'sine', volume: pattern[idx % pattern.length] * 0.15, fadeOut: true });
            idx = (idx + 1) % 8;
        }
        pulse();
        ambientInterval = setInterval(pulse, 1400);
    }

    /**
     * Set master volume (0.0 – 1.0)
     */
    function setVolume(v) {
        if (masterGain) masterGain.gain.value = Math.max(0, Math.min(1, v));
    }

    return {
        playNotification,
        playAlert,
        playSuccess,
        playConfirm,
        playAmbient,
        speak,
        stopSpeech,
        setVolume
    };
})();

window.AC360_SOUND = AC360_SOUND;
