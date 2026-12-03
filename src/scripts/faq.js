/**
 * Animated <details> accordion. Native <details> stays the source of truth,
 * so it still works (without animation) if this script never runs.
 * Height and the answer's opacity move together (opening) and the answer
 * fades a little faster than the height closes, so text never gets clipped
 * mid-read. Uses WAAPI so a second click interrupts cleanly.
 */
const OPEN_MS = 260;
const CLOSE_MS = 200;
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

export function initFaq() {
  const items = document.querySelectorAll(".faq-item");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  items.forEach((item) => {
    const summary = item.querySelector("summary");
    const body = item.querySelector(".faq-item__body");
    let animations = [];

    summary.addEventListener("click", (event) => {
      if (reduce.matches || !item.animate) return; // native toggle
      event.preventDefault();

      const opening = !item.open;
      const startHeight = item.offsetHeight;

      if (opening) item.open = true;
      const border = item.offsetHeight - item.clientHeight;
      const endHeight = opening ? item.scrollHeight + border : summary.offsetHeight + border;
      const duration = opening ? OPEN_MS : CLOSE_MS;

      animations.forEach((a) => a.cancel());
      item.classList.add("is-animating");

      const height = item.animate(
        { height: [`${startHeight}px`, `${endHeight}px`] },
        { duration, easing: EASE_OUT }
      );
      const fade = body
        ? body.animate(
            { opacity: opening ? [0, 1] : [1, 0] },
            { duration: opening ? duration : duration * 0.7, easing: "ease", fill: "both" }
          )
        : null;
      animations = [height, fade].filter(Boolean);

      height.onfinish = () => {
        if (!opening) item.open = false;
        item.classList.remove("is-animating");
        fade?.cancel(); // drop the fill so the native state owns opacity again
        animations = [];
      };
      height.oncancel = () => item.classList.remove("is-animating");
    });
  });
}
