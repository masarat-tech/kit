<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { formatDate } from '@masarat-tech/kit-core/utils/format';
  import { success } from '@/utils/toast';

  const today = new Date();
  const inThreeMonths = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate());
  const schema = yup.object({
    birthday: rules.date({ label: 'Birthday', past: true }),
    meeting: rules.date({ label: 'Meeting', future: true, max: inThreeMonths }),
  });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`Meeting on ${formatDate(values.meeting)}`));
</script>

<template>
  <form class="flex w-full max-w-sm flex-col gap-4" @submit="submit">
    <Field.DatePicker name="birthday" label="Birthday" :max-date="today" date-format="D MMMM YYYY" required test-id="birthday" />
    <Field.DatePicker name="meeting" label="Meeting (next 3 months)" :min-date="today" :max-date="inThreeMonths" required test-id="meeting" />
    <Button type="submit" test-id="book">Book</Button>
  </form>
</template>
