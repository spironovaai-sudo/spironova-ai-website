/* Homepage interactions. Product imagery and copy come from the supplied brochures. */
(() => {
    'use strict';
    document.querySelector('[data-current-year]').textContent = new Date().getFullYear();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.getElementById('siteHeader');
    const navigation = document.getElementById('mainNav');
    const menuButton = document.getElementById('menuBtn');
    const backdrop = document.getElementById('mobileBackdrop');
    const productMenu = document.getElementById('productMenu');

    function setBackgroundInert(inert) {
        document.querySelector('main').inert = inert;
        document.querySelector('.site-footer').inert = inert;
    }

    function closeMenus(restoreFocus = false) {
        const wasOpen = navigation.classList.contains('is-open');
        navigation.classList.remove('is-open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
        backdrop.hidden = true;
        document.body.classList.remove('nav-open');
        setBackgroundInert(false);
        if (productMenu) productMenu.open = false;
        if (restoreFocus && wasOpen) menuButton.focus();
    }

    menuButton.addEventListener('click', () => {
        const open = menuButton.getAttribute('aria-expanded') !== 'true';
        navigation.classList.toggle('is-open', open);
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        backdrop.hidden = !open;
        document.body.classList.toggle('nav-open', open);
        setBackgroundInert(open);
    });
    backdrop.addEventListener('click', () => closeMenus(true));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenus(true);
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('.nav-dropdown') && productMenu) productMenu.open = false;
    });
    navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenus()));
    window.matchMedia('(min-width: 1024px)').addEventListener('change', event => {
        if (event.matches) closeMenus();
    });
    window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 10), { passive: true });
    header.classList.toggle('is-scrolled', window.scrollY > 10);

    // Reveal once; never hide content from browsers without observer support.
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
        document.documentElement.classList.add('reveal-enabled');
        const observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        }), { threshold: 0.08, rootMargin: '0px 0px 25px 0px' });
        document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
    }

    // Arrow keys, Home, and End work alongside normal tab navigation.
    function tabKeyboard(tabs, activate, vertical = false) {
        tabs.forEach((tab, index) => tab.addEventListener('keydown', event => {
            const forward = vertical ? 'ArrowDown' : 'ArrowRight';
            const backward = vertical ? 'ArrowUp' : 'ArrowLeft';
            let next;
            if (event.key === forward) next = (index + 1) % tabs.length;
            else if (event.key === backward) next = (index + tabs.length - 1) % tabs.length;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = tabs.length - 1;
            else return;
            event.preventDefault();
            activate(tabs[next]);
            tabs[next].focus();
        }));
    }

    const preview = document.getElementById('heroShowcase');
    const previewContent = preview.querySelector('.preview-content');
    const previewTabs = [...preview.querySelectorAll('[data-preview]')];
    const previews = previewTabs.map(tab => {
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        return {
            tab,
            panel,
            steps: [...panel.querySelectorAll('[data-preview-step]')],
            frames: [...panel.querySelectorAll('[data-preview-frame]')],
        };
    });
    const pauseButton = document.getElementById('previewPause');
    const pauseIcon = pauseButton.querySelector('i');
    const pauseLabel = pauseButton.querySelector('span');
    const flowLines = document.getElementById('heroFlowLines');
    let currentPreview = 0;
    let currentStep = 0;
    let paused = false;
    let hovering = false;
    let previewVisible = !('IntersectionObserver' in window);

    function showPreview(previewIndex, stepIndex = 0) {
        currentPreview = previewIndex;
        currentStep = stepIndex;
        const { steps, frames } = previews[previewIndex];
        steps.forEach((step, index) => step.setAttribute('aria-pressed', String(index === stepIndex)));
        frames.forEach((frame, index) => { frame.hidden = index !== stepIndex; });
        previews.forEach(({ tab, panel }, index) => {
            const active = index === previewIndex;
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
            panel.hidden = !active;
        });
    }

    function syncPreviewPlayback() {
        // The active product link must still be visible when the dialog restores focus.
        const dialogOpen = Boolean(document.querySelector('dialog[open]'));
        const motionOff = paused || reducedMotion.matches;
        const suspended = motionOff || document.hidden || dialogOpen;
        const running = !suspended && !hovering && previewVisible && !previewContent.contains(document.activeElement);
        preview.classList.toggle('preview-playing', running);
        document.body.classList.toggle('home-motion-paused', suspended);
        if (flowLines) flowLines.classList.toggle('is-paused', suspended || !previewVisible);
        pauseButton.setAttribute('aria-pressed', String(motionOff));
        pauseButton.disabled = reducedMotion.matches;
        pauseButton.setAttribute('aria-label', reducedMotion.matches ? 'Animation disabled by your reduced-motion preference' : paused ? 'Resume looping animations and product walkthroughs' : 'Pause looping animations and product walkthroughs');
        pauseIcon.classList.toggle('fa-play', motionOff);
        pauseIcon.classList.toggle('fa-pause', !motionOff);
        pauseLabel.textContent = reducedMotion.matches ? 'Motion off' : paused ? 'Play' : 'Pause';
    }

    function selectPreview(tab) {
        const index = previewTabs.indexOf(tab);
        if (index !== currentPreview) showPreview(index);
    }
    previews.forEach(({ tab, panel, steps }, previewIndex) => {
        tab.addEventListener('click', () => selectPreview(tab));
        steps.forEach((step, stepIndex) => step.addEventListener('click', () => showPreview(previewIndex, stepIndex)));
        panel.querySelector('.preview-chapters').hidden = false;
    });
    tabKeyboard(previewTabs, selectPreview);

    // The visible progress bar is the playback clock, so pausing keeps its exact position.
    preview.addEventListener('animationend', event => {
        const { steps } = previews[currentPreview];
        if (event.animationName !== 'previewChapterProgress' || event.target.closest('[data-preview-step]') !== steps[currentStep]) return;
        const nextStep = currentStep + 1;
        if (nextStep < steps.length) showPreview(currentPreview, nextStep);
        else showPreview((currentPreview + 1) % previews.length);
    });
    pauseButton.addEventListener('click', () => { paused = !paused; syncPreviewPlayback(); });
    previewContent.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse') return;
        hovering = true;
        syncPreviewPlayback();
    });
    previewContent.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;
        hovering = false;
        syncPreviewPlayback();
    });
    previewContent.addEventListener('focusin', syncPreviewPlayback);
    previewContent.addEventListener('focusout', () => setTimeout(syncPreviewPlayback, 0));
    document.addEventListener('visibilitychange', syncPreviewPlayback);
    reducedMotion.addEventListener('change', syncPreviewPlayback);
    if ('MutationObserver' in window) {
        const dialogObserver = new MutationObserver(syncPreviewPlayback);
        document.querySelectorAll('dialog').forEach(dialog => dialogObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
        previewVisible = entries[0].intersectionRatio >= .35;
        syncPreviewPlayback();
    }, { threshold: .35 }).observe(preview);
    preview.querySelector('.hero-tabs').hidden = false;
    pauseButton.hidden = false;
    document.body.classList.add('home-motion-ready');
    syncPreviewPlayback();

    // Product filters and accessible native detail dialogs.
    const productCards = [...document.querySelectorAll('[data-product-category]')];
    const filters = [...document.querySelectorAll('[data-product-filter]')];
    filters.forEach(button => button.addEventListener('click', () => {
        filters.forEach(filter => {
            const active = filter === button;
            filter.classList.toggle('is-active', active);
            filter.setAttribute('aria-pressed', String(active));
        });
        let count = 0;
        productCards.forEach(card => {
            card.hidden = button.dataset.productFilter !== 'all' && card.dataset.productCategory !== button.dataset.productFilter;
            if (!card.hidden) { count++; card.classList.add('is-visible'); }
        });
        document.getElementById('productCount').textContent = `Showing ${count} ${count === 1 ? 'product' : 'products'}`;
    }));

    const productDialog = document.getElementById('productDialog');
    let productOpener;
    document.querySelectorAll('[data-open-product]').forEach(trigger => trigger.addEventListener('click', event => {
        if (trigger.matches('a') && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
        const detail = [...document.querySelectorAll('[data-product-detail]')].find(panel => panel.dataset.productDetail === trigger.dataset.openProduct);
        if (!detail || !productDialog.showModal) return;
        event.preventDefault();
        productOpener = trigger;
        closeMenus();
        document.querySelectorAll('[data-product-detail]').forEach(panel => { panel.hidden = panel !== detail; });
        document.getElementById('productDialogTitle').textContent = detail.querySelector('h3').textContent;
        productDialog.showModal();
        document.documentElement.classList.add('modal-open');
        document.body.classList.add('modal-open');
        productDialog.scrollTop = 0;
        syncPreviewPlayback();
    }));
    productDialog.querySelector('[data-close-dialog]').addEventListener('click', () => productDialog.close());
    productDialog.addEventListener('click', event => {
        if (event.target !== productDialog) return;
        const rect = productDialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) productDialog.close();
    });
    productDialog.addEventListener('close', () => {
        document.body.classList.remove('modal-open');
        document.documentElement.classList.remove('modal-open');
        syncPreviewPlayback();
        if (productOpener && productOpener.isConnected) {
            const menu = productOpener.closest('details');
            if (menu && !menu.open && window.innerWidth < 1024) menuButton.focus({ preventScroll: true });
            else if (menu && !menu.open) menu.querySelector('summary').focus({ preventScroll: true });
            else productOpener.focus({ preventScroll: true });
        }
    });

    const solutionTabs = [...document.querySelectorAll('.solution-tab')];
    function activateSolution(tab) {
        solutionTabs.forEach(item => {
            const active = item === tab;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-selected', String(active));
            item.tabIndex = active ? 0 : -1;
            const panel = document.getElementById(item.getAttribute('aria-controls'));
            panel.hidden = !active;
            panel.classList.toggle('is-active', active);
        });
    }
    solutionTabs.forEach(tab => tab.addEventListener('click', () => activateSolution(tab)));
    tabKeyboard(solutionTabs, activateSolution, true);

    // Industry chips under the hero: the link scrolls to Solutions; this opens the matching tab there.
    document.querySelectorAll('[data-solution-link]').forEach(link => link.addEventListener('click', () => {
        const tab = document.getElementById(`tab-${link.dataset.solutionLink}`);
        if (tab) activateSolution(tab);
    }));

    // Brochures: metadata and cover images only until a PDF is explicitly opened.
    // The search box, topic filter and count are optional: the page may leave the
    // toolbar out, and the rest of this script must keep working when it does.
    const brochures = [...document.querySelectorAll('[data-brochure-category]')];
    const search = document.getElementById('brochureSearch');
    const category = document.getElementById('brochureCategory');
    const countLabel = document.getElementById('brochureCount');
    const emptyState = document.getElementById('brochureEmpty');
    const moreButton = document.getElementById('brochureMore');
    let expanded = false;
    function filterBrochures() {
        const query = search ? search.value.trim().toLowerCase() : '';
        const topic = category ? category.value : 'all';
        const matches = brochures.filter(card => (topic === 'all' || topic === card.dataset.brochureCategory) && card.dataset.brochureSearch.includes(query));
        const filtered = Boolean(query) || topic !== 'all';
        brochures.forEach(card => { card.hidden = true; });
        matches.forEach((card, index) => { card.hidden = !filtered && !expanded && index >= 6; });
        if (countLabel) countLabel.textContent = `${matches.length} ${matches.length === 1 ? 'brochure' : 'brochures'}`;
        if (emptyState) emptyState.hidden = matches.length > 0;
        if (moreButton) {
            moreButton.hidden = filtered || matches.length <= 6;
            moreButton.setAttribute('aria-expanded', String(expanded));
            moreButton.textContent = expanded ? 'Show fewer brochures' : `View all ${matches.length} brochures`;
        }
    }
    if (search) search.addEventListener('input', filterBrochures);
    if (category) category.addEventListener('change', filterBrochures);
    if (moreButton) moreButton.addEventListener('click', () => { expanded = !expanded; filterBrochures(); });
    if (brochures.length) filterBrochures();

    // Real section URLs, with smooth navigation inside this document.
    const sectionPaths = JSON.parse(document.getElementById('homeSectionPaths').textContent);
    const sectionByPath = new Map(Object.entries(sectionPaths).map(([section, path]) => [path, section]));
    const legacySection = window.location.hash.slice(1);
    if (Object.prototype.hasOwnProperty.call(sectionPaths, legacySection)) {
        history.replaceState(history.state, '', sectionPaths[legacySection] + window.location.search);
    }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    function scrollHomeSection(section, behavior, moveFocus = true) {
        const target = document.getElementById(section || 'main-content');
        if (!target) return;
        closeMenus();
        if (moveFocus) {
            const heading = target.querySelector('h1, h2') || target;
            if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        }
        if (section) target.scrollIntoView({ behavior, block: 'start' });
        else window.scrollTo({ top: 0, behavior });
    }

    function locationSection() {
        const anchor = document.getElementById(window.location.hash.slice(1));
        if (anchor) return anchor.id;
        return sectionByPath.get(window.location.pathname.replace(/\/$/, '') || '/');
    }

    const initialUrl = window.location.href;
    const initialSection = locationSection();
    let initialPositionPending = Boolean(initialSection);
    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href]');
        if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
        const url = new URL(link.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (link.classList.contains('skip-link') && url.hash === '#main-content') {
            event.preventDefault();
            initialPositionPending = false;
            scrollHomeSection('main-content', 'instant');
            return;
        }
        if (url.hash || (url.pathname !== '/' && !sectionByPath.has(url.pathname))) return;
        event.preventDefault();
        initialPositionPending = false;
        const nextUrl = url.pathname + url.search;
        if (nextUrl !== window.location.pathname + window.location.search || window.location.hash) {
            history.pushState(null, '', nextUrl);
        }
        scrollHomeSection(sectionByPath.get(url.pathname), reducedMotion.matches ? 'instant' : 'smooth');
    });
    window.addEventListener('popstate', () => {
        initialPositionPending = false;
        scrollHomeSection(locationSection(), 'instant', !window.location.hash);
    });

    // Direct visits land at the section, including after images and web fonts settle.
    function positionInitialSection() {
        if (initialPositionPending && window.location.href === initialUrl) {
            scrollHomeSection(initialSection, 'instant', false);
        }
    }
    if (initialPositionPending) {
        requestAnimationFrame(positionInitialSection);
        const finishInitialPosition = () => document.fonts.ready.then(positionInitialSection);
        if (document.readyState === 'complete') finishInitialPosition();
        else window.addEventListener('load', finishInitialPosition, { once: true });
        ['wheel', 'touchmove', 'keydown'].forEach(type => window.addEventListener(type, () => {
            initialPositionPending = false;
        }, { once: true, passive: true }));
    }

    // Highlight the visible section without changing the address on manual scrolling.
    if ('IntersectionObserver' in window) {
        const navLinks = [...document.querySelectorAll('[data-nav-section]')];
        const observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(link => link.classList.toggle('is-active', link.dataset.navSection === entry.target.id));
        }), { rootMargin: '-20% 0px -55% 0px', threshold: 0 });
        navLinks.forEach(link => {
            const target = document.getElementById(link.dataset.navSection);
            if (target) observer.observe(target);
        });
    }
})();
