import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { useFormMedia } from '@/hooks';
import { createMediaValue, serializeMediaValues } from '@masarat-tech/kit-core/utils/media';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const schema = yup.object({ name: rules.text({ label: 'Name' }), photo: rules.media({ label: 'Photo' }) });

export default function Submit() {
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: { name: 'Lina Farouk', photo: createMediaValue('/kit/demo/avatar.svg') },
  });
  const { uploadFormMedia, isUploading } = useFormMedia();
  const [body, setBody] = useState<object>();

  return (
    <Form
      form={form}
      className="flex w-full max-w-md flex-col gap-4"
      onSubmit={async (values) => {
        await uploadFormMedia(values, undefined, form.setValue);
        // One id or url per media field, for an API that takes `photo: "<id>"`.
        setBody(serializeMediaValues(values));
      }}
    >
      <Field.ImageUpload name="photo" label="Photo" sizePreset="avatar" crop cropAspectRatio={1} required testId="photo" />
      <Field.Text name="name" label="Name" testId="name" />
      <Button type="submit" loading={form.formState.isSubmitting || isUploading} testId="save">Save profile</Button>
      {body && <pre className="bg-bg-default rounded-md p-3 text-xs">{JSON.stringify(body, null, 2)}</pre>}
    </Form>
  );
}
