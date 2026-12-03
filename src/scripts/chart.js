/**
 * Example dashboard chart: bars grow the first time it scrolls into view, and
 * each column shows a tooltip on hover or keyboard focus.
 */
export function initChart() {
  document.querySelectorAll("[data-chart]").forEach((chart) => {
    const plot = chart.querySelector("[data-chart-plot]");
    const bars = chart.querySelector("[data-chart-bars]");
    const tooltip = chart.querySelector("[data-chart-tooltip]");
    if (!plot || !bars || !tooltip) return;

    // Bars are visible by default; only arm the animation if we can reveal it.
    if ("IntersectionObserver" in window) {
      chart.classList.add("is-armed");
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          chart.classList.add("is-shown");
          observer.disconnect();
        },
        { threshold: 0.5 }
      );
      observer.observe(chart);
    }

    const show = (col) => {
      tooltip.textContent = col.dataset.tip;
      tooltip.hidden = false;
      const box = plot.getBoundingClientRect();
      const bar = col.querySelector(".chart__bar").getBoundingClientRect();
      const half = tooltip.offsetWidth / 2;
      // Keep the tooltip inside the plot horizontally.
      const x = Math.min(Math.max(bar.left + bar.width / 2 - box.left, half), box.width - half);
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${Math.max(bar.top - box.top, 0)}px`;
    };
    const hide = () => {
      tooltip.hidden = true;
    };

    bars.addEventListener("pointerover", (e) => {
      const col = e.target.closest(".chart__col");
      if (col) show(col);
    });
    bars.addEventListener("pointerleave", hide);
    bars.addEventListener("focusin", (e) => {
      const col = e.target.closest(".chart__col");
      if (col) show(col);
    });
    bars.addEventListener("focusout", hide);
  });
}
