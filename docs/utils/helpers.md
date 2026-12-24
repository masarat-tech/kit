---
title: Small helpers
---

# Small helpers

Small pieces the components use, that are handy in your code too.

## cn

<Install item="utils/index" />

Merges class names, and lets a later Tailwind class win over an earlier one:

```ts
import { cn } from '@/utils';

cn('px-4 py-2', isActive && 'bg-bg-primary-default', props.class); // 'px-2' in props.class replaces 'px-4'
```

## Clipboard

<Install item="utils/clipboard" />

```ts
import { copyToClipboard, readClipboardText } from '@masarat-tech/kit-core/utils/clipboard';

if (await copyToClipboard(invoice.number)) success('Copied');
await copyToClipboard({ text: 'Plain fallback', html: '<b>Rich</b> version' });
const pasted = await readClipboardText(); // null when the browser refuses
```

They answer `true`/`false` (or `null`) instead of throwing when the browser blocks the clipboard.

## Countries

<Install item="utils/countries" />

```ts
import { allCountries, countryCodeToFlag } from '@masarat-tech/kit-core/utils/countries';

allCountries; // [{ code: 'EG', name: 'Egypt', dialCode: '+20', flag: '🇪🇬' }, …] sorted by name
countryCodeToFlag('SA'); // '🇸🇦'
```

## Labels

<Install item="utils/labels" />

How components take their text: English defaults, any of which you replace.

```ts
import { fillLabel, mergeLabels } from '@masarat-tech/kit-core/utils/labels';

const text = mergeLabels({ remove: 'Remove', maxFiles: 'Up to {max} files' }, props.labels);
fillLabel(text.maxFiles, { max: 3 }); // 'Up to 3 files'
```

Use the same pattern in your own components that take user-facing text.

## Safe external links

<Install item="utils/openExternalLink" />

```ts
import { isSafeUrl, openExternalLink } from '@masarat-tech/kit-core/utils/openExternalLink';

openExternalLink('example.com/docs'); // opens https://example.com/docs in a new tab, with noopener
isSafeUrl('javascript:alert(1)');     // false: only http(s) is allowed
```

## Device id

<Install item="utils/device" />

`getDeviceId()` returns a random id for this browser, saved in local storage: send it to the API to tell a user's devices apart.

## Test ids

<Install item="constants/testIds" />

`TEST_IDS` holds the `data-test-id` values the components use (`TEST_IDS.table.pagination.next`…). Add your own keys there, and find elements in tests by them instead of by text.
