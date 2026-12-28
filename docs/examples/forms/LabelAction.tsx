import { Field } from '@/components/form';

export default function LabelAction() {
  return (
    <div className="w-full max-w-sm">
      <Field.Password
        label="Password"
        description="At least 8 characters."
        testId="password"
        labelAction={<a href="#" className="text-primary-500 text-sm">Forgot it?</a>}
      />
    </div>
  );
}
