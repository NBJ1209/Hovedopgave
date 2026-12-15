/* Åbning af servicebeskrivelser og markering af aktiv kategori */
(() => {
    const body = document.body;
    if (body.dataset.page !== 'prices')
        return;
    const header = body.querySelector('header');
    const links = [...body.querySelectorAll('.prices-sidebar a')];
    const sections = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
    const mobile = window.matchMedia('(max-width: 768px)');
    const updateHeight = () => body.style.setProperty('--price-header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    updateHeight();
    if ('ResizeObserver' in window)
        new ResizeObserver(updateHeight).observe(header);
    let pending = false;
    function updateActive() {
        const y = header.getBoundingClientRect().bottom + 100;
        let current = sections[0]?.id;
        for (const section of sections)
            if (section.getBoundingClientRect().top <= y)
                current = section.id;
        for (const a of links) {
            const active = a.hash === '#' + current;
            a.classList.toggle('active', active);
            if (active)
                a.setAttribute('aria-current', 'location');
            else
                a.removeAttribute('aria-current');
        }
        pending = false;
    }
    function schedule() {
        if (!pending) {
            pending = true;
            requestAnimationFrame(updateActive);
        }
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Kun én servicebeskrivelse eller FAQ åbnes ad gangen
    const disclosures = [...body.querySelectorAll('details[name="ag-price-accordion"]')];
    disclosures.forEach(d => d.addEventListener('toggle', () => {
        if (d.open)
            for (const other of disclosures) {
                if (other !== d && other.open)
                    other.open = false;
            }
        schedule();
    }));
    // Åbn den valgte service via et direkte link
    function openDeepLink() {
        const target = document.getElementById(location.hash.slice(1));
        if (target?.matches('.ag-service')) {
            target.open = true;
            target.scrollIntoView({ block: 'start' });
        }
    }
    window.addEventListener('hashchange', openDeepLink);
    openDeepLink();
    updateActive();
})();
