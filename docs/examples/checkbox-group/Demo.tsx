import { useState } from 'react';
import { Field } from '@/components/form';

const channels = [
  { label: 'Email', value: 'email' },
  { label: 'SMS', value: 'sms' },
  { label: 'Push notifications', value: 'push' },
  { label: 'Phone call', value: 'call', disabled: true },
];

export default function Demo() {
  const [picked, setPicked] = useState<string[]>(['email']);

  return (
    <div className="flex flex-col gap-3">
      <Field.CheckboxGroup value={picked} onValueChange={setPicked} label="Notify me by" options={channels} testId="channels" />
      <p className="text-text-default text-sm">{JSON.stringify(picked)}</p>
    </div>
  );
}
