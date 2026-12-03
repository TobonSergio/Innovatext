/**
 * Proceso: una barra de progreso se llena mientras el visitante baja por los
 * pasos, y cada paso se marca al alcanzarlo. Con reducción de movimiento,
 * todo queda marcado desde el inicio.
 */
export function initProcess() {
  const section = document.querySelector("[data-process]");
  if (!section) return;

  const list = section.querySelector(".steps");
  const steps = [...section.querySelectorAll(".step")];
  const fill = section.querySelector("[data-progress-fill]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!list || !steps.length) return;

  const update = () => {
    // 0 cuando la lista llega al 80 % de la pantalla, 1 cuando su base sube al 40 %.
    const box = list.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.8;
    const end = vh * 0.4 - box.height;
    const p = Math.min(Math.max((start - box.top) / (start - end), 0), 1);
    fill?.style.setProperty("--p", p.toFixed(3));
    steps.forEach((step, i) => step.classList.toggle("is-active", p >= i / steps.length));
  };

  if (reduce.matches) {
    fill?.style.setProperty("--p", "1");
    steps.forEach((step) => step.classList.add("is-active"));
    return;
  }

  let frame = 0;
  const onScroll = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}
