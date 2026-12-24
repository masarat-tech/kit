<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const schema = yup.object({
    seats: rules.number({ label: 'Seats', min: 1, max: 50, integer: true }),
    price: rules.price({ label: 'Price' }),
  });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`${values.seats} seats at ${values.price}`));
</script>

<template>
  <form class="flex w-full max-w-sm flex-col gap-4" @submit="submit">
    <Field.Number name="seats" label="Seats" required test-id="seats" />
    <Field.Number name="price" label="Price per seat" icon="hugeicons--dollar-02" hide-steppers :format-options="{ maximumFractionDigits: 4 }" required test-id="price" />
    <Button type="submit" test-id="save">Save</Button>
  </form>
</template>
