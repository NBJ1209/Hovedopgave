// =======================
// KONTAKT POPUP
// =======================

// Knap der åbner popup
const button = document.getElementById("show-popup");

// Selve popup-boksen
const popupForm = document.getElementById("contactPopup");

// Wrapper (kan bruges til styling)
const contactPopup = document.querySelector(".contact-popup");

// Åbn / luk popup
function toggleForm() {
  const isOpen = popupForm.style.display === "block";
  popupForm.style.display = isOpen ? "none" : "block";
  contactPopup.classList.toggle("form-open", !isOpen);
}

// Klik på kontakt-knap
button.addEventListener("click", toggleForm);

// Luk popup ved klik uden for kontaktformularen
document.addEventListener("click", (event) => {
  const isOpen = popupForm.style.display === "block";

  if (!isOpen) return;

  const clickedInsideForm = popupForm.contains(event.target);
  const clickedContactButton = button.contains(event.target);

  if (!clickedInsideForm && !clickedContactButton) {
    popupForm.style.display = "none";
    contactPopup.classList.remove("form-open");
  }
});
