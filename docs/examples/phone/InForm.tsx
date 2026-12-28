import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { formatPhone } from '@masarat-tech/kit-core/utils/format';
import { success } from '@/utils/toast';

const schema = yup.object({ phone: rules.phone({ label: 'Phone' }) });

export default function InForm() {
  // Editing: an existing number in international form picks its country by itself.
  const form = useForm({ resolver: yupResolver(schema), defaultValues: { phone: '+966501234567' } });

  return (
    <Form form={form} onSubmit={(values) => success(`Saved ${formatPhone(values.phone)}`)} className="flex w-full max-w-sm flex-col gap-4">
      <Field.Phone name="phone" label="Phone" required testId="phone" />
      <Button type="submit" testId="save">Save</Button>
    </Form>
  );
}
