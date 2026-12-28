import { useForm } from 'react-hook-form';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { useFormMedia } from '@/hooks';
import { success } from '@/utils/toast';

// A comment box: text plus attachments in one control. The files upload on submit.
export default function WithMedia() {
  const form = useForm({ defaultValues: { body: '', files: [] } });
  const { uploadFormMedia, extractMediaPayload } = useFormMedia();

  return (
    <Form
      form={form}
      className="w-full max-w-lg"
      onSubmit={async (values) => {
        await uploadFormMedia(values, undefined, form.setValue);
        const { mediaIdsToAdd } = extractMediaPayload(values);
        success(`Sent with ${mediaIdsToAdd.length} attachment(s)`);
        form.reset();
      }}
    >
      <Field.TextareaWithMedia textAreaName="body" mediaName="files" placeholder="Write a comment…" submitLabel="Send" loading={form.formState.isSubmitting} testId="comment" />
    </Form>
  );
}
