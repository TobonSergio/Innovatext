/**
 * Animated <details> accordion. Native <details> stays the source of truth,
 * so it still works (without animation) if this script never runs.
 */
const DURATION = 240;
const EASING = "cubic-bezier(0.2, 0, 0, 1)";

export function initFaq() {
  const items = document.querySelectorAll(".faq-item");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  items.forEach((item) => {
    const summary = item.querySelector("summary");
    let animation = null;

    summary.addEventListener("click", (event) => {
      if (reduce.matches || !item.animate) return; // native toggle
      event.preventDefault();

      const opening = !item.open;
      const startHeight = item.offsetHeight;

      if (opening) item.open = true;
      const border = item.offsetHeight - item.clientHeight;
      const endHeight = opening ? item.scrollHeight + border : summary.offsetHeight + border;

      animation?.cancel();
      item.classList.add("is-animating");
      animation = item.animate(
        { height: [`${startHeight}px`, `${endHeight}px`] },
        { duration: DURATION, easing: EASING }
      );

      animation.onfinish = () => {
        if (!opening) item.open = false;
        item.classList.remove("is-animating");
        animation = null;
      };
      animation.oncancel = () => item.classList.remove("is-animating");
    });
  });
}
