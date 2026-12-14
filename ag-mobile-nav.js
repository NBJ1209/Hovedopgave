/* BURGERMENU - Fælles funktioner til Priser og Om */
(() => {
    const header = document.querySelector('header');
    const menu = document.getElementById('ag-mobile-menu');
    const burger = header?.querySelector('.ham-menu');
    const sub = menu?.querySelector('.ag-submenu-toggle');
    const categories = document.getElementById('ag-mobile-categories');

    if (!menu || !burger || !sub || !categories) {
        return;
    }

    const mobile = matchMedia('(max-width:768px)');
    const isPrices = document.body.dataset.page === 'prices';

    // Ekstra container, så undermenuens højde kan animeres i CSS
    const panel = document.createElement('div');
    panel.className = 'ag-submenu-panel';
    categories.before(panel);
    panel.append(categories);
    categories.hidden = false;

    // Åbner og lukker undermenuen under Priser
    function setSub(open) {
        if (!open && categories.contains(document.activeElement)) {
            sub.focus({ preventScroll: true });
        }

        sub.setAttribute('aria-expanded', String(open));
        panel.classList.toggle('is-open', open);
        categories.inert = !open; // Lukket menu kan ikke vælges med Tab
        categories.setAttribute('aria-hidden', String(!open));
        sub.querySelector('span').textContent = open ? '−' : '+';
    }

    // Åbner og lukker selve burgermenuen
    function setMenu(open, restore = false) {
        const show = open && mobile.matches;

        if (show) {
            setSub(isPrices); // Undermenuen starter åben på prissiden
        }

        menu.classList.toggle('active', show);
        burger.classList.toggle('active', show);
        burger.setAttribute('aria-expanded', String(show));
        burger.setAttribute('aria-label', show ? 'Luk menu' : 'Åbn menu');
        menu.setAttribute('aria-hidden', String(!show));
        menu.inert = !show;

        if (show) {
            menu.scrollTop = 0;
            menu.querySelector('a').focus({ preventScroll: true });
        } else if (restore) {
            burger.focus({ preventScroll: true });
        }
    }

    burger.addEventListener('click', () => {
        setMenu(burger.getAttribute('aria-expanded') !== 'true', true);
    });

    sub.addEventListener('click', () => {
        setSub(sub.getAttribute('aria-expanded') !== 'true');
    });

    // Lukker menuen, når brugeren vælger et link
    menu.addEventListener('click', event => {
        const link = event.target.closest('a');

        if (!link) {
            return;
        }

        setMenu(false);

        // Flytter tastaturfokus til den valgte kategori på samme side
        if (link.getAttribute('href')?.startsWith('#')) {
            const target = document.getElementById(link.hash.slice(1));

            if (target) {
                target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            }
        }
    });

    // Gør det muligt at lukke menuen med Escape
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.classList.contains('active')) {
            setMenu(false, true);
        }
    });

    mobile.addEventListener('change', () => setMenu(false));
    setSub(isPrices);
    setMenu(false);
})();
