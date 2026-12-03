/**
 * Sticky header state + accessible mobile menu.
 */
export function initHeader() {
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-mobile-menu]");
  if (!header || !toggle || !menu) return;

  // Background appears once the page has scrolled.
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const label = toggle.querySelector(".visually-hidden");

  const setOpen = (open, { returnFocus = false } = {}) => {
    toggle.setAttribute("aria-expanded", String(open));
    if (label) label.textContent = open ? "Cerrar menú" : "Abrir menú";
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("is-menu-open", open);
    header.classList.toggle("is-scrolled", open || window.scrollY > 8);
    if (open) {
      menu.querySelector("a")?.focus({ preventScroll: true });
    } else if (returnFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      setOpen(false, { returnFocus: true });
    }
  });

  // Close the panel if the viewport grows into the desktop layout.
  window.matchMedia("(min-width: 960px)").addEventListener("change", (mq) => {
    if (mq.matches) setOpen(false);
  });

  initScrollSpy();
}

// The menu link for the section in view gets aria-current (and an underline).
function initScrollSpy() {
  if (!("IntersectionObserver" in window)) return;
  const links = [...document.querySelectorAll(".nav__link, .mobile-menu__link")];
  const ids = [...new Set(links.map((l) => l.getAttribute("href")).filter((h) => h?.startsWith("#")))];
  const sections = ids.map((h) => document.querySelector(h)).filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      const active = entries.find((e) => e.isIntersecting)?.target;
      if (!active) return;
      links.forEach((link) => {
        if (link.getAttribute("href") === `#${active.id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    },
    // A section counts as current while it crosses the middle band of the screen.
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => observer.observe(s));
}
