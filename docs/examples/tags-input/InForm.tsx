import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const schema = yup.object({
  emails: rules.list({ label: 'Invitees', max: 5 }).of(yup.string().email('{value} is not an email')),
});

export default function InForm() {
  const form = useForm({ resolver: yupResolver(schema) });

  return (
    <Form form={form} onSubmit={(values) => success(`Invited ${values.emails?.length} people`)} className="flex w-full max-w-md flex-col gap-4">
      <Field.TagsInput name="emails" label="Invite by email (5 at most)" placeholder="name@example.com" required testId="invitees" />
      <Button type="submit" testId="invite">Invite</Button>
    </Form>
  );
}
