document.addEventListener('DOMContentLoaded', () => {
    // Markering af den aktive side i navigationen
    const page = document.body.dataset.page;
    const pageTargets = {
        home: 'index',
        prices: 'priser',
        projects: 'workshop',
        about: 'om',
        contact: 'contact'
    };

    if (pageTargets[page]) {
        document.querySelectorAll('.nav-box a, .off-screen-menu a').forEach((link) => {
            const href = (link.getAttribute('href') || '')
                .replace('./', '')
                .replace('.html', '')
                .replace(/\/$/, '');
            if (href === pageTargets[page]) {
                link.classList.add('is-active');
                link.setAttribute('aria-current', 'page');
            }
        });
    }

    // Hjælpefunktion på forsiden
    const issueModal = document.getElementById('issueModal');
    if (issueModal) {
        const title = issueModal.querySelector('[data-issue-modal-title]');
        const text = issueModal.querySelector('[data-issue-modal-text]');
        const link = issueModal.querySelector('[data-issue-modal-link]');
        let previousFocus = null;

        const closeIssue = () => {
            issueModal.classList.remove('open');
            issueModal.setAttribute('aria-hidden', 'true');
            window.SiteModalScroll?.unlock();
            previousFocus?.focus?.({ preventScroll: true });
        };

        document.querySelectorAll('[data-issue-card]').forEach((card) => {
            card.addEventListener('click', () => {
                previousFocus = document.activeElement;
                title.textContent = card.dataset.issueTitle || '';
                text.textContent = card.dataset.issueText || '';
                link.href = card.dataset.issueLink || 'priser';
                issueModal.classList.add('open');
                issueModal.setAttribute('aria-hidden', 'false');
                issueModal.querySelector('.issue-modal__close')?.focus({ preventScroll: true });
            });
        });

        issueModal.querySelectorAll('[data-issue-close]').forEach((el) => el.addEventListener('click', closeIssue));
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && issueModal.classList.contains('open')) closeIssue();
        });
    }

    // Før- og efterbilleder på projektsiden
    document.querySelectorAll('.before-after').forEach((comparison) => {
        const input = comparison.querySelector('.before-after__range');
        if (!input) return;
        const update = () => comparison.style.setProperty('--before-position', `${input.value}%`);
        input.addEventListener('input', update);
        update();
    });

    // Luk det foregående FAQ-svar ved åbning af et nyt
    const faqItems = [...document.querySelectorAll('.faq-item')];
    faqItems.forEach((item) => {
        item.addEventListener('toggle', () => {
            if (!item.open) return;
            faqItems.forEach((other) => {
                if (other !== item) other.open = false;
            });
        });
    });
});
