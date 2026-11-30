<script setup lang="ts">
  import { Image } from '@/components';
</script>

<template>
  <div class="grid w-full max-w-lg grid-cols-2 gap-4">
    <figure class="flex flex-col gap-2">
      <Image src="/kit/demo/avatar.svg" alt="A profile picture" class="aspect-square w-full rounded-lg object-cover" />
      <figcaption class="text-text-caption text-center text-sm">Loaded</figcaption>
    </figure>
    <figure class="flex flex-col gap-2">
      <Image src="/kit/demo/missing.png" alt="A product photo" class="aspect-square w-full rounded-lg object-cover" />
      <figcaption class="text-text-caption text-center text-sm">Broken URL: the placeholder</figcaption>
    </figure>
  </div>
</template>
