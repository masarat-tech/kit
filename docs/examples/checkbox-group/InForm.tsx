import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => ({ label: day, value: day.toLowerCase() }));
const schema = yup.object({ days: rules.list({ label: 'Days', min: 2 }) });

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`Working on ${(values.days ?? []).join(', ')}`)} className="flex flex-col items-start gap-4">
      <Field.CheckboxGroup name="days" label="Office days (2 or more)" layout="horizontal" options={days} required testId="days" />
      <Button type="submit" testId="save">Save</Button>
    </Form>
  );
}
