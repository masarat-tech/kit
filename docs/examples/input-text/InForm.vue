<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const schema = yup.object({
    name: rules.text({ label: 'Name' }),
    email: rules.email({ label: 'Email' }),
  });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`Saved ${values.email}`));
</script>

<template>
  <form class="flex w-full max-w-sm flex-col gap-4" @submit="submit">
    <Field.Text name="name" label="Name" required test-id="name" />
    <Field.Text name="email" label="Email" required test-id="email" />
    <Button type="submit" test-id="save">Save</Button>
  </form>
</template>
