<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const schema = yup.object({ feedback: rules.text({ label: 'Feedback', min: 20, max: 500 }) });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit(() => success('Thanks for the feedback'));
</script>

<template>
  <form class="flex w-full max-w-md flex-col gap-4" @submit="submit">
    <Field.Textarea name="feedback" label="Feedback" description="20 to 500 characters." required test-id="feedback" />
    <Button type="submit" test-id="send">Send</Button>
  </form>
</template>
