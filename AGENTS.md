## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Colors

Final OKLCH palette for image, graphic and visual work. Every CSS color definition uses
`oklch()`; hex values are reference only for SVG/raster assets. Primary is **petrol**
(verde petróleo), secondary is **blue** (azul), accent is **terracotta**; all other
non-pure-white/black tones derive from those three. Pure white and black stay pure.
Do not recolor outside this palette.

| Token             | OKLCH                   | Hex       | Role                                                   |
| ----------------- | ----------------------- | --------- | ------------------------------------------------------ |
| `black`           | `oklch(0 0 0)`          | `#000000` | Pure black. Negative background.                       |
| `white`           | `oklch(1 0 0)`          | `#FFFFFF` | Pure white. Positive background.                       |
| `ink`             | `oklch(0.16 0.014 225)` | `#070F12` | Derived blue-black. Text and dark background.          |
| `ash`             | `oklch(0.36 0.02 225)`  | `#324045` | Derived blue-charcoal. Secondary text.                 |
| `stone`           | `oklch(0.74 0.018 200)` | `#9EAEAF` | Derived petrol grey. Muted text on dark, inputs.       |
| `sand`            | `oklch(0.88 0.03 82)`   | `#E1D6C2` | Derived warm sand. Soft surfaces and borders.          |
| `paper`           | `oklch(0.965 0.012 88)` | `#F7F3EB` | Derived warm paper. Light background and text on dark. |
| `petrol`          | `oklch(0.43 0.078 195)` | `#005D5D` | Primary. Verde petróleo on light theme.                |
| `petrol-soft`     | `oklch(0.7 0.085 192)`  | `#57AFAC` | Primary on dark theme.                                 |
| `blue`            | `oklch(0.48 0.095 252)` | `#326091` | Secondary. Blue on light theme.                        |
| `blue-soft`       | `oklch(0.72 0.085 250)` | `#7BA9D8` | Secondary on dark theme.                               |
| `terracotta`      | `oklch(0.52 0.148 40)`  | `#AC4318` | Accent. Terracotta on light theme.                     |
| `terracotta-soft` | `oklch(0.68 0.135 45)`  | `#DB7B4D` | Accent on dark theme.                                  |

- **Light theme:** background `paper`, foreground `ink`, primary `petrol`, secondary `blue`, accent `terracotta`, muted text `ash`.
- **Dark theme:** background `ink`, foreground `paper`, primary `petrol-soft`, secondary `blue-soft`, accent `terracotta-soft`, muted text `stone`.
- **Source of truth:** tokens live in `src/styles/global.css` (fixed palette `--color-*` tokens plus semantic light/dark variables). Theme initialization colors live in `src/lib/theme.ts` and `src/layouts/BaseLayout.astro`; palette assets in `public/brand/palette.css` and `public/brand/palette.json`.
- **Test hooks to preserve:** `skip-to-content`, `nav-logo`, `nav-link-*`, `nav-menu-toggle`, `mobile-nav-link-*`, `hero-title`, `service-card-*`, `theme-toggle`, `*-download-cv`, `footer-back-to-top`.
