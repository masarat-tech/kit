import { ErrorPlaceholder } from '@/components';
import { info } from '@/utils/toast';

export default function Error() {
  return (
    <ErrorPlaceholder
      title="Could not load invoices"
      description="Check your connection and try again."
      buttonAction={() => info('Retrying…')}
      testId="invoices-retry"
    />
  );
}
