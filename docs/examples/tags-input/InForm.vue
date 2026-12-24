<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const schema = yup.object({
    emails: rules.list({ label: 'Invitees', max: 5 }).of(yup.string().email('{value} is not an email')),
  });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`Invited ${values.emails?.length} people`));
</script>

<template>
  <form class="flex w-full max-w-md flex-col gap-4" @submit="submit">
    <Field.TagsInput name="emails" label="Invite by email (5 at most)" placeholder="name@example.com" required test-id="invitees" />
    <Button type="submit" test-id="invite">Invite</Button>
  </form>
</template>
