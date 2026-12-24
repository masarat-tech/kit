<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button } from '@/components';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const sizes = [
    { label: 'Small', value: 's' },
    { label: 'Medium', value: 'm' },
    { label: 'Large', value: 'l' },
  ];
  const schema = yup.object({ size: rules.oneOf(['s', 'm', 'l'], { label: 'Size' }) });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit((values) => success(`Size ${values.size}`));
</script>

<template>
  <form class="flex flex-col items-start gap-4" @submit="submit">
    <Field.RadioGroup name="size" label="Size" layout="horizontal" :options="sizes" required test-id="size" />
    <Button type="submit" test-id="add-to-cart">Add to cart</Button>
  </form>
</template>
