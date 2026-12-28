import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <Field.Switch value={twoFactor} onValueChange={setTwoFactor} label="Two-factor authentication" description="Ask for a code from your phone when you sign in." testId="two-factor" />
      <div className="flex items-center gap-6">
        <Field.Switch label="Small" size="small" defaultValue testId="small" />
        <Field.Switch label="Large" size="large" defaultValue testId="large" />
        <Field.Switch label="Disabled" disabled testId="disabled" />
      </div>
    </div>
  );
}
