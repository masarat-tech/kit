---
title: Page wrapper
---

# Page wrapper

The frame of a page: its title and subtitle, a row for its main buttons, and the content area. Using it on every page keeps headings and spacing the same across the app.

<Example name="page-wrapper/Demo" />

## Installation

<Install item="PageWrapper" />

## Usage

```vue
<PageWrapper title="Customers" subtitle="Everyone who bought from you this year">
  <template #actions>
    <Button test-id="new-customer">New customer</Button>
  </template>
  <Table … />
</PageWrapper>
```

The title is the page's `<h1>`. `fit-height` makes the wrapper fill its parent and lets the content scroll inside (for a full-height table); `transparent` drops the background.

## API

<Props file="PageWrapper.vue" />
