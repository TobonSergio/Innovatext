/**
 * Contact form: client-side validation and loading / error / success states.
 *
 * PENDIENTE: no backend is connected yet. Set CONTACT_ENDPOINT to a URL that
 * accepts a JSON POST (your own API, Formspree, a serverless function, etc.).
 * While it is null, submissions are simulated so the UI can be reviewed, and a
 * warning is logged to the console.
 */
const CONTACT_ENDPOINT = null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s()-]{6,}$/;

const RULES = {
  nombre: (v) => (v.trim().length >= 2 ? "" : "Escribe tu nombre para saber cómo llamarte."),
  email: (v) => {
    if (!v.trim()) return "Necesitamos tu correo para responderte.";
    return EMAIL_RE.test(v.trim()) ? "" : "Revisa el correo: debe tener el formato nombre@dominio.com.";
  },
  telefono: (v) => (!v.trim() || PHONE_RE.test(v.trim()) ? "" : "Revisa el número: usa solo dígitos, espacios o el signo +."),
  servicio: (v) => (v ? "" : "Elige una opción para preparar la respuesta adecuada."),
  mensaje: (v) => (v.trim().length >= 10 ? "" : "Cuéntanos un poco más (al menos 10 caracteres)."),
};

export function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const submit = form.querySelector("[data-submit]");
  const submitLabel = form.querySelector("[data-submit-label]");
  const alertBox = form.querySelector("[data-form-alert]");
  const success = document.querySelector("[data-form-success]");
  const successName = document.querySelector("[data-success-name]");
  const resetBtn = document.querySelector("[data-form-reset]");
  const touched = new Set();

  function validateField(name) {
    const rule = RULES[name];
    const field = form.querySelector(`[data-field="${name}"]`);
    if (!rule || !field) return true;

    const control = field.querySelector(".field__control");
    const message = rule(control.value);
    field.classList.toggle("is-invalid", Boolean(message));
    control.setAttribute("aria-invalid", message ? "true" : "false");
    const text = field.querySelector("[data-error-text]");
    if (text) text.textContent = message;
    return !message;
  }

  // Validate on blur first, then live once the person has interacted.
  form.addEventListener("focusout", (e) => {
    const name = e.target.name;
    if (!RULES[name]) return;
    if (e.target.value.trim() || touched.has(name)) {
      touched.add(name);
      validateField(name);
    }
  });

  form.addEventListener("input", (e) => {
    if (touched.has(e.target.name)) validateField(e.target.name);
  });

  // Service links elsewhere on the page preselect the matching option.
  document.querySelectorAll("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      const select = form.querySelector("#f-servicio");
      if (select) select.value = link.dataset.service;
    });
  });

  function setLoading(on) {
    submit.disabled = on;
    submit.classList.toggle("is-loading", on);
    submit.setAttribute("aria-busy", String(on));
    submitLabel.textContent = on ? "Enviando…" : "Enviar solicitud";
  }

  async function send(payload) {
    if (!CONTACT_ENDPOINT) {
      console.warn("[Innovatex] CONTACT_ENDPOINT no está configurado: el envío del formulario es simulado.");
      await new Promise((r) => setTimeout(r, 900));
      return;
    }
    const res = await fetch(CONTACT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    alertBox.hidden = true;

    const names = Object.keys(RULES);
    names.forEach((n) => touched.add(n));
    const results = names.map((n) => validateField(n));
    if (results.includes(false)) {
      const firstInvalid = form.querySelector(".field.is-invalid .field__control");
      firstInvalid?.focus();
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());
    setLoading(true);
    try {
      await send(payload);
      successName.textContent = payload.nombre.trim().split(/\s+/)[0];
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch (err) {
      console.error(err);
      alertBox.hidden = false;
    } finally {
      setLoading(false);
    }
  });

  resetBtn?.addEventListener("click", () => {
    form.reset();
    touched.clear();
    form.querySelectorAll(".field.is-invalid").forEach((f) => f.classList.remove("is-invalid"));
    form.querySelectorAll("[aria-invalid]").forEach((c) => c.removeAttribute("aria-invalid"));
    success.hidden = true;
    form.hidden = false;
    form.querySelector(".field__control")?.focus();
  });
}
