import { Button } from '@/components';

export default function Variants() {
  return (
    <>
      <Button testId="default">Default</Button>
      <Button testId="danger" variant="danger">Danger</Button>
      <Button testId="success" variant="success">Success</Button>
      <Button testId="warning" variant="warning">Warning</Button>
    </>
  );
}
