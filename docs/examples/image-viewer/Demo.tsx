import { useState } from 'react';
import { Button, ImageViewer } from '@/components';

const images = [
  { src: 'https://picsum.photos/id/1015/1600/1000', thumbnail: 'https://picsum.photos/id/1015/160/100', alt: 'River valley', name: 'river.jpg' },
  { src: 'https://picsum.photos/id/1018/1600/1000', thumbnail: 'https://picsum.photos/id/1018/160/100', alt: 'Mountains', name: 'mountains.jpg' },
  { src: 'https://picsum.photos/id/1043/1600/1000', thumbnail: 'https://picsum.photos/id/1043/160/100', alt: 'Lake', name: 'lake.jpg' },
];

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  return (
    <>
      <Button testId="open-viewer" onClick={() => setOpen(true)}>Open gallery</Button>
      <ImageViewer open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} images={images} loop />
    </>
  );
}
