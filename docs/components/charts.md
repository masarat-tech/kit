---
title: Charts
---

# Charts

Area, bar, line and donut charts built on [Unovis](https://unovis.dev), with a legend, a tooltip and the kit's colours.

<Example name="charts/Area" />

## Installation

Each chart is its own item; each brings the shared `ui/chart` parts (container, legend, tooltip) and installs `@unovis/vue` and `@unovis/ts`.

<Install item="ui/chart-area" />

`ui/chart-bar`, `ui/chart-line` and `ui/chart-donut` install the same way:

<Install item="ui/chart-area ui/chart-bar ui/chart-line ui/chart-donut" />

## Usage

```vue
<script setup lang="ts">
  import { AreaChart } from '@/components/ui/chart-area';

  const data = [
    { month: 'Jan', desktop: 1860, mobile: 800 },
    { month: 'Feb', desktop: 3050, mobile: 2000 },
  ];
</script>

<template>
  <AreaChart :data="data" index="month" :categories="['desktop', 'mobile']" class="h-72" />
</template>
```

`data` is an array of rows. `index` names the key for the x axis; `categories` the keys drawn as series. Give the chart a height with a class. `colors` takes one CSS colour per category (palette variables such as `var(--color-primary-500)` follow the theme); without it, a default palette is used.

`x-formatter` and `y-formatter` format the axis ticks; use the [formatters](/utils/format) so numbers and money read the same as in the rest of the app. `show-legend`, `show-tooltip`, `show-grid-line`, `show-x-axis` and `show-y-axis` turn parts off.

## Examples

### Bar

`type` is `grouped` (side by side) or `stacked`; `rounded-corners` rounds the bar tops.

<Example name="charts/Bar" />

### Line

<Example name="charts/Line" />

### Donut

The donut takes one `category` (the value) and `index` (the slice name). The `#center` slot fills the hole; `type="pie"` removes it.

<Example name="charts/Donut" />

### Your own tooltip

The area and bar charts take a `#custom-tooltip` slot with `{ title, data }` for the hovered point:

```vue
<AreaChart :data="data" index="month" :categories="['revenue']">
  <template #custom-tooltip="{ title, data }">
    <div class="bg-bg-surface border-border-default rounded-lg border p-3 shadow">
      <p class="text-text-caption text-xs">{{ title }}</p>
      <p v-for="item in data" :key="item.name" class="font-semibold">{{ formatCurrency(item.value) }}</p>
    </div>
  </template>
</AreaChart>
```

## API

### AreaChart

<Props file="ui/chart-area/AreaChart.vue" />

### BarChart

<Props file="ui/chart-bar/BarChart.vue" />

### LineChart

<Props file="ui/chart-line/LineChart.vue" />

### DonutChart

<Props file="ui/chart-donut/DonutChart.vue" />
