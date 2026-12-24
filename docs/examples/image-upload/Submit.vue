<script setup lang="ts">
  import { ref } from 'vue';
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { useFormMedia } from '@/composables';
  import { createMediaValue, serializeMediaValues } from '@masarat-tech/kit-core/utils/media';
  import { rules } from '@masarat-tech/kit-core/lib/yup';

  const schema = yup.object({ name: rules.text({ label: 'Name' }), photo: rules.media({ label: 'Photo' }) });
  const { handleSubmit, setFieldValue, isSubmitting } = useForm({
    validationSchema: toTypedSchema(schema),
    initialValues: { name: 'Lina Farouk', photo: createMediaValue('/kit/demo/avatar.svg') },
  });
  const { uploadFormMedia, isUploading } = useFormMedia();
  const body = ref<object>();
  const submit = handleSubmit(async (values) => {
    await uploadFormMedia(values, undefined, setFieldValue);
    // One id or url per media field, for an API that takes `photo: "<id>"`.
    body.value = serializeMediaValues(values);
  });
</script>

<template>
  <form class="flex w-full max-w-md flex-col gap-4" @submit="submit">
    <Field.ImageUpload name="photo" label="Photo" size-preset="avatar" crop :crop-aspect-ratio="1" required test-id="photo" />
    <Field.Text name="name" label="Name" test-id="name" />
    <Button type="submit" :loading="isSubmitting || isUploading" test-id="save">Save profile</Button>
    <pre v-if="body" class="bg-bg-default rounded-md p-3 text-xs">{{ body }}</pre>
  </form>
</template>
