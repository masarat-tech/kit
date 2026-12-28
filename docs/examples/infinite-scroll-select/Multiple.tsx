import { useState } from 'react';
import { Field } from '@/components/form';

type User = {
  id: number;
  name: string;
};

// Editing: the saved users are not on the first page, so pass them to show their names.
const saved: User[] = [{ id: 40, name: 'Karim Nabil' }];

export default function Multiple() {
  const [members, setMembers] = useState<number[]>([40]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.InfiniteScrollSelect
        multiple
        value={members}
        onValueChange={(value) => setMembers(value as number[])}
        label="Members"
        endpoint="/users"
        queryKey={['users', 'options']}
        initialFilters={{ status: 'active' }}
        optionLabel="name"
        initialOptions={saved}
        searchable
        testId="members"
      />
      <p className="text-text-default text-sm">members = {JSON.stringify(members)}</p>
    </div>
  );
}
