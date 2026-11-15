# Introduction

The Starter Kit is a set of shared building blocks for Vue projects at Masarat: UI components, form fields, a data table, upload and formatting helpers, validation, and the glue that connects them to a backend.

It is **not** a framework and **not** a component library you install and import from `node_modules`. You run a command, and the files you asked for appear inside your project's `src/` folder. From that moment they are your code.

## What problem it solves

Every project started from a copy of the starter, then drifted. Fixing a bug in one project meant copying the fix by hand into the others. The kit makes the shared parts explicit:

- **One source of truth.** The `vue-starter-project` starter is the only place the shared code is written.
- **Each project keeps its own choices.** Another HTTP client, another API shape, another router, another way to upload files: you configure a few ports once instead of editing kit files.
- **You only take what you use.** `kit add ui/button` installs a button and what it needs, nothing else.

## Two kinds of things

| | Copied into your project | Installed from npm |
| --- | --- | --- |
| What | Components, composables, templates | Framework-free logic |
| Where | `src/components/...`, `src/composables/...` | `node_modules/@masarat-tech/kit-core` |
| Can you edit it? | Yes, freely | No, configure it |
| Updates | `kit add` again, you decide per file | Bump the version |

The next page, [How it works](./how-it-works), explains why the line is drawn there.

## What you need

- Node.js 20 or newer and pnpm.
- A Vue 3 project built with Vite and TypeScript.
- Tailwind CSS v4 (the kit's components use its tokens). `kit init` sets this up.

## Where to go next

1. [Quick start](./quick-start): create a project and add your first components.
2. [Configure once](/configure/overview): tell the kit about your backend.
3. [CLI commands](/reference/cli): every command and flag.
