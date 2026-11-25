// Styles are linked from index.html (not imported here) so the page keeps
// its design even when served without Vite.
import { initHeader } from "./scripts/header.js";
import { initMockup } from "./scripts/mockup.js";
import { initFaq } from "./scripts/faq.js";
import { initContactForm } from "./scripts/contact-form.js";

initHeader();
initMockup();
initFaq();
initContactForm();

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

// The page's one authored entrance (the sign name being painted) starts on
// the next frame, so the initial state is painted first.
requestAnimationFrame(() => {
  requestAnimationFrame(() => document.documentElement.classList.add("is-ready"));
});
