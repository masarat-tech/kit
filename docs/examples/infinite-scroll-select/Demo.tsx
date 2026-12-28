import { useState } from 'react';
import { Field } from '@/components/form';

// Loads 10 users at a time from GET /users (this site's pretend backend) as the list scrolls.
export default function Demo() {
  const [userId, setUserId] = useState<number>();

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.InfiniteScrollSelect value={userId} onValueChange={(value) => setUserId(typeof value === 'number' ? value : undefined)} label="Assignee" endpoint="/users" queryKey={['users', 'options']} optionLabel="name" searchable placeholder="Pick a user" testId="assignee" />
      <p className="text-text-default text-sm">userId = {userId ?? '—'}</p>
    </div>
  );
}
