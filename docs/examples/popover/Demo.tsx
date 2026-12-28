import { Button, Popover } from '@/components';
import { Field } from '@/components/form';

export default function Demo() {
  return (
    <Popover trigger={<Button kind="outline" icon="hugeicons--filter" testId="filters">Filters</Button>}>
      <div className="flex w-64 flex-col gap-3 p-1">
        <p className="font-medium">Filter orders</p>
        <Field.Switch label="Only unpaid" testId="unpaid" />
        <Field.Switch label="Include archived" testId="archived" />
      </div>
    </Popover>
  );
}
