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

`button-action` adds the retry button (`button-label`, `Retry` by default). `full-page` centres it on the whole screen for a failed page.

<Example name="placeholders/Error" />

### Coming soon

<Example name="placeholders/ComingSoon" />

## Usage

```vue
<EmptyPlaceholder title="No projects yet" description="Projects you create show up here.">
  <template #action><Button test-id="new-project">New project</Button></template>
</EmptyPlaceholder>

<ErrorPlaceholder :button-action="refetch" />
```

`icon` takes an icon name; `image` an image URL instead. The [data table](/components/data-table#states) uses these for its empty and error states.

## API

### EmptyPlaceholder

<Props file="placeholders/EmptyPlaceholder.vue" />

### ErrorPlaceholder

<Props file="placeholders/ErrorPlaceholder.vue" />
