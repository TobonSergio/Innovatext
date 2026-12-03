/**
 * Revelado al hacer scroll. Los elementos con data-reveal entran con un
 * pequeño escalonado entre hermanos. Se oculta solo si JS y la animación
 * están activos: sin JS, o con reducción de movimiento, todo se ve de inmediato.
 */
const STAGGER_MS = 90;

export function initReveal() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches || !("IntersectionObserver" in window)) return;

  const items = [...document.querySelectorAll("[data-reveal]")];
  if (!items.length) return;

  // Escalonado: el índice se cuenta dentro de cada grupo de hermanos.
  const count = new Map();
  items.forEach((el) => {
    const parent = el.parentElement;
    const n = count.get(parent) ?? 0;
    el.style.setProperty("--d", `${n * STAGGER_MS}ms`);
    count.set(parent, n + 1);
  });

  // Solo ahora los elementos pueden ocultarse: ya hay quien los revele.
  document.documentElement.classList.add("reveal-ready");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  items.forEach((el) => observer.observe(el));
}
