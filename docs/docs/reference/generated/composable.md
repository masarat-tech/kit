# Composables

Vue bindings around the framework-free logic. Copied into your project.

14 item(s).

### `composables/mediaValue`

::: tip Ships in `@masarat-tech/kit-core`
In a project that depends on the core package this item is not copied; import it from `@masarat-tech/kit-core/composables/mediaValue`.
:::

```sh
kit add composables/mediaValue --to .
```

- **Files (1):** `composables/mediaValue.ts`
- **Needs these kit items:** none
- **npm packages:** none

### `composables/multiStepFormPersistence`

```sh
kit add composables/multiStepFormPersistence --to .
```

- **Files (1):** `composables/multiStepFormPersistence.ts`
- **Needs these kit items:** `composables/mediaValue`, `form/multi-step-form`
- **npm packages:** `vee-validate`, `vue`

### `composables/types`

```sh
kit add composables/types --to .
```

- **Files (1):** `composables/types.ts`
- **Needs these kit items:** `lib/table`, `types/api`
- **npm packages:** `@tanstack/vue-query`, `vue`

### `composables/useDarkTheme`

```sh
kit add composables/useDarkTheme --to .
```

- **Files (1):** `composables/useDarkTheme.ts`
- **Needs these kit items:** `constants/theme`
- **npm packages:** `@vueuse/core`, `vue`

### `composables/useDataInfiniteScroll`

```sh
kit add composables/useDataInfiniteScroll --to .
```

- **Files (1):** `composables/useDataInfiniteScroll.ts`
- **Needs these kit items:** `composables/types`, `composables/useTableController`, `composables/useTableState`, `lib/table`, `types/api`
- **npm packages:** `@tanstack/vue-query`, `vue`

### `composables/useDataTable`

```sh
kit add composables/useDataTable --to .
```

- **Files (1):** `composables/useDataTable.ts`
- **Needs these kit items:** `composables/types`, `composables/useTableController`, `composables/useTableState`, `lib/table`, `types/api`
- **npm packages:** `@tanstack/vue-query`, `vue`

### `composables/useDialog`

```sh
kit add composables/useDialog --to .
```

- **Files (1):** `composables/useDialog.ts`
- **Needs these kit items:** none
- **npm packages:** `vue`

### `composables/useFormMedia`

```sh
kit add composables/useFormMedia --to .
```

- **Files (1):** `composables/useFormMedia.ts`
- **Needs these kit items:** `composables/mediaValue`, `composables/useUploadImage`, `types/media`
- **npm packages:** `vue`

### `composables/useMultiStepForm`

```sh
kit add composables/useMultiStepForm --to .
```

- **Files (1):** `composables/useMultiStepForm.ts`
- **Needs these kit items:** `composables/multiStepFormPersistence`, `form/multi-step-form`, `utils/apiError`
- **npm packages:** `@vee-validate/yup`, `vee-validate`, `vue`, `yup`

### `composables/useNetwork`

```sh
kit add composables/useNetwork --to .
```

- **Files (1):** `composables/useNetwork.ts`
- **Needs these kit items:** none
- **npm packages:** `vue`

### `composables/useTableController`

```sh
kit add composables/useTableController --to .
```

- **Files (1):** `composables/useTableController.ts`
- **Needs these kit items:** `composables/types`, `lib/table`
- **npm packages:** `vue`

### `composables/useTableState`

```sh
kit add composables/useTableState --to .
```

- **Files (1):** `composables/useTableState.ts`
- **Needs these kit items:** `composables/types`, `lib/table`
- **npm packages:** `@vueuse/core`, `vue`

### `composables/useUploadImage`

```sh
kit add composables/useUploadImage --to .
```

- **Files (1):** `composables/useUploadImage.ts`
- **Needs these kit items:** `lib/upload`, `utils/apiError`, `utils/toast`
- **npm packages:** `@tanstack/vue-query`

### `composables/useVirtualScroll`

```sh
kit add composables/useVirtualScroll --to .
```

- **Files (1):** `composables/useVirtualScroll.ts`
- **Needs these kit items:** none
- **npm packages:** `vue`
