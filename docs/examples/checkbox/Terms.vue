<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const schema = yup.object({ terms: rules.accepted({ label: 'The terms' }) });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit(() => success('Welcome aboard'));
</script>

<template>
  <form class="flex flex-col items-start gap-4" @submit="submit">
    <Field.Checkbox name="terms" label="I accept the terms and the privacy policy" test-id="terms" />
    <Button type="submit" test-id="continue">Continue</Button>
  </form>
</template>
