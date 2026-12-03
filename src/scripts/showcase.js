import { track } from "./analytics.js";

/**
 * Hero selector + moving gallery.
 *
 * Selector: choosing Web / App / Sistema highlights those pieces, renames the
 * main call to action and preselects the same option in the contact form.
 * Pressing the active option again returns to the neutral state.
 *
 * Gallery: each row is duplicated to loop seamlessly. It stops with the pause
 * button, under the pointer, while off screen, and never moves for visitors
 * who ask for reduced motion (rows then scroll by hand).
 */
const CTA_LABEL = {
  web: "Cotizar mi página web",
  app: "Cotizar mi app",
  medida: "Cotizar mi sistema",
};
const NEUTRAL_LABEL = "Cotizar mi proyecto";

export function initShowcase() {
  initGallery(document.querySelector("[data-gallery]"));
  initPicker(document.querySelector("[data-picker]"));
}

function initPicker(picker) {
  if (!picker) return;

  const options = [...picker.querySelectorAll("[data-pick]")];
  const cta = document.querySelector("[data-hero-cta]");
  const gallery = document.querySelector("[data-gallery]");
  let current = null;

  const formSelect = () => document.getElementById("f-servicio");

  function pick(kind) {
    const previous = current;
    current = kind;
    options.forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.pick === kind)));
    if (gallery) {
      if (kind) gallery.dataset.filter = kind;
      else delete gallery.dataset.filter;
    }
    if (cta) cta.textContent = kind ? CTA_LABEL[kind] : NEUTRAL_LABEL;
    if (kind) track("picker_select", { servicio: kind });

    const select = formSelect();
    if (!select) return;
    if (kind) select.value = kind;
    // Clearing the choice never overwrites what the visitor picked in the form.
    else if (select.value === previous) select.value = "";
  }

  // The form may have been reset or edited since: the CTA applies the choice again.
  cta?.addEventListener("click", () => {
    const select = formSelect();
    if (current && select) select.value = current;
  });

  options.forEach((option, i) => {
    option.addEventListener("click", () => {
      pick(option.dataset.pick === current ? null : option.dataset.pick);
    });
    option.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = options[(i + 1) % options.length];
      if (e.key === "ArrowLeft") next = options[(i - 1 + options.length) % options.length];
      if (e.key === "Home") next = options[0];
      if (e.key === "End") next = options[options.length - 1];
      if (next) {
        e.preventDefault();
        next.focus();
        pick(next.dataset.pick);
      }
    });
  });
}

function initGallery(gallery) {
  if (!gallery) return;

  const toggle = gallery.querySelector("[data-gallery-toggle]");
  const label = gallery.querySelector("[data-gallery-label]");
  const icon = gallery.querySelector("[data-gallery-icon]");
  const rows = [...gallery.querySelectorAll(".gallery__row")];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setRunning(run) {
    gallery.classList.toggle("is-running", run);
    if (toggle) toggle.hidden = !run;

    rows.forEach((row) => {
      const track = row.querySelector(".gallery__track");
      const clone = track.querySelector("[data-clone]");
      // While moving, the row is not a scroller, so it leaves the tab order.
      row.tabIndex = run ? -1 : 0;
      if (run && !clone) {
        const copy = track.firstElementChild.cloneNode(true);
        copy.dataset.clone = "";
        copy.setAttribute("aria-hidden", "true");
        copy.querySelectorAll("img").forEach((img) => (img.alt = ""));
        track.appendChild(copy);
        row.scrollLeft = 0;
      } else if (!run && clone) {
        clone.remove();
      }
    });
  }

  toggle?.addEventListener("click", () => {
    const paused = gallery.classList.toggle("is-paused");
    label.textContent = paused ? "Reanudar galería" : "Pausar galería";
    icon.setAttribute("href", paused ? "#i-play" : "#i-pause");
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      gallery.classList.toggle("is-offscreen", !entry.isIntersecting);
    }).observe(gallery);
  }

  reduce.addEventListener("change", () => setRunning(!reduce.matches));
  setRunning(!reduce.matches);
}
