<script setup lang="ts">
  import { ref } from 'vue';
  import { Button } from '@/components';

  const saving = ref(false);
  function save() {
    saving.value = true;
    setTimeout(() => (saving.value = false), 1500);
  }
</script>

<template>
  <Button test-id="save" :loading="saving" @click="save">{{ saving ? 'Saving…' : 'Save' }}</Button>
</template>
