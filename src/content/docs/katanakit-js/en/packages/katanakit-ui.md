---
title: '@katanakit/ui'
description: 'Framework-agnostic components: pure class builders and DOM factories.'
group: 'Packages'
order: 8000
---

# @katanakit/ui

Katana UI foundations — framework-agnostic components styled with
the KatanaKit SCSS framework vendored in `katanakit-js` (`scss/`).

> **Status:** experimental workspace package (`private`). Not published yet.

## Components

| Factory                  | Class helper  | What it renders                                                                                                                                                                |
| ------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `onButton`               | `buttonClass` | Button with variants (`primary`/`secondary`/`ghost`/`danger`), sizes, loading/disabled state. Pass `ariaLabel` for icon-only buttons, where no visible text names the control. |
| `onInput`                | `inputClass`  | Accessible text field (label + input + help/error, `aria-invalid`/`aria-describedby`). Also forwards `autocomplete`, `inputmode` and `spellCheck`.                             |
| `onCard`                 | `cardClass`   | Card with optional header, body and footer.                                                                                                                                    |
| `onBadge`                | `badgeClass`  | Status pill with five semantic variants.                                                                                                                                       |
| `onAlert`                | `alertClass`  | Alert with variants, optional title/message and accessible dismissal.                                                                                                          |
| `onBanner`               | `bannerClass` | Promo banner (hero/card/bar) with price, countdown and CTA. Set `priority` on the image when the banner is above the fold.                                                     |
| `onModalStore` / `modal` | `modalClass`  | Native `<dialog>` in the top layer, with a focus trap and focus restoration.                                                                                                   |
| `onSelect`               | `selectClass` | Select-only combobox built on the WAI-ARIA pattern (`aria-activedescendant`, typeahead).                                                                                       |
| `onTabs`                 | `tabsClass`   | Tablist with roving `tabindex`, automatic or manual activation.                                                                                                                |
| `onToast` / `toast`      | `toastClass`  | Polite live-region stack, one toast per notification, exit animation.                                                                                                          |

The `*Class` helpers are pure strings for SSR or framework templates; the
factories create DOM elements and throw outside a DOM environment.

## Styles

`@katanakit/ui/styles.css` is self-contained: it emits the full vendored
framework (reset, tokens, utilities), the dark theme tokens
(`:root[data-theme="dark"]`) and the `.*` component classes.

```ts
import '@katanakit/ui/styles.css';
import { onButton, onInput, onCard, onBadge, onAlert } from '@katanakit/ui';

document.body.append(
  onButton({ label: 'Save', onClick: () => save() }),
  onInput({ label: 'Email', type: 'email' }).root,
  onCard({ title: 'Revenue', children: ['$12,400'] }),
  onBadge({ label: 'Paid', variant: 'success' }),
  onAlert({ variant: 'warning', message: 'Quota at 90%.', dismissible: true }),
);
```

Dark mode follows the KatanaKit contract: set `data-theme="dark"` on the
root element (the theme helpers in `katanakit-js` own that attribute).

## Build

```bash
bun run build:ui   # from the repo root: tsc + sass -> packages/ui/dist
```
