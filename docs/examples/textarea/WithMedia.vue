<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { Field } from '@/components/form';
  import { useFormMedia } from '@/composables';
  import { success } from '@/utils/toast';

  // A comment box: text plus attachments in one control. The files upload on submit.
  const { handleSubmit, setFieldValue, resetForm, isSubmitting } = useForm({ initialValues: { body: '', files: [] } });
  const { uploadFormMedia, extractMediaPayload } = useFormMedia();
  const submit = handleSubmit(async (values) => {
    await uploadFormMedia(values, undefined, setFieldValue);
    const { mediaIdsToAdd } = extractMediaPayload(values);
    success(`Sent with ${mediaIdsToAdd.length} attachment(s)`);
    resetForm();
  });
</script>

<template>
  <form class="w-full max-w-lg" @submit="submit">
    <Field.TextareaWithMedia text-area-name="body" media-name="files" placeholder="Write a comment…" submit-label="Send" :loading="isSubmitting" test-id="comment" />
  </form>
</template>
