import { useState } from 'react';
import { Field } from '@/components/form';

const plans = [
  { label: 'Monthly, $12', value: 'monthly' },
  { label: 'Yearly, $120 (2 months free)', value: 'yearly' },
  { label: 'Lifetime', value: 'lifetime', disabled: true },
];

export default function Demo() {
  const [plan, setPlan] = useState('monthly');

  return (
    <div className="flex flex-col gap-3">
      <Field.RadioGroup value={plan} onValueChange={(value) => setPlan(value ?? '')} label="Billing" options={plans} testId="billing" />
      <p className="text-text-default text-sm">plan = {plan}</p>
    </div>
  );
}
