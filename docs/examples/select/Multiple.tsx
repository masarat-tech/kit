import { useState } from 'react';
import { Field } from '@/components/form';

const skills = ['React', 'TypeScript', 'Tailwind', 'Testing', 'Accessibility', 'Design'].map((name) => ({ name }));

export default function Multiple() {
  const [picked, setPicked] = useState<string[]>(['React', 'TypeScript']);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.Select<{ name: string }, string> multiple value={picked} onValueChange={setPicked} label="Skills" options={skills} optionLabel="name" optionValue="name" maxSelectedLabels={3} showClear testId="skills" />
      <p className="text-text-default text-sm">{JSON.stringify(picked)}</p>
    </div>
  );
}
