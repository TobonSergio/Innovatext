/**
 * Hero selector: "¿Qué necesitas construir?"
 * Three painted plaques (Web / App / Sistema) act as a tab list. Choosing one
 * shows its example inside the sign and repaints the main call to action,
 * which then preselects the same option in the contact form.
 * Panels live in the HTML (the first one is visible without JS). All figures
 * are illustrative and every panel is labeled "Ejemplo".
 */
const CTA_LABEL = {
  web: "Cotizar mi página web",
  app: "Cotizar mi app",
  medida: "Cotizar mi sistema",
};

export function initMockup() {
  const tablist = document.querySelector("[data-mockup-tabs]");
  const frame = document.querySelector("[data-mockup]");
  if (!tablist || !frame) return;

  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const cta = document.querySelector("[data-hero-cta]");
  const panelOf = (tab) => document.getElementById(tab.getAttribute("aria-controls"));

  function select(tab, { focus = false } = {}) {
    if (focus) tab.focus();
    if (tab.getAttribute("aria-selected") === "true") return;

    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = panelOf(t);
      panel.classList.toggle("is-active", on);
      // Inactive panels keep their place (the frame never changes height)
      // but leave the tab order and the accessibility tree.
      panel.inert = !on;
    });

    // The choice is real state: the CTA is repainted and the contact form's
    // "¿Qué necesitas?" follows it, whether chosen by pointer or keyboard.
    const service = tab.dataset.pick;
    if (cta && CTA_LABEL[service]) {
      cta.dataset.service = service;
      cta.textContent = CTA_LABEL[service];
    }
    const formSelect = document.getElementById("f-servicio");
    if (formSelect && service) formSelect.value = service;

    // Replay the bar growth each time the dashboard comes into view.
    frame.querySelectorAll("[data-chart]").forEach((c) => c.classList.remove("is-shown"));
    const chart = panelOf(tab).querySelector("[data-chart]");
    if (chart) requestAnimationFrame(() => requestAnimationFrame(() => chart.classList.add("is-shown")));
  }

  tabs.forEach((tab, i) => {
    panelOf(tab).inert = tab.getAttribute("aria-selected") !== "true";
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        select(next, { focus: true });
      }
    });
  });

  /* ---- Chart tooltip (hover + keyboard focus on each column) ---- */

  frame.querySelectorAll("[data-chart-plot]").forEach((plot) => {
    const bars = plot.querySelector("[data-chart-bars]");
    const tooltip = plot.querySelector("[data-chart-tooltip]");
    if (!bars || !tooltip) return;

    const show = (col) => {
      tooltip.textContent = col.dataset.tip;
      tooltip.hidden = false;
      const box = plot.getBoundingClientRect();
      const bar = col.querySelector(".chart__bar").getBoundingClientRect();
      const half = tooltip.offsetWidth / 2;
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
