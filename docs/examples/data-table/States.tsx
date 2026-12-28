import { useState } from 'react';
import { Button, Table } from '@/components';
import { columns } from './columns.react';

const states = ['loading', 'empty', 'search-empty', 'error'] as const;

export default function States() {
  // The states the hook reports, set by hand here to show each one.
  const [state, setState] = useState<(typeof states)[number]>('loading');

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {states.map((s) => (
          <Button key={s} kind="outline" size="sm" testId="state" onClick={() => setState(s)}>
            {s}
          </Button>
        ))}
      </div>
      <Table
        columns={columns}
        data={[]}
        loading={state === 'loading'}
        skeletonRows={3}
        isSearchEmpty={state === 'search-empty'}
        isError={state === 'error'}
        errorAction={() => setState('loading')}
      />
    </div>
  );
}
