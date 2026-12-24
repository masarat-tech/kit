<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';

  const schema = yup.object({
    phone: rules.phone({ label: 'Phone' }),
    code: rules.otp({ label: 'Code', length: 4 }),
    price: rules.price({ label: 'Price', max: 1000 }),
    website: rules.url({ label: 'Website', required: false }),
    password: rules.password({ label: 'Password' }),
    confirm: rules.confirmPassword({ label: 'Confirmation' }),
  });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit(() => {});
</script>

<template>
  <form class="grid w-full max-w-xl gap-4 sm:grid-cols-2" @submit="submit">
    <Field.Phone name="phone" label="Phone" default-country="EG" test-id="phone" />
    <Field.Otp name="code" label="Code" :length="4" test-id="code" />
    <Field.Number name="price" label="Price" :format-options="{ minimumFractionDigits: 0, maximumFractionDigits: 4 }" test-id="price" />
    <Field.Text name="website" label="Website (optional)" placeholder="https://" test-id="website" />
    <Field.Password name="password" label="Password" test-id="password" />
    <Field.Password name="confirm" label="Confirm password" test-id="confirm" />
    <Button type="submit" class="sm:col-span-2" test-id="check">Check</Button>
  </form>
</template>
