import { useState } from 'react';
import { Field } from '@/components/form';
import { DOCUMENT_TYPES } from '@/components/form/shared/fileTypes';
import type { MediaValue } from '@masarat-tech/kit-core/utils/media';

export default function Demo() {
  const [files, setFiles] = useState<MediaValue[]>([]);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Field.FileUpload
        value={files}
        onValueChange={setFiles}
        label="Contracts"
        allowedTypes={[DOCUMENT_TYPES.PDF, DOCUMENT_TYPES.DOCX]}
        maxFiles={3}
        maxSizeMb={5}
        testId="contracts"
      />
      <p className="text-text-default text-sm">{files.length} file(s) picked, none uploaded yet</p>
    </div>
  );
}
