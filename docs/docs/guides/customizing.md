# Make it yours

Everything the kit copies is yours. After `kit add` you can edit any file; the kit will not overwrite it.

## What to edit and what to configure

| You want to change | Do this |
| --- | --- |
| Colors, radius, fonts | Edit `src/css/` tokens |
| How a component looks | Edit its file under `src/components/` |
| Which backend a table calls | [`configureTable`](/configure/tables) |
| How files upload | [`configureUpload`](/configure/uploads) |
| Server error shape | [`setApiErrorReader`](/configure/errors) |
| The look of toasts | [Toasts](/configure/toasts) |
| Default locale or currency | [`setFormatDefaults`](/configure/formatting) |

## Starter bindings

Some items are starter bindings: they are a working example tied to the starter's backend, and you are meant to replace them. `kit list` marks them with `*`, and `kit add` tells you when it installed one. Today that is the Axios client in `lib/api`.

## Files the kit never ships

Stores, router, locales, the permissions code, interceptors and endpoint lists are application code. See [Permissions](/configure/permissions) and the [repository map](/maintainers/repo-map).

## Package mode

If you use `@masarat-tech/kit-core`, you cannot edit its files. Everything you would edit is a port; see [Configure once](/configure/overview).
