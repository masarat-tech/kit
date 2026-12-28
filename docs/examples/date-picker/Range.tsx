import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { formatDate } from '@masarat-tech/kit-core/utils/format';
import { success } from '@/utils/toast';

const today = new Date();
const inThreeMonths = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate());
const schema = yup.object({
  birthday: rules.date({ label: 'Birthday', past: true }),
  meeting: rules.date({ label: 'Meeting', future: true, max: inThreeMonths }),
});

export default function Range() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`Meeting on ${formatDate(values.meeting)}`)} className="flex w-full max-w-sm flex-col gap-4">
      <Field.DatePicker name="birthday" label="Birthday" maxDate={today} dateFormat="D MMMM YYYY" required testId="birthday" />
      <Field.DatePicker name="meeting" label="Meeting (next 3 months)" minDate={today} maxDate={inThreeMonths} required testId="meeting" />
      <Button type="submit" testId="book">Book</Button>
    </Form>
  );
}
