import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const sizes = [
  { label: 'Small', value: 's' },
  { label: 'Medium', value: 'm' },
  { label: 'Large', value: 'l' },
];
const schema = yup.object({ size: rules.oneOf(['s', 'm', 'l'], { label: 'Size' }) });

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`Size ${values.size}`)} className="flex flex-col items-start gap-4">
      <Field.RadioGroup name="size" label="Size" layout="horizontal" options={sizes} required testId="size" />
      <Button type="submit" testId="add-to-cart">Add to cart</Button>
    </Form>
  );
}
