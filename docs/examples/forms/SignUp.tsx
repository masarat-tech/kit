import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const roles = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
];
const schema = yup.object({
  name: rules.text({ label: 'Name', max: 40 }),
  email: rules.email({ label: 'Email' }),
  password: rules.password({ label: 'Password' }),
  role: rules.oneOf(['admin', 'editor', 'viewer'], { label: 'Role' }),
  terms: rules.accepted({ label: 'The terms' }),
});

export default function SignUp() {
  const form = useForm({ resolver: yupResolver(schema) });
  const [sent, setSent] = useState<object>();
  const submit = async (values: yup.InferType<typeof schema>) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSent(values);
  };

  return (
    <Form form={form} onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
      <Field.Text name="name" label="Name" required testId="name" />
      <Field.Text name="email" label="Email" type="email" required testId="email" />
      <Field.Password name="password" label="Password" required testId="password" />
      <Field.Select name="role" label="Role" options={roles} optionLabel="label" optionValue="value" testId="role" />
      <Field.Checkbox name="terms" label="I accept the terms" testId="terms" />
      <Button type="submit" loading={form.formState.isSubmitting} testId="sign-up">Create account</Button>
      {sent && <pre className="bg-bg-default rounded-md p-3 text-xs">{JSON.stringify(sent, null, 2)}</pre>}
    </Form>
  );
}
