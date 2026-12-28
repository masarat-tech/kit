import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const schema = yup.object({ feedback: rules.text({ label: 'Feedback', min: 20, max: 500 }) });

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={() => success('Thanks for the feedback')} className="flex w-full max-w-md flex-col gap-4">
      <Field.Textarea name="feedback" label="Feedback" description="20 to 500 characters." required testId="feedback" />
      <Button type="submit" testId="send">Send</Button>
    </Form>
  );
}
