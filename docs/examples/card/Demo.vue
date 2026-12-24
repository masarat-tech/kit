<script setup lang="ts">
  import { Button } from '@/components';
  import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
  import { formatCurrency } from '@masarat-tech/kit-core/utils/format';
</script>

<template>
  <Card class="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Monthly revenue</CardTitle>
      <CardDescription>March 2026, all stores</CardDescription>
      <CardAction>
        <Button size="icon-sm" kind="ghost" icon="hugeicons--more-horizontal" aria-label="More" test-id="more" />
      </CardAction>
    </CardHeader>
    <CardContent>
      <p class="text-3xl font-bold">{{ formatCurrency(48210.5, { currency: 'USD' }) }}</p>
      <p class="text-text-success text-sm">+12% from February</p>
    </CardContent>
    <CardFooter>
      <Button kind="outline" size="sm" class="w-full" test-id="report">View report</Button>
    </CardFooter>
  </Card>
</template>
