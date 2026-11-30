<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-4">
    <Field.Text label="Email" icon="hugeicons--mail-01" test-id="email" />
    <Field.Text label="Username" icon="hugeicons--user" icon-position="right" test-id="username" />
    <Field.Text label="Checking…" loading test-id="checking" />
  </div>
</template>
