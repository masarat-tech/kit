---
title: Page wrapper
---

# Page wrapper

The frame of a page: its title and subtitle, a row for its main buttons, and the content area. Using it on every page keeps headings and spacing the same across the app.

<Example name="page-wrapper/Demo" />

## Installation

<Install item="PageWrapper" />

## Usage

<!--vue-->
```vue
<PageWrapper title="Customers" subtitle="Everyone who bought from you this year">
  <template #actions>
    <Button test-id="new-customer">New customer</Button>
  </template>
  <Table … />
</PageWrapper>
```
<!--/vue-->
<!--react-->
```tsx
<PageWrapper
  title="Customers"
  subtitle="Everyone who bought from you this year"
  actions={<Button testId="new-customer">New customer</Button>}
>
  <Table … />
</PageWrapper>
```
<!--/react-->

The title is the page's `<h1>`. `[[vue:fit-height|react:fitHeight]]` makes the wrapper fill its parent and lets the content scroll inside (for a full-height table); `transparent` drops the background.

## API

<!--vue-->
<Props file="PageWrapper.vue" />
<!--/vue-->
<!--react-->
<Props item="PageWrapper" />
<!--/react-->
