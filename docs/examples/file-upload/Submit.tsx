import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { useFormMedia } from '@/hooks';
import { createMediaValueList } from '@masarat-tech/kit-core/utils/media';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const schema = yup.object({ attachments: rules.media({ label: 'Attachments' }) });

export default function Submit() {
  // Editing a record that already has a file: it shows, and removing it is reported on submit.
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: { attachments: createMediaValueList([{ url: 'https://example.com/files/brief.pdf', fileName: 'brief.pdf' }]) },
  });
  const { uploadFormMedia, extractMediaPayload, isUploading } = useFormMedia();
  const [payload, setPayload] = useState<object>();

  return (
    <Form
      form={form}
      className="flex w-full max-w-md flex-col gap-4"
      onSubmit={async (values) => {
        await uploadFormMedia(values, undefined, form.setValue);
        setPayload(extractMediaPayload(values));
      }}
    >
      <Field.FileUpload name="attachments" label="Attachments" maxFiles={4} required testId="attachments" />
      <Button type="submit" loading={form.formState.isSubmitting || isUploading} testId="save">Save</Button>
      {payload && <pre className="bg-bg-default rounded-md p-3 text-xs">{JSON.stringify(payload, null, 2)}</pre>}
    </Form>
  );
}
