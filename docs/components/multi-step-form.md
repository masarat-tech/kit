---
title: Multi-step form
---

# Multi-step form

One form split into steps, with a step indicator, per-step validation, and optional saved progress.

<Example name="multi-step-form/Demo" />

**Next** validates only the current step's fields. The indicator lets you go back to a finished step. **Create account** validates everything and, if a step has an error, goes to it.

## Installation

<Install item="form/multi-step-form" />

Install the fields you use in the steps too.

## Usage

Describe the steps, then [[vue:put each step's fields in a `#step-<index>` slot|react:return each step's fields from `renderStep`]]:

<!--vue-->
```vue
<script setup lang="ts">
  import * as yup from 'yup';
  import { Field, MultiStepForm, type StepDefinition } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';

  const steps: StepDefinition[] = [
    { title: 'Account', fields: ['email'], schema: yup.object({ email: rules.email() }) },
    { title: 'Profile', fields: ['name'], schema: yup.object({ name: rules.text() }) },
  ];
</script>

<template>
  <MultiStepForm :steps="steps" test-id="sign-up" @submit="save">
    <template #step-0><Field.Text name="email" label="Email" test-id="email" /></template>
    <template #step-1><Field.Text name="name" label="Name" test-id="name" /></template>
  </MultiStepForm>
</template>
```
<!--/vue-->
<!--react-->
```tsx
import * as yup from 'yup';
import { Field, MultiStepForm, type StepDefinition } from '@/components/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const steps: StepDefinition[] = [
  { title: 'Account', fields: ['email'], schema: yup.object({ email: rules.email() }) },
  { title: 'Profile', fields: ['name'], schema: yup.object({ name: rules.text() }) },
];

export function SignUp() {
  return (
    <MultiStepForm
      steps={steps}
      testId="sign-up"
      onSubmit={save}
      renderStep={(_, index) =>
        index === 0 ? <Field.Text name="email" label="Email" testId="email" /> : <Field.Text name="name" label="Name" testId="name" />
      }
    />
  );
}
```
<!--/react-->

Each step has a `title`, an optional `description`, its `fields` (names) and a `schema` for them. [[vue:`@submit`|react:`onSubmit`]] receives all values once every step is valid. Steps stay mounted while hidden, so values and errors are kept as the user moves.

## Saving progress

`persist` keeps the values and the current step in session storage, so a reload does not lose them:

<!--vue-->
```vue
<MultiStepForm :steps="steps" persist test-id="onboarding" … />
<MultiStepForm :steps="steps" :persist="{ key: 'onboarding', storage: 'local', excludeFields: ['password'] }" … />
```
<!--/vue-->
<!--react-->
```tsx
<MultiStepForm steps={steps} persist testId="onboarding" … />
<MultiStepForm steps={steps} persist={{ key: 'onboarding', storage: 'local', excludeFields: ['password'] }} … />
```
<!--/react-->

`true` uses a key from `[[vue:test-id|react:testId]]`; an object sets the `key`, `storage` (`session` or `local`), `excludeFields` (never stored: passwords, card numbers), `persistStep` and `clearOnSubmit` (both `true`).

## Server errors

When the API rejects the submit, `handleApiError` puts its field errors on the fields and opens the first step with an error. Reach it through [[vue:a template ref|react:a `ref`]]:

<!--vue-->
```vue
<script setup lang="ts">
  const wizard = ref<InstanceType<typeof MultiStepForm>>();
  async function save(values: GenericObject) {
    try {
      await api.post('/accounts', values);
    } catch (error) {
      wizard.value?.handleApiError(error);
    }
  }
</script>

<template>
  <MultiStepForm ref="wizard" :steps="steps" test-id="sign-up" @submit="save">…</MultiStepForm>
</template>
```
<!--/vue-->
<!--react-->
```tsx
const wizard = useRef<UseMultiStepFormReturn>(null);

async function save(values: FormValues) {
  try {
    await api.post('/accounts', values);
  } catch (error) {
    wizard.current?.handleApiError(error);
  }
}

<MultiStepForm ref={wizard} steps={steps} testId="sign-up" onSubmit={save} renderStep={renderStep} />;
```
<!--/react-->

The ref also has `next`, `back`, `goTo(index)`, `currentStep`, `progress` and `clearStorage`.

## Your own header and footer

[[vue:The `#header` slot|react:`renderHeader`]] replaces the step indicator (it gets `currentStep`, `totalSteps`, `completedSteps`, `goTo`); [[vue:the `#footer` slot|react:`renderFooter`]] replaces the buttons (`isFirstStep`, `isLastStep`, `next`, `back`, `submit`, `loading`). Button texts are props: `[[vue:next-label|react:nextLabel]]`, `[[vue:back-label|react:backLabel]]`, `[[vue:submit-label|react:submitLabel]]`.

For a fully custom layout, use the `useMultiStepForm(options)` [[vue:composable|react:hook]] that the component is built on.

## API

<!--vue-->
<Props file="form/multi-step-form/MultiStepForm.vue" />
<!--/vue-->
<!--react-->
<Props item="form/multi-step-form" />
<!--/react-->
