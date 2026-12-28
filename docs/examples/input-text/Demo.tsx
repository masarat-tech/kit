import { Field } from '@/components/form';

export default function Demo() {
  return (
    <div className="w-full max-w-sm">
      <Field.Text label="Email" placeholder="ann@example.com" testId="email" />
    </div>
  );
}
