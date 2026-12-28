import * as yup from 'yup';
import { Field, MultiStepForm, type StepDefinition } from '@/components/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';
import { success } from '@/utils/toast';

const steps: StepDefinition[] = [
  {
    title: 'Account',
    description: 'How you sign in',
    fields: ['email', 'password'],
    schema: yup.object({ email: rules.email({ label: 'Email' }), password: rules.password({ label: 'Password' }) }),
  },
  {
    title: 'Profile',
    description: 'What others see',
    fields: ['name', 'role'],
    schema: yup.object({ name: rules.text({ label: 'Name' }), role: rules.oneOf(['dev', 'design', 'pm'], { label: 'Role' }) }),
  },
  {
    title: 'Confirm',
    fields: ['terms'],
    schema: yup.object({ terms: rules.accepted({ label: 'The terms' }) }),
  },
];
const roles = [
  { label: 'Developer', value: 'dev' },
  { label: 'Designer', value: 'design' },
  { label: 'Product manager', value: 'pm' },
];

export default function Demo() {
  return (
    <div className="w-full max-w-xl">
      <MultiStepForm
        steps={steps}
        submitLabel="Create account"
        testId="sign-up"
        onSubmit={(values) => success(`Welcome, ${values.name}`)}
        renderStep={(_, index) => {
          if (index === 0) {
            return (
              <div className="flex flex-col gap-4">
                <Field.Text name="email" label="Email" required testId="email" />
                <Field.Password name="password" label="Password" required testId="password" />
              </div>
            );
          }
          if (index === 1) {
            return (
              <div className="flex flex-col gap-4">
                <Field.Text name="name" label="Full name" required testId="name" />
                <Field.RadioGroup name="role" label="Role" options={roles} required testId="role" />
              </div>
            );
          }
          return <Field.Checkbox name="terms" label="I accept the terms" testId="terms" />;
        }}
      />
    </div>
  );
}
