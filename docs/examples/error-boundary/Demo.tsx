import { useState } from 'react';
import { Button, ErrorBoundary, ErrorPlaceholder } from '@/components';
import Fragile from './Fragile';

export default function Demo() {
  const [broken, setBroken] = useState(false);

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <Button kind="outline" variant="danger" testId="break" onClick={() => setBroken(true)}>
        Break the widget
      </Button>
      <ErrorBoundary
        onReset={() => setBroken(false)}
        // Without this prop the fallback is a full-page error placeholder.
        fallback={({ error, reset }) => (
          <ErrorPlaceholder title="This widget failed" description={error.message} buttonLabel="Try again" buttonAction={reset} />
        )}
      >
        <Fragile broken={broken} />
      </ErrorBoundary>
    </div>
  );
}
