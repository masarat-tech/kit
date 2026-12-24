<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const roles = [
    { label: 'Admin', value: 'admin' },
    { label: 'Editor', value: 'editor' },
    { label: 'Viewer', value: 'viewer', disabled: true },
  ];
  const schema = yup.object({
    role: rules.oneOf(['admin', 'editor', 'viewer'], { label: 'Role' }),
    teams: rules.list({ label: 'Teams', max: 2 }),
  });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`${values.role} in ${values.teams.join(', ')}`));
  const teams = ['Sales', 'Support', 'Product', 'Finance'].map((name) => ({ name }));
</script>

<template>
  <form class="flex w-full max-w-sm flex-col gap-4" @submit="submit">
    <Field.Select name="role" label="Role" :options="roles" option-label="label" option-value="value" required test-id="role" />
    <Field.Select name="teams" label="Teams (2 at most)" multiple :options="teams" option-label="name" option-value="name" required test-id="teams" />
    <Button type="submit" test-id="save">Save</Button>
  </form>
</template>
