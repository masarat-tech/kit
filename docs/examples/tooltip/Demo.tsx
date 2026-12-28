import { Button, Tooltip } from '@/components';

export default function Demo() {
  return (
    <div className="flex gap-4">
      <Tooltip trigger={<Button kind="outline" size="icon" icon="hugeicons--settings-02" aria-label="Settings" testId="settings" />}>
        Settings
      </Tooltip>
      <Tooltip trigger={<Button kind="outline" size="icon" icon="hugeicons--share-08" aria-label="Share" testId="share" />}>
        Share with your team
      </Tooltip>
    </div>
  );
}
