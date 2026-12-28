import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [day, setDay] = useState<Date | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.DatePicker value={day} onValueChange={(value) => setDay(value ? new Date(value) : null)} label="Start date" placeholder="Pick a date" testId="start" />
      <p className="text-text-default text-sm">{day ? day.toISOString() : 'null'}</p>
    </div>
  );
}
