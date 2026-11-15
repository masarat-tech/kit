# Libraries

Ports and helpers: table, upload, yup, labels, errors, navigation, query client and more.

10 item(s).

### `lib/api`

::: warning Edit this for your backend
the Axios client reads its base url from the app env
:::

```sh
kit add lib/api --to .
```

- **Files (2):** `lib/api/client.ts`, `lib/api/table.ts`
- **Needs these kit items:** `lib/table`
- **npm packages:** `axios`

### `lib/defineEnv`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/lib/defineEnv`.
:::

```sh
kit add lib/defineEnv --to .
```

- **Files (1):** `lib/defineEnv.ts`
- **Needs these kit items:** none
- **npm packages:** `yup`

### `lib/errors`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/lib/errors`.
:::

```sh
kit add lib/errors --to .
```

- **Files (1):** `lib/errors/flattenErrors.ts`
- **Needs these kit items:** none
- **npm packages:** none

### `lib/labels`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/lib/labels`.
:::

```sh
kit add lib/labels --to .
```

- **Files (1):** `lib/labels.ts`
- **Needs these kit items:** none
- **npm packages:** none

### `lib/navigation`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/lib/navigation`.
:::

```sh
kit add lib/navigation --to .
```

- **Files (1):** `lib/navigation.ts`
- **Needs these kit items:** none
- **npm packages:** none

### `lib/query-client`

```sh
kit add lib/query-client --to .
```

- **Files (1):** `lib/query-client.ts`
- **Needs these kit items:** none
- **npm packages:** `@tanstack/vue-query`

### `lib/table`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/lib/table`.
:::

```sh
kit add lib/table --to .
```

- **Files (6):** `lib/table/config.ts`, `lib/table/derive.ts`, `lib/table/envelopeContract.ts`, `lib/table/index.ts`, `lib/table/mappingContract.ts`, `lib/table/types.ts`
- **Needs these kit items:** none
- **npm packages:** none

### `lib/test-ids`

```sh
kit add lib/test-ids --to .
```

- **Files (1):** `lib/test-ids.ts`
- **Needs these kit items:** none
- **npm packages:** none

### `lib/upload`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/lib/upload`.
:::

```sh
kit add lib/upload --to .
```

- **Files (3):** `lib/upload/config.ts`, `lib/upload/index.ts`, `lib/upload/types.ts`
- **Needs these kit items:** none
- **npm packages:** none

### `lib/yup`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/lib/yup`.
:::

```sh
kit add lib/yup --to .
```

- **Files (5):** `lib/yup/index.ts`, `lib/yup/locale.ts`, `lib/yup/messages.ts`, `lib/yup/methods.ts`, `lib/yup/translate.ts`
- **Needs these kit items:** none
- **npm packages:** `libphonenumber-js`, `yup`
