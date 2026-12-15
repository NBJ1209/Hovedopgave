/* Kontaktformular: åbning, lukning og tastaturfokus */
(() => {
    const button = document.getElementById('show-popup'), popup = document.getElementById('contactPopup'), wrapper = button?.closest('.contact-popup');
    if (!button || !popup || !wrapper)
        return;
    let open = false;
    function setOpen(next, restore = true) {
        open = next;
        popup.style.display = open ? 'block' : 'none';
        wrapper.classList.toggle('form-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Luk kontaktformular' : 'Åbn kontaktformular');
        if (open)
            popup.querySelector('[name=subject]').focus({ preventScroll: true });
        else if (restore)
            button.focus({ preventScroll: true });
    }
    button.addEventListener('click', () => setOpen(!open));
    popup.querySelector('.cancel').addEventListener('click', () => setOpen(false));
    document.addEventListener('click', event => {
        if (open && !wrapper.contains(event.target))
            setOpen(false, popup.contains(document.activeElement));
    });
    document.addEventListener('keydown', event => {
        if (open && event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
        }
    });
})();
