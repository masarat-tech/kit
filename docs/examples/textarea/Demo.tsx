import { Field } from '@/components/form';

export default function Demo() {
  return (
    <div className="w-full max-w-md">
      <Field.Textarea label="Bio" placeholder="A few words about you" description="Shown on your public profile." rows={4} testId="bio" />
    </div>
  );
}
