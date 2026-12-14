/* PRISSIDE - Kategorimenu og udfoldelige servicekort */
(() => {
    const body = document.body;

    if (body.dataset.page !== 'prices') {
        return;
    }

    const header = body.querySelector('header');
    const links = [...body.querySelectorAll('.prices-sidebar a')];
    const sections = links.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);

    // Tilpasser afstanden under headeren, hvis dens højde ændrer sig
    function updateHeight() {
        const height = Math.ceil(header.getBoundingClientRect().height);
        body.style.setProperty('--price-header-height', `${height}px`);
    }

    updateHeight();

    if ('ResizeObserver' in window) {
        new ResizeObserver(updateHeight).observe(header);
    }

    // Markerer den kategori, som brugeren er nået til
    let pending = false;

    function updateActive() {
        const y = header.getBoundingClientRect().bottom + 100;
        let current = sections[0]?.id;

        for (const section of sections) {
            if (section.getBoundingClientRect().top <= y) {
                current = section.id;
            }
        }

        for (const link of links) {
            const active = link.hash === '#' + current;
            link.classList.toggle('active', active);

            if (active) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        }

        pending = false;
    }

    // Opdaterer kun én gang pr. skærmbillede under scroll
    function schedule() {
        if (!pending) {
            pending = true;
            requestAnimationFrame(updateActive);
        }
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    // HTML grupperer kortene via name. JavaScript hjælper ældre browsere.
    const disclosures = [...body.querySelectorAll('details[name="ag-price-accordion"]')];

    disclosures.forEach(card => {
        card.addEventListener('toggle', () => {
            if (card.open) {
                for (const other of disclosures) {
                    if (other !== card && other.open) {
                        other.open = false;
                    }
                }
            }

            schedule();
        });
    });

    // Bevarer gamle links til de enkelte ydelser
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
