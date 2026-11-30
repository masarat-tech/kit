---
title: Error boundary
---

# Error boundary

Catches an error thrown while its children render, and shows a fallback instead of a broken or blank page. The rest of the page keeps working.

<Example name="error-boundary/Demo" />

## Installation

<Install item="ErrorBoundary" />

## Usage

```vue
<ErrorBoundary>
  <SalesChart />
</ErrorBoundary>
```

Without a `#fallback` slot it shows a full-page [error placeholder](/components/placeholders) (`fallback-title`, `fallback-description`, `retry-label`, `image`), which suits a boundary around a whole route. Around a widget, pass `#fallback`: it gets `error`, `info` and `reset`. `reset` renders the children again; `@reset` lets you clear what broke them.

`log-error` receives every caught error, to send it to your error tracker (Sentry, for example); without it the error goes to the console.

It catches render and lifecycle errors of its children, not errors in event handlers or failed requests (those reach the [query client](/lib/backend#the-query-client) or your `try`/`catch`).

## API

<Props file="ErrorBoundary.vue" />
