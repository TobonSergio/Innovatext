# Design system: Innovatex

Current look (approved 2026-11-25): **gallery style**. A monochrome page with large light lettering, where the color comes from images of the work. Inspired by the structure of modern site-builder landings; no third-party assets, copy or brand.

Earlier explorations are not to be reapplied unless the owner asks: "rotulación popular" lives in git history (b5e6607..e048bb9); the blue "studio" design with light/dark is backed up in `../respaldo-modo-oscuro-2026-11-25`.

Source of truth for values: `src/styles/tokens.css`.

## Foundations
- **Themes:** light and dark (black). Every themed value is a token; dark overrides live in `:root[data-theme="dark"]`. Never hardcode a color in a component. The theme follows the system until the visitor uses the header switch (localStorage `innovatex-theme`). The only fixed colors are the gallery captions (white on black, over images) and the mark's blue stroke.
- **Color:** black, white and grays. Blue only for focus, states, links in focus and the chart (`--c-accent-text`, `--c-chart`). Status colors always come with an icon and a label.
- **Type:** Inter Tight (display, mostly weight 300) and Inter (body), from Google Fonts.
- **Shape:** buttons 4px, inputs 6px, images 10px, cards 14px. No shadows on the page.
- **Primary button:** solid ink (`.btn--primary`). One per view region.

## Page
Header, hero with selector, two-row gallery, facts, services (software card carries a live example panel), examples carousel, process, FAQ, closing form, footer.

## Motion
| Moment | Behavior |
|---|---|
| Hero entrance | once, 520ms, small stagger |
| Gallery | 70s linear loop, rows in opposite directions; pauses on button, hover, off screen; static and hand-scrollable under reduced motion or without JS |
| Selector | other kinds dim to 22% |
| Press | `scale(0.95–0.97)`, 120ms |
| Carousel | native scroll-snap; smooth scroll only if motion is allowed |
| Chart | bars grow once when visible |
| Mobile menu | 300ms in, 160ms out |

## Images
All in `src/assets/img/galeria/` (WebP 1200x750), rendered from `scripts/assets/*.html` with `npm run assets` (needs Google Chrome installed). `public/og.jpg` is the social image. Brands, people and figures in them are fictional: keep them labeled as examples and never present them as clients. Replace with real project captures when the owner allows it.

## Content rules
See PRODUCT.md: no invented clients, testimonials, metrics or prices about Innovatex. Barbershops and hotels are two examples among many.
