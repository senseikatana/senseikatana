---
title: Format utilities
description: Pure, SSR-safe currency, date and number formatting helpers shipped with the UI package.
group: 'UI kit'
order: 10020
---

# Format utilities

`formatCurrency`, `dateLabel` and `amount` are pure helpers for formatting
currency, dates and plain numbers with `Intl`. They are SSR-safe (no DOM, no
side effects) and are re-exported from `@katanakit/ui` alongside the
components, so examples and demos stay self-contained.

## formatCurrency(options)

Formats an amount as currency, applying an optional tax or discount rate given
as a percentage (`21`) or a fraction (`0.21`).

| Option     | Type     | Default        | Notes                                    |
| ---------- | -------- | -------------- | ---------------------------------------- |
| `amount`   | `number` | —              | The amount to format.                    |
| `currency` | `string` | `"USD"`        | ISO 4217 code.                           |
| `locale`   | `string` | `"en"`         | BCP 47 tag.                              |
| `digits`   | `number` | currency's own | Exact fraction digits.                   |
| `rate`     | `number` | `0`            | Percentage (`> 1`) or fraction (`<= 1`). |

```ts
import { formatCurrency } from '@katanakit/ui';

formatCurrency({ amount: 100 }); // "$100.00"
formatCurrency({ amount: 100, currency: 'EUR', locale: 'es' }); // "100,00 €"
formatCurrency({ amount: 100, rate: 21 }); // "$121.00"
formatCurrency({ amount: 100, currency: 'JPY', digits: 2 }); // "¥100.00"
```

## dateLabel(options)

Formats a date (ISO string or `Date`) as a short human-readable label.

| Option          | Type                         | Default  | Notes                                           |
| --------------- | ---------------------------- | -------- | ----------------------------------------------- |
| `date`          | `string \| Date`             | —        | ISO date string or `Date` instance.             |
| `locale`        | `string`                     | `"en"`   | BCP 47 tag.                                     |
| `formatOptions` | `Intl.DateTimeFormatOptions` | See code | Spread over the default `{ month, day, year }`. |

```ts
import { dateLabel } from '@katanakit/ui';

dateLabel({ date: '2026-10-24' }); // "Oct 24, 2026"
dateLabel({ date: '2026-10-24', locale: 'es' }); // "24 oct 2026"
```

## amount(options)

Formats a plain number with locale-aware grouping and an exact number of
fraction digits — no currency symbol.

| Option   | Type     | Default | Notes                  |
| -------- | -------- | ------- | ---------------------- |
| `value`  | `number` | —       | The number to format.  |
| `locale` | `string` | `"en"`  | BCP 47 tag.            |
| `digits` | `number` | `2`     | Exact fraction digits. |

```ts
import { amount } from '@katanakit/ui';

amount({ value: 1234.5 }); // "1,234.50"
amount({ value: 1234.5, locale: 'de' }); // "1.234,50"
amount({ value: 100, digits: 0 }); // "100"
```

## Related

- [Banner](/works/katanakit-js/ui-kit/components/banner) — the promotional banner injects a custom
  formatter through `formatPrice`, so `formatCurrency` pairs naturally with it.
- [Formatter service](/works/katanakit-js/guides/services/formatter) — the equivalent core service
  in `katanakit-js`, with taxes built in.
