# Components

Vue components and their folders. They are design: you own them after `kit add`.

66 item(s).

### `confirm-dialog`

```sh
kit add confirm-dialog --to .
```

- **Files (1):** `components/confirm-dialog/ConfirmDialog.vue`
- **Needs these kit items:** `icon`, `ui/button`, `ui/dialog`, `utils/index`
- **npm packages:** `vue`

### `CopyText`

```sh
kit add CopyText --to .
```

- **Files (1):** `components/CopyText.vue`
- **Needs these kit items:** `icon`, `utils/clipboard`
- **npm packages:** `vue`

### `data-table`

```sh
kit add data-table --to .
```

- **Files (8):** `components/data-table/InfiniteScrollTable.vue`, `components/data-table/Table.vue`, `components/data-table/TableHead.vue`, `components/data-table/TablePagination.vue`, `components/data-table/TableRow.vue`, `components/data-table/labels.ts`, `components/data-table/useDataTableState.ts`, `components/data-table/useTableRowClick.ts`
- **Needs these kit items:** `icon`, `lib/labels`, `lib/table`, `lib/test-ids`, `placeholders`, `types/api`, `ui/button`, `ui/dropdown-menu`, `ui/pagination`, `ui/skeleton`, `ui/table`, `utils/index`
- **npm packages:** `@tanstack/vue-table`, `@vueuse/core`, `vue`

### `EntityAvatar`

```sh
kit add EntityAvatar --to .
```

- **Files (1):** `components/EntityAvatar.vue`
- **Needs these kit items:** `ui/avatar`
- **npm packages:** none

### `ErrorBoundary`

```sh
kit add ErrorBoundary --to .
```

- **Files (1):** `components/ErrorBoundary.vue`
- **Needs these kit items:** `placeholders`
- **npm packages:** `vue`

### `form-dialog`

```sh
kit add form-dialog --to .
```

- **Files (1):** `components/form-dialog/FormDialog.vue`
- **Needs these kit items:** `ui/button`, `ui/dialog`, `utils/index`
- **npm packages:** `vue`

### `form/checkbox`

```sh
kit add form/checkbox --to .
```

- **Files (3):** `components/form/checkbox/BaseCheckbox.vue`, `components/form/checkbox/Checkbox.vue`, `components/form/checkbox/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `ui/checkbox`, `utils/index`
- **npm packages:** `@vueuse/core`, `class-variance-authority`, `vue`

### `form/checkbox-group`

```sh
kit add form/checkbox-group --to .
```

- **Files (4):** `components/form/checkbox-group/BaseCheckboxGroup.vue`, `components/form/checkbox-group/CheckboxGroup.vue`, `components/form/checkbox-group/index.ts`, `components/form/checkbox-group/types.ts`
- **Needs these kit items:** `form/checkbox`, `form/shared`, `form/types`
- **npm packages:** `@vueuse/core`, `class-variance-authority`, `vue`

### `form/date-picker`

```sh
kit add form/date-picker --to .
```

- **Files (3):** `components/form/date-picker/BaseDatePicker.vue`, `components/form/date-picker/DatePicker.vue`, `components/form/date-picker/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `icon`, `ui/button`, `ui/calendar`, `ui/input`, `ui/popover`, `utils/index`
- **npm packages:** `@internationalized/date`, `@vueuse/core`, `dayjs`, `vue`

### `form/editor`

```sh
kit add form/editor --to .
```

- **Files (9):** `components/form/editor/BaseEditor.vue`, `components/form/editor/Editor.vue`, `components/form/editor/EditorSkeleton.vue`, `components/form/editor/EditorToolbar.vue`, `components/form/editor/editor.css`, `components/form/editor/index.ts`, `components/form/editor/labels.ts`, `components/form/editor/toolbar-items.ts`, `components/form/editor/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `icon`, `lib/labels`, `tooltip`, `ui/button`, `ui/input`, `ui/popover`, `ui/skeleton`, `utils/index`
- **npm packages:** `@tiptap/extension-link`, `@tiptap/extension-placeholder`, `@tiptap/extension-underline`, `@tiptap/starter-kit`, `@tiptap/vue-3`, `vue`

### `form/file-upload`

```sh
kit add form/file-upload --to .
```

- **Files (6):** `components/form/file-upload/BaseFileUpload.vue`, `components/form/file-upload/FileUpload.vue`, `components/form/file-upload/FileUploadItem.vue`, `components/form/file-upload/FileUploadSkeleton.vue`, `components/form/file-upload/labels.ts`, `components/form/file-upload/types.ts`
- **Needs these kit items:** `composables/mediaValue`, `form/shared`, `form/types`, `icon`, `lib/labels`, `types/media`, `ui/button`, `ui/skeleton`, `utils/format`, `utils/index`, `utils/toast`
- **npm packages:** `vue`

### `form/image-upload`

```sh
kit add form/image-upload --to .
```

- **Files (8):** `components/form/image-upload/BaseImageUpload.vue`, `components/form/image-upload/ImageCropperDialog.vue`, `components/form/image-upload/ImageUpload.vue`, `components/form/image-upload/ImageUploadBlock.vue`, `components/form/image-upload/ImageUploadHorizontal.vue`, `components/form/image-upload/ImageUploadSkeleton.vue`, `components/form/image-upload/labels.ts`, `components/form/image-upload/types.ts`
- **Needs these kit items:** `composables/mediaValue`, `form/shared`, `form/types`, `icon`, `lib/labels`, `lib/test-ids`, `types/media`, `ui/button`, `ui/dialog`, `ui/skeleton`, `utils/index`, `utils/toast`
- **npm packages:** `vue`, `vue-advanced-cropper`

### `form/infinite-scroll-select`

```sh
kit add form/infinite-scroll-select --to .
```

- **Files (4):** `components/form/infinite-scroll-select/BaseInfiniteScrollSelect.vue`, `components/form/infinite-scroll-select/InfiniteScrollSelect.vue`, `components/form/infinite-scroll-select/InfiniteScrollSelectSkeleton.vue`, `components/form/infinite-scroll-select/types.ts`
- **Needs these kit items:** `composables/useDataInfiniteScroll`, `form/shared`, `form/types`, `icon`, `infinite-scroll`, `ui/combobox`, `ui/skeleton`
- **npm packages:** `@tanstack/vue-query`, `reka-ui`, `vue`

### `form/input-color`

```sh
kit add form/input-color --to .
```

- **Files (16):** `components/form/input-color/BaseInputColor.vue`, `components/form/input-color/ColorDefaultVariant.vue`, `components/form/input-color/ColorPalettePopover.vue`, `components/form/input-color/ColorPopoverContent.vue`, `components/form/input-color/ColorSwatchVariant.vue`, `components/form/input-color/ColorWheelVariant.vue`, `components/form/input-color/CustomColorPicker.vue`, `components/form/input-color/InputColor.vue`, `components/form/input-color/colorFieldContext.ts`, `components/form/input-color/colorUtils.ts`, `components/form/input-color/constants.ts`, `components/form/input-color/index.ts`, `components/form/input-color/labels.ts`, `components/form/input-color/types.ts`, `components/form/input-color/useColorField.ts`, `components/form/input-color/useInPageEyeDropper.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `icon`, `lib/labels`, `ui/input`, `ui/popover`, `utils/clipboard`, `utils/index`
- **npm packages:** `@vueuse/core`, `vue`

### `form/input-number`

```sh
kit add form/input-number --to .
```

- **Files (3):** `components/form/input-number/BaseInputNumber.vue`, `components/form/input-number/InputNumber.vue`, `components/form/input-number/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `icon`, `ui/number-field`, `utils/index`
- **npm packages:** `@vueuse/core`, `vue`

### `form/input-otp`

```sh
kit add form/input-otp --to .
```

- **Files (3):** `components/form/input-otp/BaseInputOtp.vue`, `components/form/input-otp/InputOtp.vue`, `components/form/input-otp/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `ui/input-otp`
- **npm packages:** `@vueuse/core`, `vue`, `vue-input-otp`

### `form/input-password`

```sh
kit add form/input-password --to .
```

- **Files (3):** `components/form/input-password/BaseInputPassword.vue`, `components/form/input-password/InputPassword.vue`, `components/form/input-password/types.ts`
- **Needs these kit items:** `form/input-text`, `form/shared`, `form/types`, `icon`
- **npm packages:** `@vueuse/core`, `vue`

### `form/input-text`

```sh
kit add form/input-text --to .
```

- **Files (3):** `components/form/input-text/BaseInputText.vue`, `components/form/input-text/InputText.vue`, `components/form/input-text/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `icon`, `ui/input`, `utils/index`
- **npm packages:** `@vueuse/core`, `vue`

### `form/multi-step-form`

```sh
kit add form/multi-step-form --to .
```

- **Files (4):** `components/form/multi-step-form/MultiStepForm.vue`, `components/form/multi-step-form/StepIndicator.vue`, `components/form/multi-step-form/index.ts`, `components/form/multi-step-form/types.ts`
- **Needs these kit items:** `composables/useMultiStepForm`, `icon`, `lib/labels`, `ui/button`, `utils/index`
- **npm packages:** `vee-validate`, `vue`, `yup`

### `form/phone`

```sh
kit add form/phone --to .
```

- **Files (4):** `components/form/phone/BasePhoneInput.vue`, `components/form/phone/PhoneInput.vue`, `components/form/phone/labels.ts`, `components/form/phone/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `icon`, `lib/labels`, `ui/input`, `ui/popover`, `utils/countries`, `utils/index`
- **npm packages:** `libphonenumber-js`, `vue`

### `form/radio`

```sh
kit add form/radio --to .
```

- **Files (3):** `components/form/radio/BaseRadio.vue`, `components/form/radio/Radio.vue`, `components/form/radio/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `ui/radio-group`, `utils/index`
- **npm packages:** `@vueuse/core`, `vue`

### `form/radio-group`

```sh
kit add form/radio-group --to .
```

- **Files (4):** `components/form/radio-group/BaseRadioGroup.vue`, `components/form/radio-group/RadioGroup.vue`, `components/form/radio-group/index.ts`, `components/form/radio-group/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `ui/radio-group`, `utils/index`
- **npm packages:** `@vueuse/core`, `class-variance-authority`, `vue`

### `form/select`

```sh
kit add form/select --to .
```

- **Files (2):** `components/form/select/Select.vue`, `components/form/select/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `ui/combobox`
- **npm packages:** `reka-ui`, `vue`

### `form/shared`

```sh
kit add form/shared --to .
```

- **Files (11):** `components/form/shared/FieldShell.vue`, `components/form/shared/allowedTypesLabel.ts`, `components/form/shared/fileTypes.ts`, `components/form/shared/fileValidation.ts`, `components/form/shared/index.ts`, `components/form/shared/mediaDisplay.ts`, `components/form/shared/types.ts`, `components/form/shared/useBaseSlots.ts`, `components/form/shared/useFieldId.ts`, `components/form/shared/useFieldModel.ts`, `components/form/shared/useObjectUrls.ts`
- **Needs these kit items:** `form/types`, `lib/labels`, `types/media`, `ui/form`, `ui/label`, `utils/index`
- **npm packages:** `@vueuse/core`, `vue`

### `form/switch`

```sh
kit add form/switch --to .
```

- **Files (3):** `components/form/switch/BaseSwitch.vue`, `components/form/switch/Switch.vue`, `components/form/switch/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `ui/switch`, `utils/index`
- **npm packages:** `@vueuse/core`, `class-variance-authority`, `vue`

### `form/tags-input`

```sh
kit add form/tags-input --to .
```

- **Files (3):** `components/form/tags-input/BaseTagsInput.vue`, `components/form/tags-input/TagsInput.vue`, `components/form/tags-input/types.ts`
- **Needs these kit items:** `form/shared`, `form/types`, `ui/tags-input`
- **npm packages:** `@vueuse/core`, `vue`

### `form/textarea`

```sh
kit add form/textarea --to .
```

- **Files (3):** `components/form/textarea/TextAreaWithMedia.vue`, `components/form/textarea/Textarea.vue`, `components/form/textarea/types.ts`
- **Needs these kit items:** `composables/mediaValue`, `form/file-upload`, `form/shared`, `form/types`, `icon`, `lib/labels`, `tooltip`, `types/media`, `ui/button`, `ui/textarea`, `utils/format`, `utils/index`, `utils/toast`
- **npm packages:** `vee-validate`, `vue`

### `form/types`

```sh
kit add form/types --to .
```

- **Files (1):** `components/form/types.ts`
- **Needs these kit items:** none
- **npm packages:** `vue`

### `icon`

```sh
kit add icon --to .
```

- **Files (2):** `components/icon/Icon.vue`, `components/icon/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `class-variance-authority`, `vue`

### `image`

```sh
kit add image --to .
```

- **Files (2):** `components/image/Image.vue`, `components/image/placeholder.ts`
- **Needs these kit items:** `composables/useDarkTheme`
- **npm packages:** `vue`

### `infinite-scroll`

```sh
kit add infinite-scroll --to .
```

- **Files (1):** `components/infinite-scroll/InfiniteScroll.vue`
- **Needs these kit items:** `composables/useVirtualScroll`, `icon`, `utils/index`
- **npm packages:** `@vueuse/core`, `vue`

### `PageWrapper`

```sh
kit add PageWrapper --to .
```

- **Files (1):** `components/PageWrapper.vue`
- **Needs these kit items:** none
- **npm packages:** none

### `placeholders`

```sh
kit add placeholders --to .
```

- **Files (3):** `components/placeholders/ComingSoonPlaceholder.vue`, `components/placeholders/EmptyPlaceholder.vue`, `components/placeholders/ErrorPlaceholder.vue`
- **Needs these kit items:** `icon`, `image`, `lib/test-ids`, `ui/button`, `utils/index`
- **npm packages:** `vue`

### `StatusBadge`

```sh
kit add StatusBadge --to .
```

- **Files (1):** `components/StatusBadge.vue`
- **Needs these kit items:** none
- **npm packages:** none

### `Tabs`

```sh
kit add Tabs --to .
```

- **Files (1):** `components/Tabs.vue`
- **Needs these kit items:** none
- **npm packages:** `vue`, `vue-router`

### `tooltip`

```sh
kit add tooltip --to .
```

- **Files (1):** `components/tooltip/Tooltip.vue`
- **Needs these kit items:** `ui/tooltip`
- **npm packages:** none

### `ui/accordion`

```sh
kit add ui/accordion --to .
```

- **Files (5):** `components/ui/accordion/Accordion.vue`, `components/ui/accordion/AccordionContent.vue`, `components/ui/accordion/AccordionItem.vue`, `components/ui/accordion/AccordionTrigger.vue`, `components/ui/accordion/index.ts`
- **Needs these kit items:** `icon`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/avatar`

```sh
kit add ui/avatar --to .
```

- **Files (4):** `components/ui/avatar/Avatar.vue`, `components/ui/avatar/AvatarFallback.vue`, `components/ui/avatar/AvatarImage.vue`, `components/ui/avatar/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/button`

```sh
kit add ui/button --to .
```

- **Files (2):** `components/ui/button/Button.vue`, `components/ui/button/index.ts`
- **Needs these kit items:** `icon`, `utils/index`
- **npm packages:** `class-variance-authority`, `reka-ui`, `vue`

### `ui/calendar`

```sh
kit add ui/calendar --to .
```

- **Files (13):** `components/ui/calendar/Calendar.vue`, `components/ui/calendar/CalendarCell.vue`, `components/ui/calendar/CalendarCellTrigger.vue`, `components/ui/calendar/CalendarGrid.vue`, `components/ui/calendar/CalendarGridBody.vue`, `components/ui/calendar/CalendarGridHead.vue`, `components/ui/calendar/CalendarGridRow.vue`, `components/ui/calendar/CalendarHeadCell.vue`, `components/ui/calendar/CalendarHeader.vue`, `components/ui/calendar/CalendarHeading.vue`, `components/ui/calendar/CalendarNextButton.vue`, `components/ui/calendar/CalendarPrevButton.vue`, `components/ui/calendar/index.ts`
- **Needs these kit items:** `icon`, `ui/button`, `ui/native-select`, `utils/index`
- **npm packages:** `@internationalized/date`, `@vueuse/core`, `reka-ui`, `vue`

### `ui/card`

```sh
kit add ui/card --to .
```

- **Files (8):** `components/ui/card/Card.vue`, `components/ui/card/CardAction.vue`, `components/ui/card/CardContent.vue`, `components/ui/card/CardDescription.vue`, `components/ui/card/CardFooter.vue`, `components/ui/card/CardHeader.vue`, `components/ui/card/CardTitle.vue`, `components/ui/card/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `vue`

### `ui/chart`

```sh
kit add ui/chart --to .
```

- **Files (11):** `components/ui/chart/ChartContainer.vue`, `components/ui/chart/ChartCrosshair.vue`, `components/ui/chart/ChartLegend.vue`, `components/ui/chart/ChartLegendContent.vue`, `components/ui/chart/ChartSingleTooltip.vue`, `components/ui/chart/ChartStyle.vue`, `components/ui/chart/ChartTooltip.vue`, `components/ui/chart/ChartTooltipContent.vue`, `components/ui/chart/index.ts`, `components/ui/chart/interface.ts`, `components/ui/chart/utils.ts`
- **Needs these kit items:** `ui/button`, `utils/index`
- **npm packages:** `@unovis/ts`, `@unovis/vue`, `@vueuse/core`, `reka-ui`, `vue`

### `ui/chart-area`

```sh
kit add ui/chart-area --to .
```

- **Files (2):** `components/ui/chart-area/AreaChart.vue`, `components/ui/chart-area/index.ts`
- **Needs these kit items:** `ui/chart`, `utils/index`
- **npm packages:** `@unovis/ts`, `@unovis/vue`, `@vueuse/core`, `reka-ui`, `vue`

### `ui/chart-bar`

```sh
kit add ui/chart-bar --to .
```

- **Files (2):** `components/ui/chart-bar/BarChart.vue`, `components/ui/chart-bar/index.ts`
- **Needs these kit items:** `ui/chart`, `utils/index`
- **npm packages:** `@unovis/ts`, `@unovis/vue`, `@vueuse/core`, `vue`

### `ui/chart-donut`

```sh
kit add ui/chart-donut --to .
```

- **Files (2):** `components/ui/chart-donut/DonutChart.vue`, `components/ui/chart-donut/index.ts`
- **Needs these kit items:** `ui/chart`, `utils/index`
- **npm packages:** `@unovis/ts`, `@unovis/vue`, `@vueuse/core`, `vue`

### `ui/chart-line`

```sh
kit add ui/chart-line --to .
```

- **Files (2):** `components/ui/chart-line/LineChart.vue`, `components/ui/chart-line/index.ts`
- **Needs these kit items:** `ui/chart`, `utils/index`
- **npm packages:** `@unovis/ts`, `@unovis/vue`, `@vueuse/core`, `vue`

### `ui/checkbox`

```sh
kit add ui/checkbox --to .
```

- **Files (2):** `components/ui/checkbox/Checkbox.vue`, `components/ui/checkbox/index.ts`
- **Needs these kit items:** `icon`, `utils/index`
- **npm packages:** `@vueuse/core`, `class-variance-authority`, `reka-ui`, `vue`

### `ui/combobox`

```sh
kit add ui/combobox --to .
```

- **Files (15):** `components/ui/combobox/Combobox.vue`, `components/ui/combobox/ComboboxAnchor.vue`, `components/ui/combobox/ComboboxCancel.vue`, `components/ui/combobox/ComboboxContent.vue`, `components/ui/combobox/ComboboxEmpty.vue`, `components/ui/combobox/ComboboxInput.vue`, `components/ui/combobox/ComboboxItem.vue`, `components/ui/combobox/ComboboxItemIndicator.vue`, `components/ui/combobox/ComboboxPortal.vue`, `components/ui/combobox/ComboboxRoot.vue`, `components/ui/combobox/ComboboxTrigger.vue`, `components/ui/combobox/ComboboxViewport.vue`, `components/ui/combobox/comboboxStyles.ts`, `components/ui/combobox/index.ts`, `components/ui/combobox/useComboboxSelection.ts`
- **Needs these kit items:** `icon`, `lib/labels`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/dialog`

```sh
kit add ui/dialog --to .
```

- **Files (12):** `components/ui/dialog/Dialog.vue`, `components/ui/dialog/DialogClose.vue`, `components/ui/dialog/DialogContent.vue`, `components/ui/dialog/DialogDescription.vue`, `components/ui/dialog/DialogFooter.vue`, `components/ui/dialog/DialogHeader.vue`, `components/ui/dialog/DialogOverlay.vue`, `components/ui/dialog/DialogRoot.vue`, `components/ui/dialog/DialogScrollContent.vue`, `components/ui/dialog/DialogTitle.vue`, `components/ui/dialog/DialogTrigger.vue`, `components/ui/dialog/index.ts`
- **Needs these kit items:** `icon`, `ui/button`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/dropdown-menu`

```sh
kit add ui/dropdown-menu --to .
```

- **Files (15):** `components/ui/dropdown-menu/DropdownMenu.vue`, `components/ui/dropdown-menu/DropdownMenuCheckboxItem.vue`, `components/ui/dropdown-menu/DropdownMenuContent.vue`, `components/ui/dropdown-menu/DropdownMenuGroup.vue`, `components/ui/dropdown-menu/DropdownMenuItem.vue`, `components/ui/dropdown-menu/DropdownMenuLabel.vue`, `components/ui/dropdown-menu/DropdownMenuRadioGroup.vue`, `components/ui/dropdown-menu/DropdownMenuRadioItem.vue`, `components/ui/dropdown-menu/DropdownMenuSeparator.vue`, `components/ui/dropdown-menu/DropdownMenuShortcut.vue`, `components/ui/dropdown-menu/DropdownMenuSub.vue`, `components/ui/dropdown-menu/DropdownMenuSubContent.vue`, `components/ui/dropdown-menu/DropdownMenuSubTrigger.vue`, `components/ui/dropdown-menu/DropdownMenuTrigger.vue`, `components/ui/dropdown-menu/index.ts`
- **Needs these kit items:** `icon`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/form`

```sh
kit add ui/form --to .
```

- **Files (8):** `components/ui/form/FormControl.vue`, `components/ui/form/FormDescription.vue`, `components/ui/form/FormItem.vue`, `components/ui/form/FormLabel.vue`, `components/ui/form/FormMessage.vue`, `components/ui/form/index.ts`, `components/ui/form/injectionKeys.ts`, `components/ui/form/useFormField.ts`
- **Needs these kit items:** `ui/label`, `utils/index`
- **npm packages:** `reka-ui`, `vee-validate`, `vue`

### `ui/input`

```sh
kit add ui/input --to .
```

- **Files (2):** `components/ui/input/Input.vue`, `components/ui/input/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@vueuse/core`, `class-variance-authority`, `vue`

### `ui/input-otp`

```sh
kit add ui/input-otp --to .
```

- **Files (5):** `components/ui/input-otp/InputOTP.vue`, `components/ui/input-otp/InputOTPGroup.vue`, `components/ui/input-otp/InputOTPSeparator.vue`, `components/ui/input-otp/InputOTPSlot.vue`, `components/ui/input-otp/index.ts`
- **Needs these kit items:** `icon`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`, `vue-input-otp`

### `ui/label`

```sh
kit add ui/label --to .
```

- **Files (2):** `components/ui/label/Label.vue`, `components/ui/label/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/native-select`

```sh
kit add ui/native-select --to .
```

- **Files (4):** `components/ui/native-select/NativeSelect.vue`, `components/ui/native-select/NativeSelectOptGroup.vue`, `components/ui/native-select/NativeSelectOption.vue`, `components/ui/native-select/index.ts`
- **Needs these kit items:** `icon`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/number-field`

```sh
kit add ui/number-field --to .
```

- **Files (6):** `components/ui/number-field/NumberField.vue`, `components/ui/number-field/NumberFieldContent.vue`, `components/ui/number-field/NumberFieldDecrement.vue`, `components/ui/number-field/NumberFieldIncrement.vue`, `components/ui/number-field/NumberFieldInput.vue`, `components/ui/number-field/index.ts`
- **Needs these kit items:** `icon`, `ui/input`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/pagination`

```sh
kit add ui/pagination --to .
```

- **Files (9):** `components/ui/pagination/Pagination.vue`, `components/ui/pagination/PaginationContent.vue`, `components/ui/pagination/PaginationEllipsis.vue`, `components/ui/pagination/PaginationFirst.vue`, `components/ui/pagination/PaginationItem.vue`, `components/ui/pagination/PaginationLast.vue`, `components/ui/pagination/PaginationNext.vue`, `components/ui/pagination/PaginationPrevious.vue`, `components/ui/pagination/index.ts`
- **Needs these kit items:** `icon`, `ui/button`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/popover`

```sh
kit add ui/popover --to .
```

- **Files (6):** `components/ui/popover/Popover.vue`, `components/ui/popover/PopoverAnchor.vue`, `components/ui/popover/PopoverContent.vue`, `components/ui/popover/PopoverRoot.vue`, `components/ui/popover/PopoverTrigger.vue`, `components/ui/popover/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/radio-group`

```sh
kit add ui/radio-group --to .
```

- **Files (3):** `components/ui/radio-group/RadioGroup.vue`, `components/ui/radio-group/RadioGroupItem.vue`, `components/ui/radio-group/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/skeleton`

```sh
kit add ui/skeleton --to .
```

- **Files (2):** `components/ui/skeleton/Skeleton.vue`, `components/ui/skeleton/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `vue`

### `ui/sonner`

```sh
kit add ui/sonner --to .
```

- **Files (3):** `components/ui/sonner/CustomToast.vue`, `components/ui/sonner/Sonner.vue`, `components/ui/sonner/index.ts`
- **Needs these kit items:** `icon`, `lib/test-ids`
- **npm packages:** `vue`, `vue-sonner`

### `ui/switch`

```sh
kit add ui/switch --to .
```

- **Files (2):** `components/ui/switch/Switch.vue`, `components/ui/switch/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@vueuse/core`, `class-variance-authority`, `reka-ui`, `vue`

### `ui/table`

```sh
kit add ui/table --to .
```

- **Files (11):** `components/ui/table/Table.vue`, `components/ui/table/TableBody.vue`, `components/ui/table/TableCaption.vue`, `components/ui/table/TableCell.vue`, `components/ui/table/TableEmpty.vue`, `components/ui/table/TableFooter.vue`, `components/ui/table/TableHead.vue`, `components/ui/table/TableHeader.vue`, `components/ui/table/TableRow.vue`, `components/ui/table/index.ts`, `components/ui/table/utils.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@tanstack/vue-table`, `@vueuse/core`, `vue`

### `ui/tags-input`

```sh
kit add ui/tags-input --to .
```

- **Files (6):** `components/ui/tags-input/TagsInput.vue`, `components/ui/tags-input/TagsInputInput.vue`, `components/ui/tags-input/TagsInputItem.vue`, `components/ui/tags-input/TagsInputItemDelete.vue`, `components/ui/tags-input/TagsInputItemText.vue`, `components/ui/tags-input/index.ts`
- **Needs these kit items:** `icon`, `ui/input`, `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`

### `ui/textarea`

```sh
kit add ui/textarea --to .
```

- **Files (2):** `components/ui/textarea/Textarea.vue`, `components/ui/textarea/index.ts`
- **Needs these kit items:** `ui/input`, `utils/index`
- **npm packages:** `@vueuse/core`, `vue`

### `ui/tooltip`

```sh
kit add ui/tooltip --to .
```

- **Files (5):** `components/ui/tooltip/Tooltip.vue`, `components/ui/tooltip/TooltipContent.vue`, `components/ui/tooltip/TooltipProvider.vue`, `components/ui/tooltip/TooltipTrigger.vue`, `components/ui/tooltip/index.ts`
- **Needs these kit items:** `utils/index`
- **npm packages:** `@vueuse/core`, `reka-ui`, `vue`
