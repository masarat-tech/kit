import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [mood, setMood] = useState('😀');

  return (
    <div className="flex flex-col gap-4">
      <Field.EmojiPicker value={mood} onValueChange={setMood} label="Mood" clearable testId="mood" />
      <p className="text-sm">Chosen: {mood || 'none'}</p>
    </div>
  );
}
