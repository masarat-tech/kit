import { Button, Dialog, DialogClose } from '@/components';

export default function Demo() {
  return (
    <Dialog
      title="Share this report"
      description="Anyone with the link can view it."
      trigger={<Button kind="outline" icon="hugeicons--share-08" testId="share">Share</Button>}
      footer={
        <DialogClose asChild>
          <Button testId="done">Done</Button>
        </DialogClose>
      }
    >
      <p className="text-text-default text-sm">https://example.com/reports/q1-2026</p>
    </Dialog>
  );
}
