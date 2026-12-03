/**
 * Efectos de puntero y de entrada. Todo se activa solo con puntero fino
 * (ratón) y sin reducción de movimiento; en táctil la página se ve igual, sin
 * estos detalles.
 *
 * - Titular: cada palabra entra en secuencia.
 * - Hero: un halo de luz sigue el cursor.
 * - Botones principales: se desplazan levemente hacia el cursor.
 * - Tarjetas (data-spotlight): un brillo sigue el cursor dentro de la tarjeta.
 * - Panel de operaciones: una tarea pendiente pasa a "Hecho" una vez visible.
 */
const reduceQuery = "(prefers-reduced-motion: reduce)";
const fineQuery = "(hover: hover) and (pointer: fine)";

export function initEffects() {
  const reduce = window.matchMedia(reduceQuery).matches;
  const fine = window.matchMedia(fineQuery).matches;

  if (!reduce) {
    splitWords(document.querySelector("[data-split]"));
    initLiveTask();
  }
  if (!reduce && fine) {
    initHeroGlow(document.querySelector("[data-glow]"));
    initMagnetic(document.querySelectorAll("[data-magnetic]"));
    initSpotlight(document.querySelectorAll("[data-spotlight]"));
  }
}

function splitWords(el) {
  if (!el) return;
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = "";
  el.classList.add("split");
  words.forEach((word, i) => {
    const span = document.createElement("span");
    span.className = "word";
    span.style.setProperty("--w", String(i));
    span.textContent = word;
    el.append(span, document.createTextNode(i < words.length - 1 ? " " : ""));
  });
}

function pointerPosition(el, event) {
  const rect = el.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top, rect };
}

function initHeroGlow(hero) {
  if (!hero) return;
  hero.addEventListener("pointermove", (event) => {
    const { x, y } = pointerPosition(hero, event);
    hero.style.setProperty("--gx", `${x}px`);
    hero.style.setProperty("--gy", `${y}px`);
  });
}

function initMagnetic(buttons) {
  buttons.forEach((btn) => {
    btn.addEventListener("pointermove", (event) => {
      const rect = btn.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.2;
      const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.25;
      const clamp = (v) => Math.max(-6, Math.min(6, v)).toFixed(1);
      btn.style.translate = `${clamp(dx)}px ${clamp(dy)}px`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.translate = "";
    });
  });
}

function initSpotlight(cards) {
  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const { x, y } = pointerPosition(card, event);
      card.style.setProperty("--sx", `${x}px`);
      card.style.setProperty("--sy", `${y}px`);
    });
  });
}

// Se completa una sola vez, cuando la tarea ya se ve en pantalla.
function initLiveTask() {
  const task = document.querySelector("[data-live-task]");
  const chip = task?.querySelector("[data-live-chip]");
  if (!task || !chip || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setTimeout(() => {
        chip.className = "chip chip--ok is-new";
        chip.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Hecho';
      }, 1800);
    },
    { threshold: 0.9 }
  );
  observer.observe(task);
}
