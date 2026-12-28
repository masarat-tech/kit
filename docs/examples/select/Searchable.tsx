import { Field } from '@/components/form';
import { allCountries } from '@masarat-tech/kit-core/utils/countries';

// Plain objects: the field's options are `Record<string, unknown>`, which an interface does not satisfy.
const countries = allCountries.map((country) => ({ ...country }));

export default function Searchable() {
  return (
    <div className="w-full max-w-sm">
      <Field.Select label="Country" options={countries} optionLabel="name" optionValue="code" searchable showClear searchPlaceholder="Search countries" testId="country" />
    </div>
  );
}
