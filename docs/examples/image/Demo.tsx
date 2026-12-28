import { Image } from '@/components';

export default function Demo() {
  return (
    <div className="grid w-full max-w-lg grid-cols-2 gap-4">
      <figure className="flex flex-col gap-2">
        <Image src="/kit/demo/avatar.svg" alt="A profile picture" className="aspect-square w-full rounded-lg object-cover" />
        <figcaption className="text-text-caption text-center text-sm">Loaded</figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Image src="/kit/demo/missing.png" alt="A product photo" className="aspect-square w-full rounded-lg object-cover" />
        <figcaption className="text-text-caption text-center text-sm">Broken URL: the placeholder</figcaption>
      </figure>
    </div>
  );
}
