import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [code, setCode] = useState('');

  return (
    <div className="flex flex-col items-center gap-3">
      <Field.Otp value={code} onValueChange={setCode} label="Verification code" integerOnly testId="otp" />
      <p className="text-text-default text-sm">Value: "{code}"</p>
    </div>
  );
}
