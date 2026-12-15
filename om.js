/* Om: responsive historielinje og den fælles mobilnavigation. */
(() => {
    const body = document.body;
    if (body.dataset.page !== 'about')
        return;
    const header = body.querySelector('header');
    const mobile = matchMedia('(max-width:768px)');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const updateHeight = () => body.style.setProperty('--about-header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    updateHeight();
    if ('ResizeObserver' in window)
        new ResizeObserver(updateHeight).observe(header);
    // Bevar layoutet, hvis et historisk billede mangler
    document.querySelectorAll('.ag-about-photo img').forEach(img => {
        // Prøv billedets alternative placering
        let triedFallback = false;
        const mark = () => {
            if (!triedFallback) {
                triedFallback = true;
                const filename = img.getAttribute('src').split('/').pop();
                img.src = 'images/om/' + filename;
                return;
            }
            img.closest('figure').classList.add('ag-image-missing');
        };
        img.addEventListener('error', mark);
        img.addEventListener('load', () => img.closest('figure').classList.remove('ag-image-missing'));
        if (img.complete && !img.naturalWidth)
            mark();
    });
    // Videoafspilning med almindelige videokontroller
    const reportage = document.querySelector('.ag-reportage-player');
    if (reportage) {
        const video = reportage.querySelector('video');
        const play = reportage.querySelector('.ag-reportage-play');
        play.hidden = false;
        play.addEventListener('click', () => {
            video.play().then(() => video.focus({ preventScroll: true })).catch(() => { play.hidden = true; });
        });
        video.addEventListener('play', () => { play.hidden = true; });
        video.addEventListener('ended', () => { play.hidden = false; });
        video.addEventListener('error', () => { play.hidden = true; });
    }
    // Beregn tidslinjens kurve ud fra afsnittenes placering
    const timeline = document.querySelector('.ag-timeline');
    const chapters = [...timeline.querySelectorAll('.ag-story-chapter')];
    const svg = timeline.querySelector('svg'), track = svg.querySelector('.ag-timeline-track'), progress = svg.querySelector('.ag-timeline-progress'), dots = svg.querySelector('.ag-timeline-dots');
    let length = 0, pending = false, points = [];
    function redraw() {
        const bounds = timeline.getBoundingClientRect(), w = bounds.width, h = bounds.height;
        if (w <= 0 || h <= 0)
            return;
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        const isMobile = mobile.matches, mid = isMobile ? 10 : w / 2, swing = isMobile ? 0 : Math.min(36, w * .035);
        let x = mid, y = 0, d = `M ${x} ${y}`;
        points = [];
        chapters.forEach((chapter, i) => {
            const rect = chapter.getBoundingClientRect(), ny = rect.top - bounds.top + (isMobile ? 10 : rect.height / 2), nx = mid + (i % 2 ? -swing : swing), cy = (y + ny) / 2;
            if (isMobile) {
                d += ` C ${mid + (i % 2 ? -6 : 6)} ${cy} ${mid + (i % 2 ? 6 : -6)} ${cy} ${nx} ${ny}`;
            }
            else
                d += ` C ${x} ${cy} ${nx} ${cy} ${nx} ${ny}`;
            points.push({ x: nx, y: ny });
            x = nx;
            y = ny;
        });
        d += ` C ${x} ${y + (h - y) * .5} ${mid} ${y + (h - y) * .75} ${mid} ${h}`;
        track.setAttribute('d', d);
        progress.setAttribute('d', d);
        length = progress.getTotalLength();
        dots.replaceChildren(...points.map(p => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', isMobile ? 4 : 7); return c; }));
        progress.style.strokeDasharray = `${length} ${length}`;
        update();
    }
    function update() {
        const rect = timeline.getBoundingClientRect();
        const reveal = innerHeight * .72 - rect.top;
        const fraction = reduced.matches ? 1 : Math.max(0, Math.min(1, reveal / Math.max(1, rect.height)));
        progress.style.strokeDashoffset = String(length * (1 - fraction));
        [...dots.children].forEach((c, i) => c.style.opacity = reduced.matches || points[i].y <= reveal ? '1' : '.22');
        pending = false;
    }
    function schedule() {
        if (!pending) {
            pending = true;
            requestAnimationFrame(update);
        }
    }
    if ('ResizeObserver' in window)
        new ResizeObserver(redraw).observe(timeline);
    window.addEventListener('resize', redraw, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', redraw);
    document.fonts?.ready.then(redraw);
    redraw();
})();
