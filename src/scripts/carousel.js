/**
 * Examples carousel. The track is a native scroll-snap list (swipe and
 * trackpad work on their own); this adds arrows, dots and arrow keys.
 */
export function initCarousel() {
  const root = document.querySelector("[data-carousel]");
  if (!root) return;

  const track = root.querySelector("[data-carousel-track]");
  const controls = root.querySelector("[data-carousel-controls]");
  const dots = root.querySelector("[data-carousel-dots]");
  const prev = root.querySelector("[data-carousel-prev]");
  const next = root.querySelector("[data-carousel-next]");
  const cards = [...track.children];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  let positions = 1; // how many distinct places the track can stop at
  let active = 0;

  const step = () => (cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
  const maxScroll = () => track.scrollWidth - track.clientWidth;

  function goTo(index) {
    const target = Math.max(0, Math.min(index, positions - 1));
    const left = target === positions - 1 ? maxScroll() : target * step();
    track.scrollTo({ left, behavior: reduce.matches ? "auto" : "smooth" });
  }

  function sync() {
    const atEnd = track.scrollLeft >= maxScroll() - 2;
    active = atEnd ? positions - 1 : Math.round(track.scrollLeft / step());
    [...dots.children].forEach((dot, i) => dot.setAttribute("aria-current", String(i === active)));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = atEnd;
  }

  function build() {
    const overflow = maxScroll();
    controls.hidden = overflow <= 2;
    positions = overflow <= 2 ? 1 : Math.ceil((overflow - 2) / step()) + 1;
    dots.replaceChildren(
      ...Array.from({ length: positions }, (_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel__dot";
        dot.setAttribute("aria-label", `Ir a la posición ${i + 1} de ${positions}`);
        dot.addEventListener("click", () => goTo(i));
        return dot;
      })
    );
    sync();
  }

  prev.addEventListener("click", () => goTo(active - 1));
  next.addEventListener("click", () => goTo(active + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    goTo(active + (e.key === "ArrowRight" ? 1 : -1));
  });

  let frame = 0;
  track.addEventListener(
    "scroll",
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    },
    { passive: true }
  );

  if ("ResizeObserver" in window) new ResizeObserver(build).observe(track);
  else build();
}
