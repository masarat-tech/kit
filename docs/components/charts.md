---
title: Charts
---

# Charts

Area, bar, line and donut charts built on [Unovis](https://unovis.dev), with a legend, a tooltip and the kit's colours.

<Example name="charts/Area" />

## Installation

Each chart is its own item; each brings the shared `ui/chart` parts (container, legend, tooltip) and installs `[[vue:@unovis/vue|react:@unovis/react]]` and `@unovis/ts`.

<Install item="ui/chart-area" />

`ui/chart-bar`, `ui/chart-line` and `ui/chart-donut` install the same way:

<Install item="ui/chart-area ui/chart-bar ui/chart-line ui/chart-donut" />

## Usage

<!--vue-->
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
<!--/vue-->
<!--react-->
```tsx
import { AreaChart } from '@/components/ui/chart-area';

const data = [
  { month: 'Jan', desktop: 1860, mobile: 800 },
  { month: 'Feb', desktop: 3050, mobile: 2000 },
];

export function Visits() {
  return <AreaChart data={data} index="month" categories={['desktop', 'mobile']} className="h-72" />;
}
```
<!--/react-->

`data` is an array of rows. `index` names the key for the x axis; `categories` the keys drawn as series. Give the chart a height with a [[vue:class|react:`className`]]. `colors` takes one CSS colour per category (palette variables such as `var(--color-primary-500)` follow the theme); without it, a default palette is used.

`[[vue:x-formatter|react:xFormatter]]` and `[[vue:y-formatter|react:yFormatter]]` format the axis ticks; use the [formatters](/utils/format) so numbers and money read the same as in the rest of the app. `[[vue:show-legend|react:showLegend]]`, `[[vue:show-tooltip|react:showTooltip]]`, `[[vue:show-grid-line|react:showGridLine]]`, `[[vue:show-x-axis|react:showXAxis]]` and `[[vue:show-y-axis|react:showYAxis]]` turn parts off.

## Examples

### Bar

`type` is `grouped` (side by side) or `stacked`; `[[vue:rounded-corners|react:roundedCorners]]` rounds the bar tops.

<Example name="charts/Bar" />

### Line

<Example name="charts/Line" />

### Donut

The donut takes one `category` (the value) and `index` (the slice name). [[vue:The `#center` slot|react:The `center` prop]] fills the hole; `type="pie"` removes it.

<Example name="charts/Donut" />

### Your own tooltip

The area and bar charts take [[vue:a `#custom-tooltip` slot|react:a `renderTooltip` function]] with `{ title, data }` for the hovered point:

<!--vue-->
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
<!--/vue-->
<!--react-->
```tsx
<AreaChart
  data={data}
  index="month"
  categories={['revenue']}
  renderTooltip={({ title, data }) => (
    <div className="bg-bg-surface border-border-default rounded-lg border p-3 shadow">
      <p className="text-text-caption text-xs">{title}</p>
      {data.map((item) => (
        <p key={item.name} className="font-semibold">
          {formatCurrency(item.value)}
        </p>
      ))}
    </div>
  )}
/>
```
<!--/react-->

## API

### AreaChart

<!--vue-->
<Props file="ui/chart-area/AreaChart.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/chart-area" type="AreaChartProps" />
<!--/react-->

### BarChart

<!--vue-->
<Props file="ui/chart-bar/BarChart.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/chart-bar" type="BarChartProps" />
<!--/react-->

### LineChart

<!--vue-->
<Props file="ui/chart-line/LineChart.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/chart-line" type="LineChartProps" />
<!--/react-->

### DonutChart

<!--vue-->
<Props file="ui/chart-donut/DonutChart.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/chart" type="DonutChartProps" />
<!--/react-->
