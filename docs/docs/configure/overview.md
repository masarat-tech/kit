# Configure once

Kit logic never assumes your backend. You fill in a few **ports** at startup, in one place. The demo projects do it in a single `setupApp` function, called from `main.ts`.

```ts
// src/setup.ts
configureTable({ contract: tableContract, fetcher: tableFetcher });
setApiErrorReader(myErrorReader);
configureUpload({ uploader });
setNotifier(createSonnerNotifier());
setFormatDefaults({ locale: 'en-US', currency: 'EGP' });
setupYupLocale(translate);
```

## Checklist

| You use | Configure | Page |
| --- | --- | --- |
| `data-table`, `useDataTable` | `configureTable` | [Tables](./tables) |
| `useFormMedia`, `Field.ImageUpload`, `Field.FileUpload` | `configureUpload` and `UploadContext` | [Uploads](./uploads) |
| Any form or mutation that shows server errors | `setApiErrorReader` | [API errors](./errors) |
| Any formatter | `setFormatDefaults`, `configureFormatReactivity` | [Formatting](./formatting) |
| Yup schemas | `setupYupLocale` | [Validation](./validation) |
| Toasts | `setNotifier` | [Toasts](./toasts) |
| Roles and permissions | nothing: it is app code | [Permissions](./permissions) |

## If you forget

Ports fail loudly where it matters: a table with no contract throws a clear message naming `configureTable`, an upload with no uploader throws `No uploader. Call configureUpload...`. A missing notifier warns once and drops messages.

## Testing

Call the same setup in your test setup file, so specs run against the same wiring. Each port has a `reset...` function for tests that need a clean state.
