import { useState } from 'react';
import { Field } from '@/components/form';

// Single radios sharing one value: for options laid out apart, each with its own text.
export default function Demo() {
  const [delivery, setDelivery] = useState('standard');

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Field.Radio value={delivery} onValueChange={(value) => setDelivery(value ?? '')} optionValue="standard" label="Standard" description="3 to 5 days, free." testId="standard" />
      <Field.Radio value={delivery} onValueChange={(value) => setDelivery(value ?? '')} optionValue="express" label="Express" description="Next day, $9." testId="express" />
      <p className="text-text-default text-sm">delivery = {delivery}</p>
    </div>
  );
}
