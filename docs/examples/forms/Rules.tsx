import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const schema = yup.object({
  phone: rules.phone({ label: 'Phone' }),
  code: rules.otp({ label: 'Code', length: 4 }),
  price: rules.price({ label: 'Price', max: 1000 }),
  website: rules.url({ label: 'Website', required: false }),
  password: rules.password({ label: 'Password' }),
  confirm: rules.confirmPassword({ label: 'Confirmation' }),
});

export default function Rules() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={() => {}} className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <Field.Phone name="phone" label="Phone" defaultCountry="EG" testId="phone" />
      <Field.Otp name="code" label="Code" length={4} testId="code" />
      <Field.Number name="price" label="Price" formatOptions={{ minimumFractionDigits: 0, maximumFractionDigits: 4 }} testId="price" />
      <Field.Text name="website" label="Website (optional)" placeholder="https://" testId="website" />
      <Field.Password name="password" label="Password" testId="password" />
      <Field.Password name="confirm" label="Confirm password" testId="confirm" />
      <Button type="submit" className="sm:col-span-2" testId="check">Check</Button>
    </Form>
  );
}
