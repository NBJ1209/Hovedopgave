/* OM-SIDE - Billeder, video og scrollstyret tidslinje */
(() => {
    const body = document.body;

    if (body.dataset.page !== 'about') {
        return;
    }

    const header = body.querySelector('header');
    const mobile = matchMedia('(max-width:768px)');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');

    // Tilpasser afstanden mellem header og hero
    function updateHeight() {
        const height = Math.ceil(header.getBoundingClientRect().height);
        body.style.setProperty('--about-header-height', `${height}px`);
    }

    updateHeight();

    if ('ResizeObserver' in window) {
        new ResizeObserver(updateHeight).observe(header);
    }

    // BILLEDER - Prøver begge billedmapper, hvis et billede ikke indlæses
    document.querySelectorAll('.ag-about-photo img').forEach(img => {
        let triedFallback = false;

        function mark() {
            if (!triedFallback) {
                triedFallback = true;
                const filename = img.getAttribute('src').split('/').pop();
                img.src = 'images/om/' + filename;
                return;
            }

            img.closest('figure').classList.add('ag-image-missing');
        }

        img.addEventListener('error', mark);
        img.addEventListener('load', () => {
            img.closest('figure').classList.remove('ag-image-missing');
        });

        if (img.complete && !img.naturalWidth) {
            mark();
        }
    });

    // VIDEO - Den ekstra play-knap skjules, når videoen afspilles
    const reportage = document.querySelector('.ag-reportage-player');

    if (reportage) {
        const video = reportage.querySelector('video');
        const play = reportage.querySelector('.ag-reportage-play');
        play.hidden = false;

        play.addEventListener('click', () => {
            video.play()
                .then(() => video.focus({ preventScroll: true }))
                .catch(() => {
                    play.hidden = true;
                });
        });

        video.addEventListener('play', () => {
            play.hidden = true;
        });

        video.addEventListener('ended', () => {
            play.hidden = false;
        });

        video.addEventListener('error', () => {
            play.hidden = true;
        });
    }

    // TIDSLINJE - SVG-linjen tilpasses placeringen af de fire afsnit
    const timeline = document.querySelector('.ag-timeline');
    const chapters = [...timeline.querySelectorAll('.ag-story-chapter')];
    const svg = timeline.querySelector('svg');
    const track = svg.querySelector('.ag-timeline-track');
    const progress = svg.querySelector('.ag-timeline-progress');
    const dots = svg.querySelector('.ag-timeline-dots');

    let length = 0;
    let pending = false;
    let points = [];

    function redraw() {
        const bounds = timeline.getBoundingClientRect();
        const w = bounds.width;
        const h = bounds.height;

        if (w <= 0 || h <= 0) {
            return;
        }

        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

        // På mobil ligger linjen i venstre side, på desktop i midten
        const isMobile = mobile.matches;
        const mid = isMobile ? 10 : w / 2;
        const swing = isMobile ? 0 : Math.min(36, w * .035);
        let x = mid;
        let y = 0;
        let d = `M ${x} ${y}`;
        points = [];

        // Beregner linjens næste punkt og kurve for hvert afsnit
        chapters.forEach((chapter, i) => {
            const rect = chapter.getBoundingClientRect();
            const ny = rect.top - bounds.top + (isMobile ? 10 : rect.height / 2);
            const nx = mid + (i % 2 ? -swing : swing);
            const cy = (y + ny) / 2;

            if (isMobile) {
                d += ` C ${mid + (i % 2 ? -6 : 6)} ${cy} ${mid + (i % 2 ? 6 : -6)} ${cy} ${nx} ${ny}`;
            } else {
                d += ` C ${x} ${cy} ${nx} ${cy} ${nx} ${ny}`;
            }

            points.push({ x: nx, y: ny });
            x = nx;
            y = ny;
        });

        // Afslutter linjen og opdaterer begge SVG-stier
        d += ` C ${x} ${y + (h - y) * .5} ${mid} ${y + (h - y) * .75} ${mid} ${h}`;
        track.setAttribute('d', d);
        progress.setAttribute('d', d);
        length = progress.getTotalLength();

        // Opretter en cirkel ud for hvert afsnit
        dots.replaceChildren(...points.map(point => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', point.x);
            circle.setAttribute('cy', point.y);
            circle.setAttribute('r', isMobile ? 4 : 7);
            return circle;
        }));

        progress.style.strokeDasharray = `${length} ${length}`;
        update();
    }

    // Viser en større del af den blå linje, jo længere brugeren scroller
    function update() {
        const rect = timeline.getBoundingClientRect();
        const reveal = innerHeight * .72 - rect.top;
        const fraction = reduced.matches ? 1 : Math.max(0, Math.min(1, reveal / Math.max(1, rect.height)));

        progress.style.strokeDashoffset = String(length * (1 - fraction));

        [...dots.children].forEach((circle, i) => {
            circle.style.opacity = reduced.matches || points[i].y <= reveal ? '1' : '.22';
        });

        pending = false;
    }

    // Begrænser scroll-opdateringer til én pr. skærmbillede
    function schedule() {
        if (!pending) {
            pending = true;
            requestAnimationFrame(update);
        }
    }

    // Genberegner linjen ved ændringer i skærmstørrelse eller indhold
    if ('ResizeObserver' in window) {
        new ResizeObserver(redraw).observe(timeline);
    }

    window.addEventListener('resize', redraw, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', redraw);
    document.fonts?.ready.then(redraw);
    redraw();
})();
