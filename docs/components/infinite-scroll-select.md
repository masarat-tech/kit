---
title: Infinite-scroll select
---

# Infinite-scroll select

A select whose options come from your API, a page at a time as the list scrolls, with server-side search. For a list you already have, use [Select](/components/select).

<Example name="infinite-scroll-select/Demo" />

Open it and scroll: the next 10 users load at the end of the list. Type to search on the server.

## Installation

<Install item="form/infinite-scroll-select" />

It fetches through the same [table fetcher](/lib/backend) as the data table, so connect your backend once with `configureTable` and add `VueQueryPlugin` to your app (both on [Connecting your backend](/lib/backend)).

## Usage

```vue
<Field.InfiniteScrollSelect
  name="assigneeId"
  label="Assignee"
  endpoint="/users"
  :query-key="['users', 'options']"
  option-label="name"
  searchable
  test-id="assignee"
/>
```

- `endpoint` is the list URL; the request carries `page`, `limit` (10) and `search` in your backend's names (the [table contract](/lib/backend#a-different-backend)).
- `query-key` is the TanStack Query key the pages are cached under.
- `option-label` is the key to show (`name`); `option-value` the key the field holds (`id` by default), or a function.

## Examples

### Multiple, filtered, while editing

- `initial-filters` sends filters with every page (`filters[status]=active`); `query` adds any other params as they are.
- When editing, the saved values may not be on the first page, so the field could not show their names. Pass those options in `initial-options`.
- `exclude-values` hides options (for example the record being edited).

<Example name="infinite-scroll-select/Multiple" />

The `selected` event gives you the whole option object when the user picks one, for when the form needs more than its id.

### Cursor pagination

For a backend that hands out cursors instead of page numbers, add `pagination-type="cursor"`; where the cursors are in the response is set in the [contract](/lib/backend#a-different-backend).

## API

<Props file="form/infinite-scroll-select/InfiniteScrollSelect.vue" />
