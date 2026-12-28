import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const roles = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer', disabled: true },
];
const teams = ['Sales', 'Support', 'Product', 'Finance'].map((name) => ({ name }));
const schema = yup.object({
  role: rules.oneOf(['admin', 'editor', 'viewer'], { label: 'Role' }),
  teams: rules.list({ label: 'Teams', max: 2 }),
});

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`${values.role} in ${(values.teams ?? []).join(', ')}`)} className="flex w-full max-w-sm flex-col gap-4">
      <Field.Select name="role" label="Role" options={roles} optionLabel="label" optionValue="value" required testId="role" />
      <Field.Select name="teams" label="Teams (2 at most)" multiple options={teams} optionLabel="name" optionValue="name" required testId="teams" />
      <Button type="submit" testId="save">Save</Button>
    </Form>
  );
}
