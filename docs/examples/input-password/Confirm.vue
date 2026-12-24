<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const schema = yup.object({
    password: rules.password({ label: 'Password', min: 10 }),
    confirm: rules.confirmPassword({ label: 'Confirmation' }),
  });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit(() => success('Password changed'));
</script>

<template>
  <form class="flex w-full max-w-sm flex-col gap-4" @submit="submit">
    <Field.Password name="password" label="New password" description="10 characters or more, with upper and lower case, a digit and a symbol." required autocomplete="new-password" test-id="password" />
    <Field.Password name="confirm" label="Repeat it" required autocomplete="new-password" test-id="confirm" />
    <Button type="submit" test-id="change-password">Change password</Button>
  </form>
</template>
