import { Button } from '@/components';

export default function WithIcon() {
  return (
    <>
      <Button testId="download" icon="hugeicons--download-04">Download</Button>
      <Button testId="next" icon="hugeicons--arrow-right-01" iconPosition="right" kind="ghost">Next</Button>
    </>
  );
}
