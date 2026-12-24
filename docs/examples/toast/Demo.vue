<script setup lang="ts">
  import { Button } from '@/components';
  import { error, info, notify, success, warn } from '@/utils/toast';
</script>

<template>
  <div class="flex flex-wrap justify-center gap-3">
    <Button variant="success" test-id="toast-success" @click="success('Your changes were saved.')">Success</Button>
    <Button variant="danger" test-id="toast-error" @click="error('The file is larger than 10 MB.')">Error</Button>
    <Button variant="warning" test-id="toast-warn" @click="warn('Your session ends in 5 minutes.')">Warning</Button>
    <Button kind="outline" test-id="toast-info" @click="info('New version', 'Reload to get the latest features.')">Info</Button>
    <Button kind="ghost" test-id="toast-custom" @click="notify('success', { title: 'Exported', body: 'users.csv is ready. Click to open.', duration: 10000, action: () => info('Opening users.csv') })">
      With an action
    </Button>
  </div>
</template>
