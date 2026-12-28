import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const schema = yup.object({ code: rules.otp({ label: 'Code', length: 4 }) });

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`Code ${values.code} accepted`)} className="flex flex-col items-center gap-4">
      <Field.Otp name="code" label="Enter the 4-digit code we sent you" length={4} integerOnly testId="code" />
      <Button type="submit" testId="verify">Verify</Button>
    </Form>
  );
}
