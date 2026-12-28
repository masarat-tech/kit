import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [brand, setBrand] = useState('#0ea5e9');

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.Color value={brand} onValueChange={(value) => setBrand(value ?? '')} label="Brand colour" testId="brand" />
      <div className="h-10 rounded-md" style={{ background: brand }} />
    </div>
  );
}
