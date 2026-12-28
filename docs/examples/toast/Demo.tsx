import { Button } from '@/components';
import { error, info, notify, success, warn } from '@/utils/toast';

export default function Demo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="success" testId="toast-success" onClick={() => success('Your changes were saved.')}>Success</Button>
      <Button variant="danger" testId="toast-error" onClick={() => error('The file is larger than 10 MB.')}>Error</Button>
      <Button variant="warning" testId="toast-warn" onClick={() => warn('Your session ends in 5 minutes.')}>Warning</Button>
      <Button kind="outline" testId="toast-info" onClick={() => info('New version', 'Reload to get the latest features.')}>Info</Button>
      <Button
        kind="ghost"
        testId="toast-custom"
        onClick={() => notify('success', { title: 'Exported', body: 'users.csv is ready. Click to open.', duration: 10000, action: () => info('Opening users.csv') })}
      >
        With an action
      </Button>
    </div>
  );
}
