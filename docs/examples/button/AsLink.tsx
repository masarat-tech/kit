import { Button } from '@/components';

export default function AsLink() {
  return (
    <Button testId="docs" kind="link" asChild>
      <a href="https://www.npmjs.com/package/@masarat-tech/kit" target="_blank" rel="noopener noreferrer">
        Open on npm
      </a>
    </Button>
  );
}
