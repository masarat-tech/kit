import { Button } from '@/components';

export default function Sizes() {
  return (
    <>
      <Button testId="sm" size="sm">Small</Button>
      <Button testId="default">Default</Button>
      <Button testId="lg" size="lg">Large</Button>
      <Button testId="icon" size="icon" icon="hugeicons--add-01" aria-label="Add" />
    </>
  );
}
