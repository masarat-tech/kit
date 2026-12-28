import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [volume, setVolume] = useState(40);
  const [price, setPrice] = useState([200, 800]);

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Field.Slider value={volume} onValueChange={(value) => setVolume(Array.isArray(value) ? value[0] : value)} label="Volume" min={0} max={100} step={5} showValue testId="volume" />
      <Field.Slider
        range
        value={price}
        onValueChange={(value) => setPrice(Array.isArray(value) ? value : [value])}
        label="Price"
        min={0}
        max={1000}
        step={50}
        minStepsBetweenThumbs={2}
        formatValue={(v) => `$${v}`}
        showValue
        marks
        testId="price"
      />
      <Field.Slider label="Locked" defaultValue={30} disabled testId="locked" />
    </div>
  );
}
