import { useState } from 'react';
import { Field } from '@/components/form';

export default function Formats() {
  const [price, setPrice] = useState<number | undefined>(1250.5);
  const [discount, setDiscount] = useState<number | undefined>(0.15);
  const [weight, setWeight] = useState<number | undefined>(2.4);

  return (
    <>
      <div className="grid w-full max-w-xl gap-4 sm:grid-cols-3">
        <Field.Number value={price} onValueChange={setPrice} label="Price" formatOptions={{ style: 'currency', currency: 'USD' }} hideSteppers testId="price" />
        <Field.Number value={discount} onValueChange={setDiscount} label="Discount" step={0.05} min={0} max={1} formatOptions={{ style: 'percent' }} testId="discount" />
        <Field.Number value={weight} onValueChange={setWeight} label="Weight" step={0.1} formatOptions={{ style: 'unit', unit: 'kilogram' }} testId="weight" />
      </div>
      <p className="text-text-default w-full text-center text-sm">Values: {price}, {discount}, {weight}</p>
    </>
  );
}
