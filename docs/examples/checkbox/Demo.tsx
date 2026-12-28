import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [newsletter, setNewsletter] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <Field.Checkbox value={newsletter} onValueChange={setNewsletter} label="Send me the monthly newsletter" description="One email a month. Unsubscribe any time." testId="newsletter" />
      <Field.Checkbox label="Disabled" disabled testId="disabled" />
    </div>
  );
}
