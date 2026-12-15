const hoursNotice = document.getElementById('hoursNotice');

if (hoursNotice) {
    const closeButtons = hoursNotice.querySelectorAll('[data-hours-close]');
    let previouslyFocused = null;

    const openHoursNotice = () => {
        previouslyFocused = document.activeElement;
        hoursNotice.classList.add('is-visible');
        hoursNotice.setAttribute('aria-hidden', 'false');
        window.SiteModalScroll?.lock();
        hoursNotice.querySelector('.hours-notice__close')?.focus({ preventScroll: true });
    };

    const closeHoursNotice = () => {
        hoursNotice.classList.remove('is-visible');
        hoursNotice.setAttribute('aria-hidden', 'true');
        window.SiteModalScroll?.unlock();
        previouslyFocused?.focus?.({ preventScroll: true });
    };

    closeButtons.forEach((button) => button.addEventListener('click', closeHoursNotice));

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && hoursNotice.classList.contains('is-visible')) {
            closeHoursNotice();
        }
    });

    window.setTimeout(openHoursNotice, 1000);
}

// Hold lukkeknappen synlig, når indholdet ruller
if (hoursNotice) {
    const card = hoursNotice.querySelector('.hours-notice__card');
    const closeButton = hoursNotice.querySelector('.hours-notice__close');

    if (card && closeButton) {
        let frame = null;
        const syncClose = () => {
            frame = null;
            closeButton.style.setProperty('--hours-close-scroll-offset', `${card.scrollTop}px`);
        };

        card.addEventListener('scroll', () => {
            if (frame !== null) return;
            frame = requestAnimationFrame(syncClose);
        }, { passive: true });

        syncClose();
    }
}
