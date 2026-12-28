import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button, FormDialog } from '@/components';
import { Field } from '@/components/form';
import { useDialog } from '@/hooks';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const roles = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
];
const schema = yup.object({ name: rules.text({ label: 'Name' }), role: rules.oneOf(['admin', 'editor', 'viewer'], { label: 'Role' }) });

export default function Demo() {
  const form = useForm({ resolver: yupResolver(schema), defaultValues: { name: 'Omar Khalil', role: 'editor' } });
  const { isOpen, setIsOpen, openDialog, closeDialog } = useDialog();

  return (
    <>
      <Button kind="outline" icon="hugeicons--edit-02" testId="edit-user" onClick={openDialog}>Edit user</Button>
      <FormDialog
        form={form}
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Edit user"
        description="Changes apply the next time they sign in."
        submitLabel="Save"
        loading={form.formState.isSubmitting}
        testId="edit-user-dialog"
        onCancel={() => form.reset()}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          success(`${values.name} is now ${values.role}`);
          form.reset(values);
          closeDialog();
        }}
      >
        <div className="flex flex-col gap-4">
          <Field.Text name="name" label="Name" required testId="name" />
          <Field.Select name="role" label="Role" options={roles} optionLabel="label" optionValue="value" required testId="role" />
        </div>
      </FormDialog>
    </>
  );
}
