<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Button, FormDialog } from '@/components';
  import { Field } from '@/components/form';
  import { useDialog } from '@/composables';
  import { rules } from '@masarat-tech/kit-core/lib/yup';
  import { success } from '@/utils/toast';

  const roles = [
    { label: 'Admin', value: 'admin' },
    { label: 'Editor', value: 'editor' },
    { label: 'Viewer', value: 'viewer' },
  ];
  const schema = yup.object({ name: rules.text({ label: 'Name' }), role: rules.oneOf(['admin', 'editor', 'viewer'], { label: 'Role' }) });
  const { handleSubmit, meta, isSubmitting, resetForm } = useForm({
    validationSchema: toTypedSchema(schema),
    initialValues: { name: 'Omar Khalil', role: 'editor' },
  });
  const { isOpen, openDialog, closeDialog } = useDialog();
  const save = handleSubmit(async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    success(`${values.name} is now ${values.role}`);
    resetForm({ values });
    closeDialog();
  });
</script>

<template>
  <Button kind="outline" icon="hugeicons--edit-02" test-id="edit-user" @click="openDialog">Edit user</Button>
  <FormDialog
    v-model:open="isOpen"
    title="Edit user"
    description="Changes apply the next time they sign in."
    submit-label="Save"
    :is-dirty="meta.dirty"
    :loading="isSubmitting"
    test-id="edit-user-dialog"
    @submit="save"
    @cancel="resetForm()"
  >
    <div class="flex flex-col gap-4">
      <Field.Text name="name" label="Name" required test-id="name" />
      <Field.Select name="role" label="Role" :options="roles" option-label="label" option-value="value" required test-id="role" />
    </div>
  </FormDialog>
</template>
