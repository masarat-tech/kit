---
title: Card
---

# Card

A container with a header, content and footer, for dashboard tiles, settings sections and summaries.

<Example name="card/Demo" />

## Installation

<Install item="ui/card" />

## Usage

```vue
<script setup lang="ts">
  import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Monthly revenue</CardTitle>
      <CardDescription>March 2026</CardDescription>
    </CardHeader>
    <CardContent>…</CardContent>
    <CardFooter>…</CardFooter>
  </Card>
</template>
```

Every part is optional. `CardAction` sits at the end of the header, for a menu or a button. Each part takes a `class` to change spacing or colours.
