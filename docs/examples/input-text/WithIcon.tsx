import { Field } from '@/components/form';

export default function WithIcon() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field.Text label="Email" icon="hugeicons--mail-01" testId="email" />
      <Field.Text label="Username" icon="hugeicons--user" iconPosition="right" testId="username" />
      <Field.Text label="Checking…" loading testId="checking" />
    </div>
  );
}
