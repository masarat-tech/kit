---
title: React
---

# React kit

The React kit has the same pieces as the Vue kit, under the same names, copied into your Vite + React 19 project by the same `kit` command:

```sh
pnpm dlx @masarat-tech/kit init --framework react
pnpm dlx @masarat-tech/kit add form/input-text data-table
```

These pages show the code, not live previews (the live previews on the Vue pages run Vue). Each item page is written from the React starter itself, so the props, exports and source are the ones you get.

## Where to start

- **[How to use the pieces](/react/guides/overview)**: the rules the kit gives your AI agent are also the shortest guide for you: forms, tables, uploads, API helpers, styling.
- **Item pages** (sidebar): description, install command, import line, props or exports, what it brings, and the source.

## What differs from Vue

| | Vue | React |
| --- | --- | --- |
| Forms | vee-validate; fields bound by `name` or `v-model` | react-hook-form with yup; fields bound by `name` inside a form, or by `value` and `onValueChange` alone |
| Reusable logic | `composables/` | `hooks/` |
| Events | `@update:model-value`, `@sort`... | callbacks: `onValueChange`, `onSort`... |
| Data fetching | TanStack Vue Query | TanStack Query (React) |
| Router | vue-router | react-router |

Framework-free pieces (`utils/format`, `utils/permissions`, `lib/table`, `lib/yup`, `lib/upload`...) are the same in both and are documented once: [Formatting](/utils/format), [API errors](/utils/api-error), [Permissions](/utils/permissions), [API routes](/utils/route-builder), [Environment variables](/utils/define-env), [Small helpers](/utils/helpers), [Uploads](/lib/upload), [Validation rules](/forms/validation).

The setup, theming, AI agents and CLI pages under **Getting started** apply to both kits.
