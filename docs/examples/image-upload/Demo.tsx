import { Field } from '@/components/form';

export default function Demo() {
  return (
    <div className="w-full max-w-md">
      <Field.ImageUpload label="Cover image" maxSizeMb={2} testId="cover" />
    </div>
  );
}
