---
title: Banner
description: Promotional banners for offers, discounts and sale prices — hero, card and bar layouts with live countdowns.
group: 'UI kit · Components'
order: 11020
---

# Banner

`onBanner(options)` creates an `<article class="banner" role="region">` for
promotions, offers and sale prices. `bannerClass(options)` returns the class
list for SSR markup.

## Demo

<div ref="banners" class="demo-grid"></div>

```ts
import { onBanner } from '@katanakit/ui';

grid.append(
  onBanner({
    layout: 'hero',
    tone: 'danger',
    title: 'Black Friday',
    badge: '-40%',
    price: 17.99,
    wasPrice: 29.99,
    cta: { label: 'Shop now', href: '/sale' },
  }),
  onBanner({
    title: 'Flash sale',
    subtitle: 'Free shipping on orders over $50.',
    dismissible: true,
  }),
);
```

<ComponentContract
	name="Banner"
	root="banner"
	pure="bannerClass"
	factory="onBanner"
/>

## Options

| Option        | Type                                           | Default  | Notes                                                                 |
| ------------- | ---------------------------------------------- | -------- | --------------------------------------------------------------------- |
| `layout`      | `"hero" \| "card" \| "bar"`                    | `"card"` | `hero` earns an `h2` title, every other layout an `h3`.               |
| `tone`        | `"info" \| "success" \| "warning" \| "danger"` | `"info"` | Semantic modifier on the root class.                                  |
| `title`       | `string`                                       | —        | Becomes the region's accessible name.                                 |
| `subtitle`    | `string`                                       | —        | Supporting line under the title.                                      |
| `badge`       | `string`                                       | —        | Free text; derived as `-X%` from `price`/`wasPrice` when omitted.     |
| `price`       | `number`                                       | —        | Current price, formatted as currency.                                 |
| `wasPrice`    | `number`                                       | —        | Regular price, rendered struck through.                               |
| `currency`    | `string`                                       | `"USD"`  | Passed to the default `Intl.NumberFormat`.                            |
| `locale`      | `string`                                       | `"en"`   | BCP 47 tag for the default formatter.                                 |
| `formatPrice` | `(amount: number) => string`                   | —        | Injects your own formatter (for example `onFormatCurrency`).          |
| `image`       | `string`                                       | —        | Product or campaign image URL.                                        |
| `imageAlt`    | `string`                                       | `""`     | Alt text; empty means decorative.                                     |
| `priority`    | `boolean`                                      | `false`  | Marks the image critical: `loading="eager"` + `fetchpriority="high"`. |
| `cta`         | `{ label, href }`                              | —        | Anchored call to action using the kit's `.btn` classes.               |
| `endsAt`      | `Date \| number`                               | —        | Offer deadline; starts a live countdown.                              |
| `onExpire`    | `() => void`                                   | —        | Fires once when the countdown reaches zero.                           |
| `dismissible` | `boolean`                                      | `false`  | Adds an accessible close button.                                      |
| `onDismiss`   | `() => void`                                   | —        | Fires after the banner is dismissed.                                  |
| `ariaLabel`   | `string`                                       | `title`  | Overrides the region's accessible name.                               |

:::info[Price formatting]
Prices arrive as raw numbers; the kit formats them with `Intl.NumberFormat`.
Pass `formatPrice` to reuse `onFormatCurrency` from `katanakit-js` when you need
taxes or a shared formatting policy.
:::

## Countdown

Passing `endsAt` renders a `role="timer"` countdown with an `aria-live="off"`
clock (so the digits are not announced every second) and a CSS-driven progress
bar. The ticker self-disposes when the banner leaves the document, and
`onExpire` fires exactly once.

```ts
import { onBanner } from '@katanakit/ui';

document.body.append(
  onBanner({
    title: 'Offer ends soon',
    price: 17.99,
    wasPrice: 29.99,
    endsAt: Date.now() + 3_600_000,
    onExpire: () => console.log('Offer expired'),
    dismissible: true,
  }),
);
```

## Accessibility

- The root is `role="region"` with an accessible name derived from `title`
  (or `ariaLabel`, or `"Special offer"`).
- The countdown is `aria-live="off"` so it never interrupts the reader, and it
  degrades to a plain clock without JavaScript.
- The close button is a real `<button type="button">` labelled `"Dismiss"` —
  keyboard reachable and announced.
- A `priority` image flips to eager + high fetch priority; every other image
  stays lazy to keep the initial load lean.

<script setup lang="ts">
import { onMounted, ref } from "vue";

import { onBanner } from "@katanakit/ui";

const banners = ref<HTMLElement>();

onMounted(() => {
	banners.value?.append(
		onBanner({
			layout: "hero",
			tone: "danger",
			title: "Black Friday",
			badge: "-40%",
			price: 17.99,
			wasPrice: 29.99,
			currency: "EUR",
			locale: "es",
			cta: { label: "Shop now", href: "/sale" },
		}),
		onBanner({
			title: "Flash sale",
			subtitle: "Free shipping on orders over $50.",
			dismissible: true,
		}),
		onBanner({
			tone: "success",
			title: "Back in stock",
			badge: "New",
			cta: { label: "Browse", href: "/shop" },
		}),
	);
});
</script>
