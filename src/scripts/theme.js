/**
 * Light / dark switch.
 * index.html sets data-theme before first paint; this module handles the
 * button, remembers the choice, and follows the system setting until the
 * visitor picks a theme.
 */
const KEY = "innovatex-theme";
const BROWSER_BAR = { light: "#ffffff", dark: "#000000" };

// Storage can be unavailable (private mode, blocked data): never let it throw.
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const save = (theme) => {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // The choice then lasts only for this visit.
  }
};

export function initTheme() {
  const button = document.querySelector("[data-theme-toggle]");
  if (!button) return;

  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const current = () => (root.getAttribute("data-theme") === "dark" ? "dark" : "light");
  let chosen = false;

  function apply(theme) {
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", theme);
    if (meta) meta.content = BROWSER_BAR[theme];
    const label = theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    button.setAttribute("aria-label", label);
    button.title = label;
    // Re-enable transitions once the new colors have been painted.
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  }

  apply(current());
  button.hidden = false;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // The new theme expands as a circle from the button (View Transitions API).
  // Browsers without it, or visitors who ask for less motion, get the instant switch.
  function switchWithReveal(next) {
    if (!document.startViewTransition || reduce.matches) {
      apply(next);
      return;
    }
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => apply(next));
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 520,
            easing: "cubic-bezier(0.23, 1, 0.32, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
  }

  button.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    chosen = true;
    save(next);
    switchWithReveal(next);
  });

  system.addEventListener("change", (event) => {
    if (!chosen && !read()) apply(event.matches ? "dark" : "light");
  });

  // Keep other open tabs in step.
  window.addEventListener("storage", (event) => {
    if (event.key === KEY && (event.newValue === "light" || event.newValue === "dark")) {
      apply(event.newValue);
    }
  });
}
