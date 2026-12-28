import { Field } from '@/components/form';

export default function Demo() {
  return (
    <div className="w-full max-w-sm">
      <Field.Password label="Password" autoComplete="new-password" testId="password" />
    </div>
  );
}
