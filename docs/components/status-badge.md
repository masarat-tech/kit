---
title: Status badge
---

# Status badge

A small coloured label for a status: paid, overdue, active.

<Example name="status-badge/Demo" />

## Installation

<Install item="StatusBadge" />

## Usage

<!--vue-->
```vue
<StatusBadge variant="success">Paid</StatusBadge>
```
<!--/vue-->
<!--react-->
```tsx
<StatusBadge variant="success">Paid</StatusBadge>
```
<!--/react-->

`variant` is `default`, `primary`, `success`, `warning` or `danger`. `color` takes classes that replace the variant's colours, for a status outside the five.

## Examples

### Statuses from the API

Map each status code to a variant once, and show the code with `formatStatus` (`REJECTED_BY_ADMIN` → "Rejected By Admin"), or with your translation of it. Colour should not be the only signal: the text says the status too.

<Example name="status-badge/FromApi" />

## API

<!--vue-->
<Props file="StatusBadge.vue" />
<!--/vue-->
<!--react-->
<Props item="StatusBadge" />
<!--/react-->
