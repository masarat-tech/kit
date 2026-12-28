import { useState } from 'react';
import { Field } from '@/components/form';

export default function Standalone() {
  const [search, setSearch] = useState('');
  const [onlyActive, setOnlyActive] = useState(true);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field.Text value={search} onValueChange={(value) => setSearch(String(value ?? ''))} placeholder="Search users" icon="hugeicons--search-01" testId="search" />
      <Field.Switch value={onlyActive} onValueChange={setOnlyActive} label="Only active users" testId="only-active" />
      <p className="text-text-default text-sm">search = "{search}", onlyActive = {String(onlyActive)}</p>
    </div>
  );
}
