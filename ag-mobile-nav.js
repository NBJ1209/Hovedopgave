/* Mobilnavigation med undermenu til priser */
(() => {
    const header = document.querySelector('header'), menu = document.getElementById('ag-mobile-menu'), burger = header?.querySelector('.ham-menu'), sub = menu?.querySelector('.ag-submenu-toggle'), categories = document.getElementById('ag-mobile-categories');
    if (!menu || !burger || !sub || !categories)
        return;
    const mobile = matchMedia('(max-width:768px)');
    const isPrices = document.body.dataset.page === 'prices';
    // Grid gør det muligt at animere undermenuens højde
    const panel = document.createElement('div');
    panel.className = 'ag-submenu-panel';
    categories.before(panel);
    panel.append(categories);
    categories.hidden = false;
    function setSub(open) {
        if (!open && categories.contains(document.activeElement))
            sub.focus({ preventScroll: true });
        sub.setAttribute('aria-expanded', String(open));
        panel.classList.toggle('is-open', open);
        categories.inert = !open;
        categories.setAttribute('aria-hidden', String(!open));
        sub.querySelector('span').textContent = open ? '−' : '+';
    }
    function setMenu(open, restore = false) {
        const show = open && mobile.matches;
        const outside = [...document.body.children].filter(el => el !== header && el.matches('main,footer,.prices-layout,.hero-pic,.contact-popup,.ag-skip-link'));
        outside.forEach(el => { el.inert = show; });
        const logo = header.querySelector('.header-logo');
        if (logo)
            logo.inert = show;
        if (show)
            setSub(isPrices);
        menu.classList.toggle('active', show);
        burger.classList.toggle('active', show);
        burger.setAttribute('aria-expanded', String(show));
        burger.setAttribute('aria-label', show ? 'Luk menu' : 'Åbn menu');
        if (!show && menu.contains(document.activeElement))
            burger.focus({ preventScroll: true });
        menu.setAttribute('aria-hidden', String(!show));
        menu.inert = !show;
        if (show) {
            menu.scrollTop = 0;
            menu.querySelector('a').focus({ preventScroll: true });
        }
        else if (restore)
            burger.focus({ preventScroll: true });
    }
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true', true));
    sub.addEventListener('click', () => setSub(sub.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', e => {
        const a = e.target.closest('a');
        if (!a)
            return;
        setMenu(false);
        if (a.getAttribute('href')?.startsWith('#')) {
            const t = document.getElementById(a.hash.slice(1));
            if (t) {
                t.setAttribute('tabindex', '-1');
                t.focus({ preventScroll: true });
            }
        }
    });
    document.addEventListener('keydown', e => {
        if (!menu.classList.contains('active'))
            return;
        if (e.key === 'Escape') {
            e.preventDefault();
            setMenu(false, true);
            return;
        }
        if (e.key !== 'Tab')
            return;
        const stops = [...menu.querySelectorAll('a[href],button:not([disabled])')].filter(el => !el.closest('[inert]') && el.getClientRects().length);
        stops.push(burger);
        const i = stops.indexOf(document.activeElement);
        if (i < 0 || (!e.shiftKey && i === stops.length - 1) || (e.shiftKey && i === 0)) {
            e.preventDefault();
            stops[e.shiftKey ? stops.length - 1 : 0].focus();
        }
    });
    mobile.addEventListener('change', () => setMenu(false));
    setSub(isPrices);
    setMenu(false);
})();
