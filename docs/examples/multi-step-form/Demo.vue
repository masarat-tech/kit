<script setup lang="ts">
  import * as yup from 'yup';
  import { Field, MultiStepForm, type StepDefinition } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const steps: StepDefinition[] = [
    {
      title: 'Account',
      description: 'How you sign in',
      fields: ['email', 'password'],
      schema: yup.object({ email: rules.email({ label: 'Email' }), password: rules.password({ label: 'Password' }) }),
    },
    {
      title: 'Profile',
      description: 'What others see',
      fields: ['name', 'role'],
      schema: yup.object({ name: rules.text({ label: 'Name' }), role: rules.oneOf(['dev', 'design', 'pm'], { label: 'Role' }) }),
    },
    {
      title: 'Confirm',
      fields: ['terms'],
      schema: yup.object({ terms: rules.accepted({ label: 'The terms' }) }),
    },
  ];
  const roles = [
    { label: 'Developer', value: 'dev' },
    { label: 'Designer', value: 'design' },
    { label: 'Product manager', value: 'pm' },
  ];
</script>

<template>
  <div class="w-full max-w-xl">
    <MultiStepForm :steps="steps" submit-label="Create account" test-id="sign-up" @submit="(values) => success(`Welcome, ${values.name}`)">
      <template #step-0>
        <div class="flex flex-col gap-4">
          <Field.Text name="email" label="Email" required test-id="email" />
          <Field.Password name="password" label="Password" required test-id="password" />
        </div>
      </template>
      <template #step-1>
        <div class="flex flex-col gap-4">
          <Field.Text name="name" label="Full name" required test-id="name" />
          <Field.RadioGroup name="role" label="Role" :options="roles" required test-id="role" />
        </div>
      </template>
      <template #step-2>
        <Field.Checkbox name="terms" label="I accept the terms" test-id="terms" />
      </template>
    </MultiStepForm>
  </div>
</template>
