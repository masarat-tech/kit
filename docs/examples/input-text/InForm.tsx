import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const schema = yup.object({
  name: rules.text({ label: 'Name' }),
  email: rules.email({ label: 'Email' }),
});

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`Saved ${values.email}`)} className="flex w-full max-w-sm flex-col gap-4">
      <Field.Text name="name" label="Name" required testId="name" />
      <Field.Text name="email" label="Email" required testId="email" />
      <Button type="submit" testId="save">Save</Button>
    </Form>
  );
}
