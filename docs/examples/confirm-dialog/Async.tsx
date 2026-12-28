import { useState } from 'react';
import { Button, ConfirmDialog } from '@/components';
import { useDialog } from '@/hooks';
import { success } from '@/utils/toast';

// Opened from code, stays open while the request runs, closes when it is done.
export default function Async() {
  const { isOpen, setIsOpen, openDialog, closeDialog } = useDialog();
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setDeleting(false);
    closeDialog();
    success('Lina Farouk was deleted');
  }

  return (
    <>
      <Button variant="danger" icon="hugeicons--delete-02" testId="delete-user" onClick={openDialog}>Delete user</Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete Lina Farouk?"
        description="Her account and her 12 orders are deleted for good."
        icon="hugeicons--delete-02"
        iconClass="text-text-danger"
        confirmLabel="Delete"
        confirmVariant="danger"
        loading={deleting}
        autoClose={false}
        testId="delete-user-dialog"
        onConfirm={remove}
      />
    </>
  );
}
