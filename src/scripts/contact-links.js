/**
 * Enlaces de contacto directo: WhatsApp, agenda, botón flotante y barra fija
 * en móvil. Todo depende de src/config.js; sin datos, los elementos quedan
 * ocultos y el texto "pendiente" se mantiene.
 */
import { WHATSAPP_NUMBER, CALENDAR_URL, CONTACT_EMAIL } from "../config.js";

export function whatsappUrl(text = "") {
  if (!WHATSAPP_NUMBER) return null;
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function initContactLinks() {
  const wa = whatsappUrl();
  if (wa) {
    document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
      link.href = wa;
      link.target = "_blank";
      link.rel = "noopener";
      link.hidden = false;
    });
    document.querySelectorAll("[data-wa-placeholder]").forEach((el) => (el.hidden = true));
  }

  if (CONTACT_EMAIL) {
    document.querySelectorAll("[data-email-link]").forEach((link) => {
      link.href = `mailto:${CONTACT_EMAIL}`;
      link.hidden = false;
    });
    document.querySelectorAll("[data-email-placeholder]").forEach((el) => (el.hidden = true));
  }

  const calendar = document.querySelector("[data-calendar-link]");
  if (calendar && CALENDAR_URL) {
    calendar.href = CALENDAR_URL;
    calendar.target = "_blank";
    calendar.rel = "noopener";
    calendar.hidden = false;
  }

  initMobileBar();
}

// Barra fija en móvil: aparece al pasar el hero y se oculta al llegar al
// formulario, cuando ya no hace falta.
function initMobileBar() {
  const bar = document.querySelector("[data-mobile-cta]");
  const heroCta = document.querySelector("[data-hero-cta]");
  const contact = document.getElementById("contacto");
  if (!bar || !heroCta || !contact || !("IntersectionObserver" in window)) return;

  const seen = { hero: false, contact: false };
  const update = () => bar.classList.toggle("is-visible", !seen.hero && !seen.contact);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.target === heroCta) seen.hero = entry.isIntersecting;
      if (entry.target === contact) seen.contact = entry.isIntersecting;
    });
    update();
  });
  observer.observe(heroCta);
  observer.observe(contact);
}
