import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [quantity, setQuantity] = useState<number | undefined>(1);

  return (
    <div className="w-full max-w-xs">
      <Field.Number value={quantity} onValueChange={setQuantity} label="Quantity" min={1} max={10} testId="quantity" />
    </div>
  );
}
