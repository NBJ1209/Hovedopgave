document.querySelectorAll(".slider-wrapper").forEach(wrapper => {

    const slider = wrapper.querySelector(".slider");
    const slides = slider.querySelectorAll(".slide");
    const prevBtn = wrapper.querySelector(".slider-arrow.left");
    const nextBtn = wrapper.querySelector(".slider-arrow.right");

    let currentIndex = 0;

    function getSlideWidth() {
        const slide = slides[0];
        const slideStyles = window.getComputedStyle(slide);
        const gap = parseFloat(window.getComputedStyle(slider).gap) || 0;
        return slide.offsetWidth + gap;
    }

    function goToSlide(index) {
        currentIndex = index;
        slider.scrollTo({
            left: currentIndex * getSlideWidth(),
            behavior: "smooth"
        });
    }

    nextBtn.addEventListener("click", () => {
        if (currentIndex >= slides.length - 1) {
            goToSlide(0); // loop til start
        } else {
            goToSlide(currentIndex + 1);
        }
    });

    prevBtn.addEventListener("click", () => {
        if (currentIndex <= 0) {
            goToSlide(slides.length - 1); // loop til slut
        } else {
            goToSlide(currentIndex - 1);
        }
    });

    // HOLD index korrekt ved swipe / scroll (mobil)
    slider.addEventListener("scroll", () => {
        const slideWidth = getSlideWidth();
        currentIndex = Math.round(slider.scrollLeft / slideWidth);
    });

});
document.addEventListener("DOMContentLoaded", function () {
    const projectCards = document.querySelectorAll("[data-project-modal]");
    const projectModals = document.querySelectorAll(".project-modal");
    const closeButtons = document.querySelectorAll(".project-modal-close");

    projectCards.forEach(function (card) {
        const openProject = function () {
            const modalId = card.getAttribute("data-project-modal");
            const modal = document.getElementById(modalId);

            if (modal) {
                modal.classList.add("open");
                window.SiteModalScroll?.lock();
                modal.querySelector(".project-modal-close")?.focus({ preventScroll: true });
            }
        };

        card.addEventListener("click", function (event) {
            if (event.target.closest(".slider-arrow")) return;
            openProject();
        });

        card.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openProject();
            }
        });
    });

    closeButtons.forEach(function (button) {
        button.addEventListener("click", function (event) {
            event.stopPropagation();

            const modal = button.closest(".project-modal");

            if (modal) {
                modal.classList.remove("open");
                window.SiteModalScroll?.unlock();
            }
        });
    });

    projectModals.forEach(function (modal) {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                modal.classList.remove("open");
                window.SiteModalScroll?.unlock();
            }
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            projectModals.forEach(function (modal) {
                modal.classList.remove("open");
            });

            window.SiteModalScroll?.unlock();
        }
    });
});