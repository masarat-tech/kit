import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [phone, setPhone] = useState('');

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.Phone value={phone} onValueChange={setPhone} label="Mobile" defaultCountry="EG" showClear testId="mobile" />
      <p className="text-text-default text-sm">Value: "{phone}"</p>
    </div>
  );
}
