// Styles are linked from index.html (not imported here) so the page keeps
// its design even when served without Vite.
import { initHeader } from "./scripts/header.js";
import { initMockup } from "./scripts/mockup.js";
import { initFaq } from "./scripts/faq.js";
import { initContactForm } from "./scripts/contact-form.js";

const root = document.documentElement;

// Stagger index for the hero's page-load sequence.
document.querySelectorAll("[data-enter]").forEach((el, i) => {
  el.style.setProperty("--enter-i", String(i));
});

initHeader();
initMockup();
initFaq();
initContactForm();

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

// Start the entrance on the next frame so the initial state is painted first.
requestAnimationFrame(() => {
  requestAnimationFrame(() => root.classList.add("is-ready"));
});
