import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const schema = yup.object({
  seats: rules.number({ label: 'Seats', min: 1, max: 50, integer: true }),
  price: rules.price({ label: 'Price' }),
});

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`${values.seats} seats at ${values.price}`)} className="flex w-full max-w-sm flex-col gap-4">
      <Field.Number name="seats" label="Seats" required testId="seats" />
      <Field.Number name="price" label="Price per seat" icon="hugeicons--dollar-02" hideSteppers formatOptions={{ maximumFractionDigits: 4 }} required testId="price" />
      <Button type="submit" testId="save">Save</Button>
    </Form>
  );
}
