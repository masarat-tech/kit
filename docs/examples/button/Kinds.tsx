import { Button } from '@/components';

export default function Kinds() {
  return (
    <>
      <Button testId="fill">Fill</Button>
      <Button kind="outline" testId="outline">Outline</Button>
      <Button kind="ghost" testId="ghost">Ghost</Button>
      <Button kind="link" testId="link">Link</Button>
      <Button kind="outline" variant="danger" testId="danger-outline">Danger outline</Button>
      <Button kind="ghost" variant="success" testId="success-ghost">Success ghost</Button>
    </>
  );
}
