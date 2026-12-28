import { useState } from 'react';
import { Tabs } from '@/components';

const tabs = [
  { name: 'Overview', value: 'overview' },
  { name: 'Members', value: 'members' },
  { name: 'Billing', value: 'billing' },
];

export default function Demo() {
  const [active, setActive] = useState('overview');

  return (
    <div className="flex flex-col items-center">
      <Tabs tabs={tabs} value={active} onValueChange={setActive} />
      <p className="text-text-caption text-sm">Showing the {active} tab</p>
    </div>
  );
}
