<script setup lang="ts">
  import { ref } from 'vue';
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';

  const roles = [
    { label: 'Admin', value: 'admin' },
    { label: 'Editor', value: 'editor' },
    { label: 'Viewer', value: 'viewer' },
  ];
  const schema = yup.object({
    name: rules.text({ label: 'Name', max: 40 }),
    email: rules.email({ label: 'Email' }),
    password: rules.password({ label: 'Password' }),
    role: rules.oneOf(['admin', 'editor', 'viewer'], { label: 'Role' }),
    terms: rules.accepted({ label: 'The terms' }),
  });
  const { handleSubmit, isSubmitting } = useForm({ validationSchema: toTypedSchema(schema) });
  const sent = ref<object>();
  const submit = handleSubmit(async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    sent.value = values;
  });
</script>

<template>
  <form class="flex w-full max-w-sm flex-col gap-4" @submit="submit">
    <Field.Text name="name" label="Name" required test-id="name" />
    <Field.Text name="email" label="Email" type="email" required test-id="email" />
    <Field.Password name="password" label="Password" required test-id="password" />
    <Field.Select name="role" label="Role" :options="roles" option-label="label" option-value="value" test-id="role" />
    <Field.Checkbox name="terms" label="I accept the terms" test-id="terms" />
    <Button type="submit" :loading="isSubmitting" test-id="sign-up">Create account</Button>
    <pre v-if="sent" class="bg-bg-default rounded-md p-3 text-xs">{{ sent }}</pre>
  </form>
</template>
