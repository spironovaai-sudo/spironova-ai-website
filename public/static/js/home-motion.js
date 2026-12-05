/* Scroll progress, hero parallax, and the illustrated healthcare journey. */
(() => {
    'use strict';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const largeScreen = window.matchMedia('(min-width: 1024px)');
    const progressBar = document.getElementById('scrollProgress');
    const hero = document.querySelector('.hero');
    const careLayout = document.querySelector('.care-layout');
    const careSteps = [...careLayout.querySelectorAll('[data-care-step]')];
    const careFrames = [...careLayout.querySelectorAll('[data-care-frame]')];
    const careMarkers = [...careLayout.querySelectorAll('[data-care-marker]')];
    const pinnedCare = window.matchMedia('(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)');
    let currentCareStep = 0;
    let frameRequested = false;

    function updateCareStep() {
        if (!pinnedCare.matches) return;
        const bounds = careLayout.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;

        const readingLine = window.innerHeight * .55;
        const nextVisible = careSteps.findIndex(step => step.getBoundingClientRect().bottom >= readingLine);
        const next = nextVisible === -1 ? careSteps.length - 1 : nextVisible;
        if (next === currentCareStep) return;

        [careSteps, careFrames, careMarkers].forEach(elements => {
            elements[currentCareStep].classList.remove('is-current');
            elements[next].classList.add('is-current');
        });
        currentCareStep = next;
    }

    function onFrame() {
        frameRequested = false;
        const scrollTop = window.scrollY;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;

        if (progressBar) {
            const progress = scrollable > 0 ? Math.min(1, scrollTop / scrollable) : 0;
            progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
        }

        if (hero) {
            const parallax = !reducedMotion.matches && largeScreen.matches;
            const shift = parallax ? Math.min(scrollTop, hero.offsetHeight) : 0;
            hero.style.setProperty('--hero-shift', String(Math.round(shift)));
        }
        updateCareStep();
    }

    function requestFrame() {
        if (!frameRequested) {
            frameRequested = true;
            requestAnimationFrame(onFrame);
        }
    }

    window.addEventListener('scroll', requestFrame, { passive: true });
    window.addEventListener('resize', requestFrame, { passive: true });
    reducedMotion.addEventListener('change', requestFrame);
    largeScreen.addEventListener('change', requestFrame);
    function syncCareLayout() {
        careLayout.classList.toggle('is-enhanced', pinnedCare.matches);
        requestFrame();
    }
    pinnedCare.addEventListener('change', syncCareLayout);
    syncCareLayout();
})();
