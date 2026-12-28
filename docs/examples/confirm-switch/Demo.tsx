import { useState } from 'react';
import { ConfirmSwitch } from '@/components';

// Pretend to call the server; the switch changes only when this resolves.
const save = (next: boolean) => new Promise<void>((resolve) => setTimeout(resolve, 800, next));

export default function Demo() {
  const [active, setActive] = useState(false);

  return (
    <ConfirmSwitch
      value={active}
      onValueChange={setActive}
      label="Account active"
      testId="active"
      confirmAction={save}
      confirmOn={{ title: 'Activate the account?', description: 'The user can sign in again.' }}
      confirmOff={{ title: 'Deactivate the account?', description: 'The user is signed out.', confirmVariant: 'danger' }}
    />
  );
}
