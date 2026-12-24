<script setup lang="ts">
  import { ref } from 'vue';
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { useFormMedia } from '@/composables';
  import { createMediaValueList } from '@masarat-tech/kit-core/utils/media';
  import { rules } from '@masarat-tech/kit-core/lib/yup';

  const schema = yup.object({ attachments: rules.media({ label: 'Attachments' }) });
  // Editing a record that already has a file: it shows, and removing it is reported on submit.
  const { handleSubmit, setFieldValue, isSubmitting } = useForm({
    validationSchema: toTypedSchema(schema),
    initialValues: { attachments: createMediaValueList([{ url: 'https://example.com/files/brief.pdf', fileName: 'brief.pdf' }]) },
  });
  const { uploadFormMedia, extractMediaPayload, isUploading } = useFormMedia();
  const payload = ref<object>();
  const submit = handleSubmit(async (values) => {
    await uploadFormMedia(values, undefined, setFieldValue);
    payload.value = extractMediaPayload(values);
  });
</script>

<template>
  <form class="flex w-full max-w-md flex-col gap-4" @submit="submit">
    <Field.FileUpload name="attachments" label="Attachments" :max-files="4" required test-id="attachments" />
    <Button type="submit" :loading="isSubmitting || isUploading" test-id="save">Save</Button>
    <pre v-if="payload" class="bg-bg-default rounded-md p-3 text-xs">{{ payload }}</pre>
  </form>
</template>
