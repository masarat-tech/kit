<script setup lang="ts">
  import { ref } from 'vue';
  import {
    Button,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from '@/components';
  import { info } from '@/utils/toast';

  const compact = ref(false);
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button kind="outline" icon="hugeicons--more-horizontal" icon-position="right" test-id="actions">Actions</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="w-56">
      <DropdownMenuLabel>Lina Farouk</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem icon="hugeicons--edit-02" test-id="edit" @select="info('Edit')">Edit</DropdownMenuItem>
      <DropdownMenuItem icon="hugeicons--copy-01" test-id="duplicate" @select="info('Duplicate')">Duplicate</DropdownMenuItem>
      <DropdownMenuCheckboxItem v-model="compact">Compact view</DropdownMenuCheckboxItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem icon="hugeicons--delete-02" class="text-text-danger" test-id="delete" @select="info('Delete')">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
