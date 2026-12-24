<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { formatPhone } from '@masarat-tech/kit-core/utils/format';
  import { success } from '@/utils/toast';

  const schema = yup.object({ phone: rules.phone({ label: 'Phone' }) });
  // Editing: an existing number in international form picks its country by itself.
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema), initialValues: { phone: '+966501234567' } });
  const submit = handleSubmit((values) => success(`Saved ${formatPhone(values.phone)}`));
</script>

<template>
  <form class="flex w-full max-w-sm flex-col gap-4" @submit="submit">
    <Field.Phone name="phone" label="Phone" required test-id="phone" />
    <Button type="submit" test-id="save">Save</Button>
  </form>
</template>
