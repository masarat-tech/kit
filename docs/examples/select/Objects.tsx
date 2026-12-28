import { useState } from 'react';
import { Field } from '@/components/form';

type Plan = {
  id: number;
  name: string;
  price: number;
};

const plans: Plan[] = [
  { id: 1, name: 'Starter', price: 9 },
  { id: 2, name: 'Team', price: 29 },
  { id: 3, name: 'Business', price: 99 },
];

export default function Objects() {
  // A function as optionValue: the field holds what it returns, here the whole plan.
  const [plan, setPlan] = useState<Plan>();

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field.Select value={plan} onValueChange={setPlan} label="Plan" options={plans} optionLabel="name" optionValue={(p: Plan) => p} testId="plan" />
      <p className="text-text-default text-sm">{plan ? `${plan.name}: $${plan.price} a month` : 'No plan yet'}</p>
    </div>
  );
}
