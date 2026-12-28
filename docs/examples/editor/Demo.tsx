import { useState } from 'react';
import { Field } from '@/components/form';

export default function Demo() {
  const [html, setHtml] = useState('<h2>Release notes</h2><p>The <strong>editor</strong> keeps its value as HTML.</p><ul><li>Headings, lists, quotes</li><li>Links and code</li></ul>');

  return (
    <div className="flex w-full flex-col gap-3">
      <Field.Editor value={html} onValueChange={(value) => setHtml(value ?? '')} label="Description" placeholder="Write something…" minHeight="160px" maxHeight="320px" testId="description" />
      <details className="text-sm">
        <summary className="cursor-pointer">The value</summary>
        <pre className="bg-bg-default mt-2 overflow-auto rounded-md p-3 text-xs whitespace-pre-wrap">{html}</pre>
      </details>
    </div>
  );
}
