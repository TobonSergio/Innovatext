/**
 * Hero mockup: three example products (Web, App, Sistema) in one window.
 * Panels live in the HTML (the first one is visible without JS); this script
 * only switches tabs and adds the chart tooltip. All figures are illustrative
 * and every panel is labeled "Ejemplo".
 */
export function initMockup() {
  const root = document.querySelector("[data-mockup]");
  if (!root) return;

  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panelOf = (tab) => root.querySelector(`#${tab.getAttribute("aria-controls")}`);

  /* ---- Tabs (WAI-ARIA pattern with arrow keys) ---- */

  function select(tab, { focus = false } = {}) {
    if (tab.getAttribute("aria-selected") === "true") {
      if (focus) tab.focus();
      return;
    }

    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = panelOf(t);
      panel.classList.toggle("is-active", on);
      // Inactive panels stay in the layout (so the window keeps its height)
      // but must not be reachable by keyboard or screen readers.
      panel.inert = !on;
    });
    if (focus) tab.focus();

    // Replay the bar growth each time the dashboard comes into view.
    const chart = panelOf(tab).querySelector("[data-chart]");
    root.querySelectorAll("[data-chart]").forEach((c) => c.classList.remove("is-shown"));
    if (chart) requestAnimationFrame(() => requestAnimationFrame(() => chart.classList.add("is-shown")));
  }

  tabs.forEach((tab, i) => {
    panelOf(tab).inert = tab.getAttribute("aria-selected") !== "true";
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        select(next, { focus: true });
      }
    });
  });

  /* ---- Chart tooltip (hover + keyboard focus on each column) ---- */

  root.querySelectorAll("[data-chart-plot]").forEach((plot) => {
    const bars = plot.querySelector("[data-chart-bars]");
    const tooltip = plot.querySelector("[data-chart-tooltip]");
    if (!bars || !tooltip) return;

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
