import { useState } from 'react';
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components';
import { info } from '@/utils/toast';

export default function Demo() {
  const [compact, setCompact] = useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button kind="outline" icon="hugeicons--more-horizontal" iconPosition="right" testId="actions">Actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Lina Farouk</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon="hugeicons--edit-02" testId="edit" onSelect={() => info('Edit')}>Edit</DropdownMenuItem>
        <DropdownMenuItem icon="hugeicons--copy-01" testId="duplicate" onSelect={() => info('Duplicate')}>Duplicate</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked={compact} onCheckedChange={setCompact}>Compact view</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon="hugeicons--delete-02" className="text-text-danger" testId="delete" onSelect={() => info('Delete')}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
