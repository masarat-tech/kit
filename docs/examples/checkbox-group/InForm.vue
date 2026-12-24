<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => ({ label: day, value: day.toLowerCase() }));
  const schema = yup.object({ days: rules.list({ label: 'Days', min: 2 }) });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`Working on ${values.days.join(', ')}`));
</script>

<template>
  <form class="flex flex-col items-start gap-4" @submit="submit">
    <Field.CheckboxGroup name="days" label="Office days (2 or more)" layout="horizontal" :options="days" required test-id="days" />
    <Button type="submit" test-id="save">Save</Button>
  </form>
</template>
