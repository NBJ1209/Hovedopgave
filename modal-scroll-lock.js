(() => {
    let locked = false;
    let scrollPosition = 0;
    let previousStyles = null;

    const lock = () => {
        if (locked) return;

        locked = true;
        scrollPosition = window.scrollY || window.pageYOffset || 0;

        const body = document.body;
        const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);

        previousStyles = {
            position: body.style.position,
            top: body.style.top,
            left: body.style.left,
            right: body.style.right,
            width: body.style.width,
            overflow: body.style.overflow,
            paddingRight: body.style.paddingRight
        };

        const computedPaddingRight = parseFloat(window.getComputedStyle(body).paddingRight) || 0;

        document.documentElement.classList.add('site-modal-open');
        body.classList.add('site-modal-open');
        body.style.position = 'fixed';
        body.style.top = `-${scrollPosition}px`;
        body.style.left = '0';
        body.style.right = '0';
        body.style.width = '100%';
        body.style.overflow = 'hidden';

        if (scrollbarWidth > 0) {
            body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
        }
    };

    const unlock = () => {
        if (!locked) return;

        const body = document.body;
        const root = document.documentElement;
        const previousScrollBehavior = root.style.scrollBehavior;

        // Gendan scrollpositionen uden animation, når vinduet lukkes
        root.style.scrollBehavior = 'auto';

        root.classList.remove('site-modal-open');
        body.classList.remove('site-modal-open');

        if (previousStyles) {
            body.style.position = previousStyles.position;
            body.style.top = previousStyles.top;
            body.style.left = previousStyles.left;
            body.style.right = previousStyles.right;
            body.style.width = previousStyles.width;
            body.style.overflow = previousStyles.overflow;
            body.style.paddingRight = previousStyles.paddingRight;
        }

        window.scrollTo(0, scrollPosition);

        locked = false;
        previousStyles = null;

        // Gendan almindelig scrollanimation efter lukning
        requestAnimationFrame(() => {
            root.style.scrollBehavior = previousScrollBehavior;
        });
    };

    window.SiteModalScroll = { lock, unlock };
})();

// Hold lukkeknapper synlige uden at ændre layoutet
document.addEventListener('DOMContentLoaded', () => {
    const bindCloseToScroll = (container) => {
        if (!container || container.dataset.closeScrollBound === 'true') return;
        const closeButton = container.querySelector(':scope > .modal-close, :scope > .project-modal-close');
        if (!closeButton) return;

        container.dataset.closeScrollBound = 'true';
        let frame = null;

        const sync = () => {
            frame = null;
            closeButton.style.setProperty('--modal-close-scroll-offset', `${container.scrollTop}px`);
        };

        container.addEventListener('scroll', () => {
            if (frame !== null) return;
            frame = requestAnimationFrame(sync);
        }, { passive: true });

        sync();
    };

    document.querySelectorAll('.modal-box, .project-modal-box').forEach(bindCloseToScroll);
});
