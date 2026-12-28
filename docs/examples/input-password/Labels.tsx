import { Field } from '@/components/form';

export default function Labels() {
  return (
    <div className="w-full max-w-sm">
      {/* The toggle's accessible names, for screen readers. Pass translations here. */}
      <Field.Password label="كلمة المرور" showLabel="إظهار كلمة المرور" hideLabel="إخفاء كلمة المرور" dir="rtl" testId="password-ar" />
    </div>
  );
}
