import { Field } from '@/components/form';

export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Field.Checkbox label="Small" size="small" defaultValue testId="small" />
      <Field.Checkbox label="Default" defaultValue testId="default" />
      <Field.Checkbox label="Large" size="large" defaultValue testId="large" />
      <Field.Checkbox label="Circle" shape="circle" defaultValue testId="circle" />
    </div>
  );
}
