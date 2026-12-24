<script setup lang="ts">
  import { ref } from 'vue';
  import { ConfirmSwitch } from '@/components';

  const active = ref(false);
  // Pretend to call the server; the switch changes only when this resolves.
  const save = (next: boolean) => new Promise<void>((resolve) => setTimeout(resolve, 800, next));
</script>

<template>
  <ConfirmSwitch
    v-model="active"
    label="Account active"
    test-id="active"
    :confirm-action="save"
    :confirm-on="{ title: 'Activate the account?', description: 'The user can sign in again.' }"
    :confirm-off="{ title: 'Deactivate the account?', description: 'The user is signed out.', confirmVariant: 'danger' }"
  />
</template>
