---
title: Placeholders
---

# Placeholders

What a view shows when it has nothing to show: no data yet, an error with a retry, or a feature that is not ready.

<Example name="placeholders/Empty" />

## Installation

<Install item="placeholders" />

## Examples

### Error

`[[vue:button-action|react:buttonAction]]` adds the retry button (`[[vue:button-label|react:buttonLabel]]`, `Retry` by default). `[[vue:full-page|react:fullPage]]` centres it on the whole screen for a failed page.

<Example name="placeholders/Error" />

### Coming soon

<Example name="placeholders/ComingSoon" />

## Usage

<!--vue-->
```vue
<EmptyPlaceholder title="No projects yet" description="Projects you create show up here.">
  <template #action><Button test-id="new-project">New project</Button></template>
</EmptyPlaceholder>

<ErrorPlaceholder :button-action="refetch" />
```
<!--/vue-->
<!--react-->
```tsx
<EmptyPlaceholder
  title="No projects yet"
  description="Projects you create show up here."
  action={<Button testId="new-project">New project</Button>}
/>

<ErrorPlaceholder buttonAction={refetch} />
```
<!--/react-->

`icon` takes an icon name; `image` an image URL instead. The [data table](/components/data-table#states) uses these for its empty and error states.

## API

### EmptyPlaceholder

<!--vue-->
<Props file="placeholders/EmptyPlaceholder.vue" />
<!--/vue-->
<!--react-->
<Props item="placeholders" type="EmptyPlaceholderProps" />
<!--/react-->

### ErrorPlaceholder

<!--vue-->
<Props file="placeholders/ErrorPlaceholder.vue" />
<!--/vue-->
<!--react-->
<Props item="placeholders" type="ErrorPlaceholderProps" />
<!--/react-->
