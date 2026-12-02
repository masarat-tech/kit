<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="w-full max-w-md">
    <Field.Textarea label="Bio" placeholder="A few words about you" description="Shown on your public profile." rows="4" test-id="bio" />
  </div>
</template>
