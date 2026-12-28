import { useState } from 'react';
import { Combobox } from '@/components/ui/combobox';

const frameworks = ['Vue', 'Nuxt', 'React', 'Next.js', 'Svelte', 'Angular', 'Solid'].map((name) => ({ name }));

export default function Demo() {
  const [picked, setPicked] = useState<string>();

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Combobox value={picked} onValueChange={setPicked} options={frameworks} optionLabel="name" optionValue="name" searchable placeholder="Framework" testId="framework" />
      <p className="text-text-caption text-sm">{picked ?? 'Nothing picked'}</p>
    </div>
  );
}
