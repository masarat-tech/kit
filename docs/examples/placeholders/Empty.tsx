import { Button, EmptyPlaceholder } from '@/components';

export default function Empty() {
  return (
    <EmptyPlaceholder
      icon="hugeicons--folder-01"
      title="No projects yet"
      description="Projects you create or join show up here."
      action={<Button icon="hugeicons--add-01" testId="new-project">New project</Button>}
    />
  );
}
