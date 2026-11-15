# Formatting

Every formatter lives in `utils/format` and follows the locale. No inline `toFixed`, `toLocaleString` or manual dayjs in components.

```ts
import { formatNumber, formatCurrency, formatDate, formatFileSize } from '@/utils/format';

formatNumber(1234.5);                  // '1,234.5'
formatCurrency(1234.5, { currency: 'EGP' });
formatDate('2026-03-04', { mode: 'date' });
formatFileSize(1536000);
```

## Defaults

```ts
import { setFormatDefaults } from '@/utils/format';
setFormatDefaults({ locale: 'ar-EG', currency: 'EGP', fallback: '-' });
```

| Default | Meaning |
| --- | --- |
| `locale` | BCP 47 tag used when a call passes none (starts as `en-US`) |
| `currency` | ISO 4217 code for `formatCurrency` (starts as `USD`) |
| `fallback` | Text for empty or invalid input (starts as an em dash) |

A bad locale tag never throws in the middle of a render: it falls back to the default.

## Per call

Every formatter accepts `{ locale, fallback }` plus its own named options. Anything `Intl` can do is reachable through the `intl` option, which goes straight to `Intl.NumberFormat` or `Intl.DateTimeFormat` and wins over named options.

## Reactivity

For templates to re-render when the default locale changes, make the defaults reactive once at startup:

```ts
import { shallowReactive } from 'vue';
import { configureFormatReactivity } from '@/utils/format';

configureFormatReactivity(shallowReactive);
```

The formatters are framework-free, so this one line is how Vue gets involved. Without it, defaults are plain values and a locale change is not tracked.

## The functions

`formatNumber`, `formatCompactNumber`, `formatPercentage`, `formatSubscriptZeros`, `formatCurrency`, `formatDate`, `formatTime`, `formatDateRange`, `formatRelativeTime`, `formatDuration`, `formatFileSize`, `formatList`, `formatPattern` (your own date pattern, localized), `formatPascalCase` and `formatStatus`. Dates sent to an API use `mode: 'apiDate'`, which is always ASCII digits.
