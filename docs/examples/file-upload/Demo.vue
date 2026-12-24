<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';
  import { DOCUMENT_TYPES } from '@/components/form/shared/fileTypes';
  import type { MediaValue } from '@masarat-tech/kit-core/utils/media';

  const files = ref<MediaValue[]>([]);
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-2">
    <Field.FileUpload
      v-model="files"
      label="Contracts"
      :allowed-types="[DOCUMENT_TYPES.PDF, DOCUMENT_TYPES.DOCX]"
      :max-files="3"
      :max-size-mb="5"
      test-id="contracts"
    />
    <p class="text-text-default text-sm">{{ files.length }} file(s) picked, none uploaded yet</p>
  </div>
</template>
