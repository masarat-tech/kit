---
title: Formatting
---

# Formatting

Locale-aware formatters for numbers, money, dates, durations, sizes, lists, phones and text. One import, the same output everywhere, and no crash on bad input.

<Example name="format/Demo" align="start" />

## Installation

<Install item="utils/format" />

It installs `dayjs` and `libphonenumber-js`.

## Usage

```ts
import { formatCurrency, formatDate, formatRelativeTime } from '@masarat-tech/kit-core/utils/format';

formatCurrency(order.total, { currency: 'EGP' }); // EGP 1,234.50
formatDate(order.createdAt);                     // 15 Mar, 2026
formatRelativeTime(comment.createdAt);           // 3 hours ago
```

Use them in templates and code instead of `toFixed`, `toLocaleString` or dayjs by hand. All of them:

- return a fallback (`—`) for `null`, `undefined`, empty or invalid input, instead of throwing or printing `NaN`;
- accept numbers sent as strings (`"12.50"`);
- take `{ locale }` per call, and `{ fallback }`.

## The formatters

| Group | Functions |
| --- | --- |
| Numbers | `formatNumber`, `formatCompactNumber` (1.2M), `formatPercentage` (`25.6` → 25.6%; `{ ratio: true }` for `0.256`), `formatUnit` (5 km), `formatOrdinal` (2nd) |
| Money | `formatCurrency` (`currency`, `compact`, `display`, fraction digits) |
| Tiny prices | `formatSubscriptZeros` (0.0₄12), `toPlainDecimalString` (1e-7 → 0.0000001) |
| Dates | `formatDate`, `formatTime`, `formatDateRange` (15–20 Jan), `formatRelativeTime` |
| Durations | `formatDuration` (1h 30m; `style: 'clock'` for 1:30:00) |
| Sizes | `formatFileSize` (1.5 MB) |
| Lists | `formatList` ("a, b and c") |
| Phones | `formatPhone` (+1 415 555 2671) |
| Text | `truncate` (0x12…abcd), `ellipsize`, `formatCase`, `formatStatus` (HELD_BY_ADMIN → Held By Admin), `formatPascalCase`, `formatInitials`, `formatMask` (••••1111) |

## Language and currency

Set the defaults once at startup:

```ts
import { setFormatDefaults } from '@masarat-tech/kit-core/utils/format';

setFormatDefaults({
  locale: () => [[vue:i18n.global.locale.value|react:i18n.language]], // a getter follows a language switch
  currency: 'EGP',
  fallback: '—',
});
```

Arabic locales get Arabic digits and names, as in the example above. The kit's own [core package](/docs/introduction#the-core-package) ships these too.
