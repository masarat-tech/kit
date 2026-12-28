import { useState } from 'react';
import { Field } from '@/components/form';

export default function VModel() {
  const [search, setSearch] = useState('');

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.Text value={search} onValueChange={(value) => setSearch(String(value ?? ''))} placeholder="Search users" icon="hugeicons--search-01" testId="search" />
      <p className="text-text-caption text-sm">You typed: {search || '—'}</p>
    </div>
  );
}
