import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

export default function Demo() {
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [agree, setAgree] = useState(false);
  const [plan, setPlan] = useState('free');
  const [alerts, setAlerts] = useState(true);
  const [size, setSize] = useState('m');

  return (
    <div className="grid w-full max-w-xl gap-5 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor="p-name">Input</Label>
        <Input id="p-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="p-size">Native select</Label>
        <NativeSelect id="p-size" value={size} onChange={(event) => setSize(event.target.value)}>
          <NativeSelectOption value="s">Small</NativeSelectOption>
          <NativeSelectOption value="m">Medium</NativeSelectOption>
          <NativeSelectOption value="l">Large</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="p-notes">Textarea</Label>
        <Textarea id="p-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Anything else?" />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="p-agree" checked={agree} onCheckedChange={(checked) => setAgree(checked === true)} />
        <Label htmlFor="p-agree">Checkbox</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="p-alerts" checked={alerts} onCheckedChange={setAlerts} />
        <Label htmlFor="p-alerts">Switch</Label>
      </div>
      <RadioGroup value={plan} onValueChange={setPlan} className="flex gap-4 sm:col-span-2">
        {['free', 'pro'].map((option) => (
          <div key={option} className="flex items-center gap-2">
            <RadioGroupItem id={`p-${option}`} value={option} />
            <Label htmlFor={`p-${option}`} className="capitalize">{option}</Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
