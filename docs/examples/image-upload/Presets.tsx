import { Field } from '@/components/form';

export default function Presets() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-10">
      <Field.ImageUpload label="Avatar" sizePreset="avatar" crop cropAspectRatio={1} testId="avatar" />
      <Field.ImageUpload label="Logo" sizePreset="logo" testId="logo" />
      <Field.ImageUpload label="Small logo" sizePreset="smallLogo" testId="small-logo" />
    </div>
  );
}
