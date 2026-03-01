/**
 * AfterCare 360 — Help System
 * Patient education, accessibility, and voice narration
 */

document.addEventListener('DOMContentLoaded', () => {
    const sound = window.AC360_SOUND;

    // ─── Step Walkthrough System ──────────────────────────────────
    let currentStep = 0;
    const steps = document.querySelectorAll('.walkthrough-step');
    const stepDots = document.querySelectorAll('.step-dot');
    const prevBtn = document.getElementById('step-prev');
    const nextBtn = document.getElementById('step-next');
    const stepCounter = document.getElementById('step-counter');

    function showStep(index) {
        steps.forEach((s, i) => {
            s.classList.toggle('active-step', i === index);
            s.classList.toggle('fade-in', i === index);
        });
        stepDots.forEach((d, i) => d.classList.toggle('dot-active', i === index));
        if (stepCounter) stepCounter.textContent = `Step ${index + 1} of ${steps.length}`;
        if (prevBtn) prevBtn.disabled = index === 0;
        if (nextBtn) nextBtn.textContent = index === steps.length - 1 ? 'Finish ✓' : 'Next →';
        currentStep = index;
        sound?.playConfirm?.() || sound?.playNotification();
    }

    prevBtn?.addEventListener('click', () => { if (currentStep > 0) showStep(currentStep - 1); });
    nextBtn?.addEventListener('click', () => {
        if (currentStep < steps.length - 1) { showStep(currentStep + 1); }
        else {
            const outro = document.getElementById('walkthrough-complete');
            if (outro) { outro.style.display = 'block'; outro.classList.add('fade-in'); }
            sound?.playSuccess?.();
        }
    });

    stepDots.forEach((dot, i) => dot.addEventListener('click', () => showStep(i)));

    if (steps.length > 0) showStep(0);

    // ─── FAQ Accordion ────────────────────────────────────────────
    document.querySelectorAll('.faq-item').forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = item.querySelector('.faq-icon');

        question?.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item').forEach(i => {
                i.classList.remove('open');
                const a = i.querySelector('.faq-answer');
                const ic = i.querySelector('.faq-icon');
                if (a) { a.style.maxHeight = null; a.style.opacity = '0'; }
                if (ic) ic.textContent = '+';
            });
            if (!isOpen) {
                item.classList.add('open');
                if (answer) { answer.style.maxHeight = answer.scrollHeight + 'px'; answer.style.opacity = '1'; }
                if (icon) icon.textContent = '−';
                sound?.playNotification?.();
            }
        });
    });

    // ─── Voice Narration ──────────────────────────────────────────
    const narrationBtn = document.getElementById('narration-btn');
    const narrationStop = document.getElementById('narration-stop');
    let isNarrating = false;

    const stepNarrations = [
        'Welcome to AfterCare 360. To begin your daily check-in, tap the Check-In button on your patient watch screen. This takes about 2 minutes and helps your doctor know how you are doing today.',
        'After your check-in, use the Wound Scan feature. Your phone's camera gently captures a photo of your wound area.The AI system checks the image and gives you a color - coded result.',
    'Your Recovery Score is a number from zero to 100. The higher the number, the better your recovery is going. Green means everything looks good. Yellow means your doctor has been notified. Red means you should contact your care team right away.',
        'The colors tell you your current risk level. Green is low risk and means you are recovering well. Yellow means your doctor is monitoring you more closely. Red means urgent attention is needed and your care team has already been alerted.',
        'Your AfterCare journey typically takes two to eight weeks depending on your surgery. The system will track your progress every day and tell your doctor if anything needs attention. You do not need to worry about anything technical.',
        'If you feel serious pain, have difficulty breathing, notice your wound is very red or swollen, or have a high temperature above 38 degrees, please call your emergency contact or go to the hospital immediately.',
    ];

    narrationBtn?.addEventListener('click', () => {
        if (isNarrating) return;
        isNarrating = true;
        narrationBtn.textContent = '🔊 Speaking...';
        narrationBtn.disabled = true;
        if (narrationStop) narrationStop.style.display = 'inline-flex';

        const text = stepNarrations[currentStep] || stepNarrations[0];
        sound?.speak(text, () => {
            isNarrating = false;
            if (narrationBtn) { narrationBtn.textContent = '🔊 Hear Explanation'; narrationBtn.disabled = false; }
            if (narrationStop) narrationStop.style.display = 'none';
        });
    });

    narrationStop?.addEventListener('click', () => {
        sound?.stopSpeech?.();
        isNarrating = false;
        if (narrationBtn) { narrationBtn.textContent = '🔊 Hear Explanation'; narrationBtn.disabled = false; }
        if (narrationStop) narrationStop.style.display = 'none';
    });

    // ─── Accessibility Toggles ────────────────────────────────────
    // Large Text Toggle
    document.getElementById('toggle-large-text')?.addEventListener('click', function () {
        document.body.classList.toggle('large-text');
        this.classList.toggle('active');
        this.textContent = document.body.classList.contains('large-text') ? '✓ Large Text On' : 'Aa Large Text';
        sound?.playConfirm?.();
    });

    // High Contrast Toggle
    document.getElementById('toggle-high-contrast')?.addEventListener('click', function () {
        document.body.classList.toggle('high-contrast');
        this.classList.toggle('active');
        this.textContent = document.body.classList.contains('high-contrast') ? '✓ High Contrast On' : '◑ High Contrast';
        sound?.playConfirm?.();
    });

    // Simple Language Toggle
    document.getElementById('toggle-simple-lang')?.addEventListener('click', function () {
        document.body.classList.toggle('simple-lang');
        this.classList.toggle('active');
        this.textContent = document.body.classList.contains('simple-lang') ? '✓ Simple Mode On' : '💬 Simple Language';

        // Swap complex/simple text
        document.querySelectorAll('[data-simple]').forEach(el => {
            if (document.body.classList.contains('simple-lang')) {
                el._originalText = el.textContent;
                el.textContent = el.getAttribute('data-simple');
            } else {
                if (el._originalText) el.textContent = el._originalText;
            }
        });
        sound?.playConfirm?.();
    });

    // ─── Safety Card Expand ───────────────────────────────────────
    document.querySelectorAll('.safety-card').forEach(card => {
        card.addEventListener('click', function () {
            this.classList.toggle('expanded');
            const detail = this.querySelector('.safety-detail');
            if (detail) {
                detail.style.maxHeight = this.classList.contains('expanded') ? detail.scrollHeight + 'px' : null;
            }
        });
    });

    // ─── Floating Help Button ─────────────────────────────────────
    const helpFloat = document.getElementById('help-float-btn');
    const helpFloat2 = document.getElementById('help-float-close');

    helpFloat?.addEventListener('click', () => {
        const emergency = document.getElementById('emergency-panel');
        if (emergency) { emergency.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });

    // ─── Scroll Reveal ────────────────────────────────────────────
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); } });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
});
