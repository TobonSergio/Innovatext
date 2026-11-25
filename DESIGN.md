# Design system: Innovatex

Current look: the clean, light studio design (the owner preferred it over the later "rotulación popular" exploration, which lives only in git history: commits b5e6607..e048bb9). Do not reapply that exploration unless the owner asks.

Source of truth for values: `src/styles/tokens.css`.

- **Color:** off-white background `#f7f7f5`, ink `#0f172a`, blue accent `#2563eb` (`#3b82f6` on dark), teal `#0d9488`; dark navy band for the featured service and the contact section.
- **Type:** Space Grotesk for headings, Inter for body (Google Fonts).
- **Shape:** radius by hierarchy (6 / 8 / 12 / 20px), two-layer soft shadows.
- **Motion:** one page-load sequence in the hero (stagger set in CSS), mockup panel cross-fade, chart bars, FAQ accordion, mobile menu. All respect `prefers-reduced-motion`.
- **Content rules:** see PRODUCT.md (no invented clients, testimonials, metrics or prices).
