import { Field } from '@/components/form';

export default function Description() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field.Text label="Display name" description="Shown on your public profile." testId="display-name" />
      <Field.Text label="Company" defaultValue="Masarat" disabled testId="company" />
    </div>
  );
}
