import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';

export default function Demo() {
  const [day, setDay] = useState<Date | undefined>(new Date());

  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar mode="single" selected={day} onSelect={setDay} minDate={new Date()} className="border-border-default rounded-lg border" />
      <p className="text-text-caption text-sm">{day?.toDateString()}</p>
    </div>
  );
}
