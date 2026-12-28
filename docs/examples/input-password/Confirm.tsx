import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const schema = yup.object({
  password: rules.password({ label: 'Password', min: 10 }),
  confirm: rules.confirmPassword({ label: 'Confirmation' }),
});

export default function Confirm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={() => success('Password changed')} className="flex w-full max-w-sm flex-col gap-4">
      <Field.Password name="password" label="New password" description="10 characters or more, with upper and lower case, a digit and a symbol." required autoComplete="new-password" testId="password" />
      <Field.Password name="confirm" label="Repeat it" required autoComplete="new-password" testId="confirm" />
      <Button type="submit" testId="change-password">Change password</Button>
    </Form>
  );
}
