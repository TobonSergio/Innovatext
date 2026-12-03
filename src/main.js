// Styles are linked from index.html (not imported here) so the page keeps
// its design even when served without Vite.
import { initTheme } from "./scripts/theme.js";
import { initHeader } from "./scripts/header.js";
import { initShowcase } from "./scripts/showcase.js";
import { initChart } from "./scripts/chart.js";
import { initCarousel } from "./scripts/carousel.js";
import { initFaq } from "./scripts/faq.js";
import { initContactForm } from "./scripts/contact-form.js";
import { initReveal } from "./scripts/reveal.js";
import { initProcess } from "./scripts/process.js";
import { initEffects } from "./scripts/effects.js";
import { initContactLinks } from "./scripts/contact-links.js";
import { initTracking } from "./scripts/analytics.js";

initTheme();
initHeader();
initShowcase();
initChart();
initCarousel();
initFaq();
initContactForm();
initContactLinks();
initReveal();
initProcess();
initEffects();
initTracking();

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

// Start the hero entrance on the next frame so the initial state is painted first.
requestAnimationFrame(() => {
  requestAnimationFrame(() => document.documentElement.classList.add("is-ready"));
});
