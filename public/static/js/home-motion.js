/* Home page scroll effects (decorative only):
 *   - a thin reading-progress line under the header,
 *   - a gentle depth (parallax) effect on the hero background on large screens.
 * Section fade-ins themselves are handled by home.js (.reveal) and home-dark.css.
 * Nothing here moves when the visitor has asked for reduced motion.
 */
(() => {
    'use strict';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const largeScreen = window.matchMedia('(min-width: 1024px)');
    const progressBar = document.getElementById('scrollProgress');
    const hero = document.querySelector('.hero');
    let frameRequested = false;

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
    onFrame();
})();
