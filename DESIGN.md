# Design system: Innovatex

World: **rotulación popular**, the hand-painted signage of Colombian shopfronts. Innovatex is presented as the rotulista of software: the tradesperson a business deals with directly to be seen and to work.

Source of truth for values: `src/styles/tokens.css`. This file explains how to use them.

## Principles

1. **Flat paint, hard edges.** No gradients, no blur, no glass, no soft drop shadows. Depth comes from black keylines and, on lettering only, a solid block shadow.
2. **Walls carry the page.** Each section is a full-bleed painted wall; white sign panels sit on it. Color works at page scale, not as scattered accents.
3. **Color follows the entity.** Web is red, App is green, Sistema is cobalt, everywhere: hero plaques, service bands, example tags, chart bars.
4. **One authored entrance.** The hero name is painted in once on load. Everything else moves only in answer to the visitor.

## Color

| Token | Value | Use |
|---|---|---|
| `--paint-cobalt` | #1d3fbf | Hero wall, mobile menu, Sistema |
| `--paint-red` | #c8321c | Contact wall, wordmark, Web |
| `--paint-green` | #0b6b4d | Process wall, App |
| `--paint-yellow` | #ffd23f | Primary buttons, examples wall, focus on dark walls |
| `--paint-white` | #ffffff | Sign panels, services and FAQ walls |
| `--paint-wall` | #f4f4f0 | Plain wall, example frame ground |
| `--ink` | #000000 | Keylines, block shadows, primary text |

Measured contrast: white on cobalt 8.35:1, on red 5.35:1, on green 6.51:1; ink on yellow 14.5:1. Secondary text on a colored wall uses a tint of that wall (`--text-on-*-2`), never gray. Status colors (`--ok`, `--wait`, `--error`) always come with an icon and a label.

## Typography

- **Bungee** (self-hosted, `src/assets/fonts`): painted lettering. Hero name, section titles (`.sign-title`), service bands, mobile menu, success stamp. Caps by design; on colored walls it takes `--sign-shadow`.
- **Archivo** (variable, self-hosted): everything else. Headings 800, body 400 at 17px, line-height 1.6, measure about 66ch.
- The hero name is sized to its column with container query units (`12.5cqi`), because Bungee is wide.

## Components

| Component | Class | Notes |
|---|---|---|
| Sign panel | `.sign` | White board, 3px keyline, inner filete; set `--filete-color` per instance |
| Button (plaque) | `.btn`, `--primary`, `--secondary`, `--on-wall`, `--lg`, `--block` | 2px keyline; press `scale(0.97)` 120ms; hover only on fine pointers; disabled, loading |
| Selector plaque | `.plaque--web/app/sistema` | Tab semantics; selected = solid service paint + white inner ring |
| Chips | `.chip--ok/wait/neutral`, `.chip--web/app/sistema` | Status chips carry an icon; service chips are solid paint |
| Field | `.field`, `.field__control` | 2px ink border; invalid = red border + tint + message with icon |
| Service sign | `.service--web/app/sistema` | Colored band with Bungee title over a white body |
| FAQ item | `.faq-item` | Ink rules; +/× plaque turns yellow when open |
| Checklist | `.checklist` | Yellow painted check plaque per item |

Focus: a 3px outline offset 3px, ink on light surfaces and yellow on colored walls (`--focus`).

## Motion

Curves from Emil Kowalski: `--ease-out` cubic-bezier(0.23, 1, 0.32, 1) for responses and enters, `--ease-drawer` for the mobile menu.

| Moment | Duration | Technique |
|---|---|---|
| Hero name paint-in (once) | 620ms | `clip-path: inset()` reveal |
| Button / plaque press | 120ms | `transform: scale(0.97)` |
| Selector example swap | 220ms in / 160ms out | opacity + 6px translate, panels stacked in one grid cell |
| Dashboard bars | 520ms, 35ms stagger | `scaleY` from the baseline, replayed on each view |
| FAQ open / close | 260ms / 200ms | WAAPI height + opacity, interruptible |
| Mobile menu | 320ms in / 180ms out | opacity + translate |
| Success stamp | 360ms | scale from 1.25, never from 0 |

`prefers-reduced-motion: reduce` keeps only opacity and color transitions; the hero name renders unclipped.

## Don't

- Gradients, glass, blurred shadows, glow.
- Block shadows on boxes (they belong to lettering only).
- Eyebrow labels above headings.
- Identical card grids: vary sign widths and hierarchy instead.
- Entrance animations on every section.
- Invented clients, testimonials, metrics or prices (see PRODUCT.md).
