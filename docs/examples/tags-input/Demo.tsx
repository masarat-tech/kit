import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [tags, setTags] = useState(['react', 'typescript']);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Field.TagsInput value={tags} onValueChange={setTags} label="Tags" placeholder="Type and press Enter" description="Backspace removes the last tag." testId="tags" />
      <p className="text-text-default text-sm">{JSON.stringify(tags)}</p>
    </div>
  );
}
