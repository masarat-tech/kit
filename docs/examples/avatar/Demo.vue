<script setup lang="ts">
  import { Avatar, AvatarFallback, AvatarImage, EntityAvatar } from '@/components';
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <div class="flex items-center gap-4">
      <Avatar class="size-12">
        <AvatarImage src="/kit/demo/avatar.svg" alt="Lina Farouk" />
        <AvatarFallback>LF</AvatarFallback>
      </Avatar>
      <Avatar class="size-12">
        <AvatarImage src="/kit/demo/missing.png" alt="Omar Khalil" />
        <AvatarFallback>OK</AvatarFallback>
      </Avatar>
    </div>
    <div class="flex items-center gap-6">
      <EntityAvatar name="Acme Logistics" size="sm" />
      <EntityAvatar name="Nile Trading" />
      <EntityAvatar name="Lina Farouk" logo="/kit/demo/avatar.svg" size="lg" />
    </div>
  </div>
</template>
