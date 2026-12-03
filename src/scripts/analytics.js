/**
 * Eventos de analítica sin dependencias. Si la página no tiene dataLayer
 * (Google Tag Manager) ni gtag, los eventos simplemente no se envían.
 *
 * Cualquier elemento con data-track="nombre_evento" emite ese evento al hacer
 * clic. data-track-label agrega una etiqueta opcional para distinguir el lugar.
 */
export function track(event, params = {}) {
  try {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event, ...params });
    } else if (typeof window.gtag === "function") {
      window.gtag("event", event, params);
    }
  } catch {
    // La analítica nunca debe romper la página.
  }
}

export function initTracking() {
  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-track]");
    if (!el) return;
    track(el.dataset.track, { label: el.dataset.trackLabel || "" });
  });
}
