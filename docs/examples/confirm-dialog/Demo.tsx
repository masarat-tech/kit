import { Button, ConfirmDialog } from '@/components';
import { success } from '@/utils/toast';

export default function Demo() {
  return (
    <ConfirmDialog
      title="Archive this project?"
      description="It leaves the dashboard. You can restore it from Settings."
      icon="hugeicons--archive"
      confirmLabel="Archive"
      testId="archive-project"
      onConfirm={() => success('Project archived')}
      trigger={<Button kind="outline" testId="archive">Archive project</Button>}
    />
  );
}
