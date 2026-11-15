<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import { useMutation, useQueryClient } from '@tanstack/vue-query';
  import * as yup from 'yup';
  import { Button, Dialog, Field } from '@/components';
  import { createCustomer, type NewCustomer } from '@/api/http';
  import { applyApiErrorToForm } from '@/utils/apiError';
  import { success } from '@/utils/toast';

  const open = defineModel<boolean>('open', { default: false });
  const { t } = useI18n();
  const queryClient = useQueryClient();

  const schema = toTypedSchema(
    yup.object({
      name: yup.string().required().label(t('customer.name')),
      email: yup.string().email().required().label(t('customer.email')),
      plan: yup.string().required().label(t('customer.plan')),
    })
  );
  const { handleSubmit, setErrors, resetForm } = useForm<NewCustomer>({ validationSchema: schema });

  const mutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      success(t('customer.saved'));
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      resetForm();
      open.value = false;
    },
    // The backend's own error shape is read by the reader set in main.ts.
    onError: (error) => applyApiErrorToForm(error, setErrors),
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  const plans = [
    { value: 'free', label: 'Free' },
    { value: 'pro', label: 'Pro' },
  ];
</script>

<template>
  <Dialog v-model:open="open" :title="t('customer.title')">
    <form class="flex flex-col gap-4" data-test-id="customer-form" @submit.prevent="onSubmit">
      <Field.Text name="name" :label="t('customer.name')" test-id="customer-name" />
      <Field.Text name="email" :label="t('customer.email')" test-id="customer-email" />
      <Field.Select
        name="plan"
        :label="t('customer.plan')"
        :options="plans"
        option-label="label"
        option-value="value"
        test-id="customer-plan"
      />
      <Button type="submit" test-id="customer-save" :disabled="mutation.isPending.value">
        {{ t('customer.save') }}
      </Button>
    </form>
  </Dialog>
</template>
