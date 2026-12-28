import { useState } from 'react';
import { Field } from '@/components/form';

const countries = [
  { label: 'Egypt', value: 'eg' },
  { label: 'Saudi Arabia', value: 'sa' },
  { label: 'United Arab Emirates', value: 'ae' },
  { label: 'United Kingdom', value: 'gb' },
  { label: 'United States', value: 'us' },
];

export default function Demo() {
  const [country, setCountry] = useState<string>();

  return (
    <div className="w-full max-w-sm">
      <Field.Select value={country} onValueChange={setCountry} label="Country" options={countries} optionLabel="label" optionValue="value" placeholder="Pick a country" testId="country" />
    </div>
  );
}
