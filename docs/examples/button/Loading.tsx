import { useState } from 'react';
import { Button } from '@/components';

export default function Loading() {
  const [saving, setSaving] = useState(false);
  function save() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  }

  return (
    <Button testId="save" loading={saving} onClick={save}>
      {saving ? 'Saving…' : 'Save'}
    </Button>
  );
}
