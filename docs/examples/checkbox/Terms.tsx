import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const schema = yup.object({ terms: rules.accepted({ label: 'The terms' }) });

export default function Terms() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={() => success('Welcome aboard')} className="flex flex-col items-start gap-4">
      <Field.Checkbox name="terms" label="I accept the terms and the privacy policy" testId="terms" />
      <Button type="submit" testId="continue">Continue</Button>
    </Form>
  );
}
