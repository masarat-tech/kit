<script setup lang="ts">
  import { ref } from 'vue';
  import { Button, ConfirmDialog } from '@/components';
  import { useDialog } from '@/composables';
  import { success } from '@/utils/toast';

  // Opened from code, stays open while the request runs, closes when it is done.
  const { isOpen, openDialog, closeDialog } = useDialog();
  const deleting = ref(false);
  async function remove() {
    deleting.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    deleting.value = false;
    closeDialog();
    success('Lina Farouk was deleted');
  }
</script>

<template>
  <Button variant="danger" icon="hugeicons--delete-02" test-id="delete-user" @click="openDialog">Delete user</Button>
  <ConfirmDialog
    v-model:open="isOpen"
    title="Delete Lina Farouk?"
    description="Her account and her 12 orders are deleted for good."
    icon="hugeicons--delete-02"
    icon-class="text-text-danger"
    confirm-label="Delete"
    confirm-variant="danger"
    :loading="deleting"
    :auto-close="false"
    test-id="delete-user-dialog"
    @confirm="remove"
  />
</template>
