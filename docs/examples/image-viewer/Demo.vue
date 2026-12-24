<script setup lang="ts">
  import { ref } from 'vue';
  import { Button, ImageViewer } from '@/components';

  const open = ref(false);
  const index = ref(0);
  const images = [
    { src: 'https://picsum.photos/id/1015/1600/1000', thumbnail: 'https://picsum.photos/id/1015/160/100', alt: 'River valley', name: 'river.jpg' },
    { src: 'https://picsum.photos/id/1018/1600/1000', thumbnail: 'https://picsum.photos/id/1018/160/100', alt: 'Mountains', name: 'mountains.jpg' },
    { src: 'https://picsum.photos/id/1043/1600/1000', thumbnail: 'https://picsum.photos/id/1043/160/100', alt: 'Lake', name: 'lake.jpg' },
  ];
</script>

<template>
  <Button test-id="open-viewer" @click="open = true">Open gallery</Button>
  <ImageViewer v-model:open="open" v-model:index="index" :images="images" loop />
</template>
