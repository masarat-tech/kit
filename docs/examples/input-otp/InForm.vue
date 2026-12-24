<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const schema = yup.object({ code: rules.otp({ label: 'Code', length: 4 }) });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`Code ${values.code} accepted`));
</script>

<template>
  <form class="flex flex-col items-center gap-4" @submit="submit">
    <Field.Otp name="code" label="Enter the 4-digit code we sent you" :length="4" integer-only test-id="code" />
    <Button type="submit" test-id="verify">Verify</Button>
  </form>
</template>
