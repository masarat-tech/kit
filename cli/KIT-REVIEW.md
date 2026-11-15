# Kit review

Generated 2026-11-12 from `registry.json` (source: `vue-starter-project/src`). Regenerate with `node bin/kit.mjs review`.

**109 items, 364 files, 19,458 lines (16,272 code lines).** composable 14, component 66, constants 1, tokens 5, lib 10, types 2, ambient 1, util 10.

How to use: read the folder tree first (section 1), then go item by item (section 3) and write your edits in the Notes column or under the item. Section 2 lists what the tool already flags. `*` = starter binding (edit for your backend), `A` = ambient typings (installed with any component).

## 1. Folder tree

Every file the kit can install, as it lands under `src/`. Numbers are lines. `[item]` is the unit it installs with.

```text
├── components/  (299)
│   ├── confirm-dialog/  (1)
│   │   └── ConfirmDialog.vue  140  [confirm-dialog]
│   ├── data-table/  (8)
│   │   ├── InfiniteScrollTable.vue  186  [data-table]
│   │   ├── labels.ts  36  [data-table]
│   │   ├── Table.vue  138  [data-table]
│   │   ├── TableHead.vue  55  [data-table]
│   │   ├── TablePagination.vue  151  [data-table]
│   │   ├── TableRow.vue  27  [data-table]
│   │   ├── useDataTableState.ts  49  [data-table]
│   │   └── useTableRowClick.ts  23  [data-table]
│   ├── form/  (103)
│   │   ├── checkbox/  (3)
│   │   │   ├── BaseCheckbox.vue  87  [form/checkbox]
│   │   │   ├── Checkbox.vue  58  [form/checkbox]
│   │   │   └── types.ts  20  [form/checkbox]
│   │   ├── checkbox-group/  (4)
│   │   │   ├── BaseCheckboxGroup.vue  72  [form/checkbox-group]
│   │   │   ├── CheckboxGroup.vue  59  [form/checkbox-group]
│   │   │   ├── index.ts  22  [form/checkbox-group]
│   │   │   └── types.ts  24  [form/checkbox-group]
│   │   ├── date-picker/  (3)
│   │   │   ├── BaseDatePicker.vue  113  [form/date-picker]
│   │   │   ├── DatePicker.vue  58  [form/date-picker]
│   │   │   └── types.ts  16  [form/date-picker]
│   │   ├── editor/  (9)
│   │   │   ├── BaseEditor.vue  128  [form/editor]
│   │   │   ├── editor.css  113  [form/editor]
│   │   │   ├── Editor.vue  69  [form/editor]
│   │   │   ├── EditorSkeleton.vue  22  [form/editor]
│   │   │   ├── EditorToolbar.vue  192  [form/editor]
│   │   │   ├── index.ts  3  [form/editor]
│   │   │   ├── labels.ts  48  [form/editor]
│   │   │   ├── toolbar-items.ts  130  [form/editor]
│   │   │   └── types.ts  20  [form/editor]
│   │   ├── file-upload/  (6)
│   │   │   ├── BaseFileUpload.vue  265  [form/file-upload]
│   │   │   ├── FileUpload.vue  69  [form/file-upload]
│   │   │   ├── FileUploadItem.vue  64  [form/file-upload]
│   │   │   ├── FileUploadSkeleton.vue  11  [form/file-upload]
│   │   │   ├── labels.ts  32  [form/file-upload]
│   │   │   └── types.ts  24  [form/file-upload]
│   │   ├── image-upload/  (8)
│   │   │   ├── BaseImageUpload.vue  295  [form/image-upload]
│   │   │   ├── ImageCropperDialog.vue  116  [form/image-upload]
│   │   │   ├── ImageUpload.vue  66  [form/image-upload]
│   │   │   ├── ImageUploadBlock.vue  93  [form/image-upload]
│   │   │   ├── ImageUploadHorizontal.vue  99  [form/image-upload]
│   │   │   ├── ImageUploadSkeleton.vue  15  [form/image-upload]
│   │   │   ├── labels.ts  31  [form/image-upload]
│   │   │   └── types.ts  22  [form/image-upload]
│   │   ├── infinite-scroll-select/  (4)
│   │   │   ├── BaseInfiniteScrollSelect.vue  174  [form/infinite-scroll-select]
│   │   │   ├── InfiniteScrollSelect.vue  104  [form/infinite-scroll-select]
│   │   │   ├── InfiniteScrollSelectSkeleton.vue  11  [form/infinite-scroll-select]
│   │   │   └── types.ts  49  [form/infinite-scroll-select]
│   │   ├── input-color/  (16)
│   │   │   ├── BaseInputColor.vue  287  [form/input-color]
│   │   │   ├── ColorDefaultVariant.vue  176  [form/input-color]
│   │   │   ├── colorFieldContext.ts  63  [form/input-color]
│   │   │   ├── ColorPalettePopover.vue  48  [form/input-color]
│   │   │   ├── ColorPopoverContent.vue  136  [form/input-color]
│   │   │   ├── ColorSwatchVariant.vue  91  [form/input-color]
│   │   │   ├── colorUtils.ts  120  [form/input-color]
│   │   │   ├── ColorWheelVariant.vue  115  [form/input-color]
│   │   │   ├── constants.ts  22  [form/input-color]
│   │   │   ├── CustomColorPicker.vue  288  [form/input-color]
│   │   │   ├── index.ts  5  [form/input-color]
│   │   │   ├── InputColor.vue  96  [form/input-color]
│   │   │   ├── labels.ts  54  [form/input-color]
│   │   │   ├── types.ts  35  [form/input-color]
│   │   │   ├── useColorField.ts  122  [form/input-color]
│   │   │   └── useInPageEyeDropper.ts  137  [form/input-color]
│   │   ├── input-number/  (3)
│   │   │   ├── BaseInputNumber.vue  148  [form/input-number]
│   │   │   ├── InputNumber.vue  73  [form/input-number]
│   │   │   └── types.ts  19  [form/input-number]
│   │   ├── input-otp/  (3)
│   │   │   ├── BaseInputOtp.vue  69  [form/input-otp]
│   │   │   ├── InputOtp.vue  56  [form/input-otp]
│   │   │   └── types.ts  12  [form/input-otp]
│   │   ├── input-password/  (3)
│   │   │   ├── BaseInputPassword.vue  51  [form/input-password]
│   │   │   ├── InputPassword.vue  54  [form/input-password]
│   │   │   └── types.ts  11  [form/input-password]
│   │   ├── input-text/  (3)
│   │   │   ├── BaseInputText.vue  87  [form/input-text]
│   │   │   ├── InputText.vue  61  [form/input-text]
│   │   │   └── types.ts  13  [form/input-text]
│   │   ├── multi-step-form/  (4)
│   │   │   ├── index.ts  10  [form/multi-step-form]
│   │   │   ├── MultiStepForm.vue  200  [form/multi-step-form]
│   │   │   ├── StepIndicator.vue  111  [form/multi-step-form]
│   │   │   └── types.ts  68  [form/multi-step-form]
│   │   ├── phone/  (4)
│   │   │   ├── BasePhoneInput.vue  246  [form/phone]
│   │   │   ├── labels.ts  12  [form/phone]
│   │   │   ├── PhoneInput.vue  59  [form/phone]
│   │   │   └── types.ts  16  [form/phone]
│   │   ├── radio/  (3)
│   │   │   ├── BaseRadio.vue  65  [form/radio]
│   │   │   ├── Radio.vue  49  [form/radio]
│   │   │   └── types.ts  13  [form/radio]
│   │   ├── radio-group/  (4)
│   │   │   ├── BaseRadioGroup.vue  88  [form/radio-group]
│   │   │   ├── index.ts  21  [form/radio-group]
│   │   │   ├── RadioGroup.vue  55  [form/radio-group]
│   │   │   └── types.ts  21  [form/radio-group]
│   │   ├── select/  (2)
│   │   │   ├── Select.vue  98  [form/select]
│   │   │   └── types.ts  35  [form/select]
│   │   ├── shared/  (11)
│   │   │   ├── allowedTypesLabel.ts  19  [form/shared]
│   │   │   ├── FieldShell.vue  70  [form/shared]
│   │   │   ├── fileTypes.ts  106  [form/shared]
│   │   │   ├── fileValidation.ts  44  [form/shared]
│   │   │   ├── index.ts  15  [form/shared]
│   │   │   ├── mediaDisplay.ts  32  [form/shared]
│   │   │   ├── types.ts  14  [form/shared]
│   │   │   ├── useBaseSlots.ts  11  [form/shared]
│   │   │   ├── useFieldId.ts  9  [form/shared]
│   │   │   ├── useFieldModel.ts  19  [form/shared]
│   │   │   └── useObjectUrls.ts  38  [form/shared]
│   │   ├── switch/  (3)
│   │   │   ├── BaseSwitch.vue  78  [form/switch]
│   │   │   ├── Switch.vue  56  [form/switch]
│   │   │   └── types.ts  18  [form/switch]
│   │   ├── tags-input/  (3)
│   │   │   ├── BaseTagsInput.vue  47  [form/tags-input]
│   │   │   ├── TagsInput.vue  61  [form/tags-input]
│   │   │   └── types.ts  12  [form/tags-input]
│   │   ├── textarea/  (3)
│   │   │   ├── Textarea.vue  50  [form/textarea]
│   │   │   ├── TextAreaWithMedia.vue  275  [form/textarea]
│   │   │   └── types.ts  26  [form/textarea]
│   │   └── types.ts  34  [form/types]
│   ├── form-dialog/  (1)
│   │   └── FormDialog.vue  117  [form-dialog]
│   ├── icon/  (2)
│   │   ├── Icon.vue  17  [icon]
│   │   └── index.ts  32  [icon]
│   ├── image/  (2)
│   │   ├── Image.vue  58  [image]
│   │   └── placeholder.ts  14  [image]
│   ├── infinite-scroll/  (1)
│   │   └── InfiniteScroll.vue  135  [infinite-scroll]
│   ├── placeholders/  (3)
│   │   ├── ComingSoonPlaceholder.vue  18  [placeholders]
│   │   ├── EmptyPlaceholder.vue  56  [placeholders]
│   │   └── ErrorPlaceholder.vue  87  [placeholders]
│   ├── tooltip/  (1)
│   │   └── Tooltip.vue  23  [tooltip]
│   ├── ui/  (171)
│   │   ├── accordion/  (5)
│   │   │   ├── Accordion.vue  21  [ui/accordion]
│   │   │   ├── AccordionContent.vue  24  [ui/accordion]
│   │   │   ├── AccordionItem.vue  24  [ui/accordion]
│   │   │   ├── AccordionTrigger.vue  35  [ui/accordion]
│   │   │   └── index.ts  5  [ui/accordion]
│   │   ├── avatar/  (4)
│   │   │   ├── Avatar.vue  19  [ui/avatar]
│   │   │   ├── AvatarFallback.vue  24  [ui/avatar]
│   │   │   ├── AvatarImage.vue  13  [ui/avatar]
│   │   │   └── index.ts  4  [ui/avatar]
│   │   ├── button/  (2)
│   │   │   ├── Button.vue  78  [ui/button]
│   │   │   └── index.ts  68  [ui/button]
│   │   ├── calendar/  (13)
│   │   │   ├── Calendar.vue  211  [ui/calendar]
│   │   │   ├── CalendarCell.vue  29  [ui/calendar]
│   │   │   ├── CalendarCellTrigger.vue  46  [ui/calendar]
│   │   │   ├── CalendarGrid.vue  24  [ui/calendar]
│   │   │   ├── CalendarGridBody.vue  13  [ui/calendar]
│   │   │   ├── CalendarGridHead.vue  14  [ui/calendar]
│   │   │   ├── CalendarGridRow.vue  24  [ui/calendar]
│   │   │   ├── CalendarHeadCell.vue  24  [ui/calendar]
│   │   │   ├── CalendarHeader.vue  24  [ui/calendar]
│   │   │   ├── CalendarHeading.vue  31  [ui/calendar]
│   │   │   ├── CalendarNextButton.vue  34  [ui/calendar]
│   │   │   ├── CalendarPrevButton.vue  34  [ui/calendar]
│   │   │   └── index.ts  15  [ui/calendar]
│   │   ├── card/  (8)
│   │   │   ├── Card.vue  23  [ui/card]
│   │   │   ├── CardAction.vue  18  [ui/card]
│   │   │   ├── CardContent.vue  15  [ui/card]
│   │   │   ├── CardDescription.vue  15  [ui/card]
│   │   │   ├── CardFooter.vue  15  [ui/card]
│   │   │   ├── CardHeader.vue  23  [ui/card]
│   │   │   ├── CardTitle.vue  15  [ui/card]
│   │   │   └── index.ts  8  [ui/card]
│   │   ├── chart/  (11)
│   │   │   ├── ChartContainer.vue  62  [ui/chart]
│   │   │   ├── ChartCrosshair.vue  67  [ui/chart]
│   │   │   ├── ChartLegend.vue  66  [ui/chart]
│   │   │   ├── ChartLegendContent.vue  68  [ui/chart]
│   │   │   ├── ChartSingleTooltip.vue  90  [ui/chart]
│   │   │   ├── ChartStyle.vue  38  [ui/chart]
│   │   │   ├── ChartTooltip.vue  37  [ui/chart]
│   │   │   ├── ChartTooltipContent.vue  132  [ui/chart]
│   │   │   ├── index.ts  50  [ui/chart]
│   │   │   ├── interface.ts  84  [ui/chart]
│   │   │   └── utils.ts  45  [ui/chart]
│   │   ├── chart-area/  (2)
│   │   │   ├── AreaChart.vue  216  [ui/chart-area]
│   │   │   └── index.ts  3  [ui/chart-area]
│   │   ├── chart-bar/  (2)
│   │   │   ├── BarChart.vue  182  [ui/chart-bar]
│   │   │   └── index.ts  3  [ui/chart-bar]
│   │   ├── chart-donut/  (2)
│   │   │   ├── DonutChart.vue  244  [ui/chart-donut]
│   │   │   └── index.ts  3  [ui/chart-donut]
│   │   ├── chart-line/  (2)
│   │   │   ├── index.ts  3  [ui/chart-line]
│   │   │   └── LineChart.vue  158  [ui/chart-line]
│   │   ├── checkbox/  (2)
│   │   │   ├── Checkbox.vue  92  [ui/checkbox]
│   │   │   └── index.ts  2  [ui/checkbox]
│   │   ├── combobox/  (15)
│   │   │   ├── Combobox.vue  304  [ui/combobox]
│   │   │   ├── ComboboxAnchor.vue  21  [ui/combobox]
│   │   │   ├── ComboboxCancel.vue  24  [ui/combobox]
│   │   │   ├── ComboboxContent.vue  30  [ui/combobox]
│   │   │   ├── ComboboxEmpty.vue  24  [ui/combobox]
│   │   │   ├── ComboboxInput.vue  30  [ui/combobox]
│   │   │   ├── ComboboxItem.vue  30  [ui/combobox]
│   │   │   ├── ComboboxItemIndicator.vue  21  [ui/combobox]
│   │   │   ├── ComboboxPortal.vue  15  [ui/combobox]
│   │   │   ├── ComboboxRoot.vue  16  [ui/combobox]
│   │   │   ├── comboboxStyles.ts  11  [ui/combobox]
│   │   │   ├── ComboboxTrigger.vue  29  [ui/combobox]
│   │   │   ├── ComboboxViewport.vue  21  [ui/combobox]
│   │   │   ├── index.ts  13  [ui/combobox]
│   │   │   └── useComboboxSelection.ts  73  [ui/combobox]
│   │   ├── dialog/  (12)
│   │   │   ├── Dialog.vue  102  [ui/dialog]
│   │   │   ├── DialogClose.vue  21  [ui/dialog]
│   │   │   ├── DialogContent.vue  64  [ui/dialog]
│   │   │   ├── DialogDescription.vue  23  [ui/dialog]
│   │   │   ├── DialogFooter.vue  28  [ui/dialog]
│   │   │   ├── DialogHeader.vue  23  [ui/dialog]
│   │   │   ├── DialogOverlay.vue  27  [ui/dialog]
│   │   │   ├── DialogRoot.vue  16  [ui/dialog]
│   │   │   ├── DialogScrollContent.vue  68  [ui/dialog]
│   │   │   ├── DialogTitle.vue  24  [ui/dialog]
│   │   │   ├── DialogTrigger.vue  14  [ui/dialog]
│   │   │   └── index.ts  10  [ui/dialog]
│   │   ├── dropdown-menu/  (15)
│   │   │   ├── DropdownMenu.vue  16  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuCheckboxItem.vue  40  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuContent.vue  42  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuGroup.vue  13  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuItem.vue  61  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuLabel.vue  26  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuRadioGroup.vue  16  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuRadioItem.vue  41  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuSeparator.vue  24  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuShortcut.vue  18  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuSub.vue  16  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuSubContent.vue  30  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuSubTrigger.vue  33  [ui/dropdown-menu]
│   │   │   ├── DropdownMenuTrigger.vue  15  [ui/dropdown-menu]
│   │   │   └── index.ts  17  [ui/dropdown-menu]
│   │   ├── form/  (8)
│   │   │   ├── FormControl.vue  18  [ui/form]
│   │   │   ├── FormDescription.vue  22  [ui/form]
│   │   │   ├── FormItem.vue  21  [ui/form]
│   │   │   ├── FormLabel.vue  28  [ui/form]
│   │   │   ├── FormMessage.vue  24  [ui/form]
│   │   │   ├── index.ts  8  [ui/form]
│   │   │   ├── injectionKeys.ts  4  [ui/form]
│   │   │   └── useFormField.ts  30  [ui/form]
│   │   ├── input/  (2)
│   │   │   ├── index.ts  10  [ui/input]
│   │   │   └── Input.vue  36  [ui/input]
│   │   ├── input-otp/  (5)
│   │   │   ├── index.ts  5  [ui/input-otp]
│   │   │   ├── InputOTP.vue  29  [ui/input-otp]
│   │   │   ├── InputOTPGroup.vue  19  [ui/input-otp]
│   │   │   ├── InputOTPSeparator.vue  18  [ui/input-otp]
│   │   │   └── InputOTPSlot.vue  43  [ui/input-otp]
│   │   ├── label/  (2)
│   │   │   ├── index.ts  2  [ui/label]
│   │   │   └── Label.vue  27  [ui/label]
│   │   ├── native-select/  (4)
│   │   │   ├── index.ts  4  [ui/native-select]
│   │   │   ├── NativeSelect.vue  57  [ui/native-select]
│   │   │   ├── NativeSelectOptGroup.vue  16  [ui/native-select]
│   │   │   └── NativeSelectOption.vue  16  [ui/native-select]
│   │   ├── number-field/  (6)
│   │   │   ├── index.ts  6  [ui/number-field]
│   │   │   ├── NumberField.vue  21  [ui/number-field]
│   │   │   ├── NumberFieldContent.vue  22  [ui/number-field]
│   │   │   ├── NumberFieldDecrement.vue  32  [ui/number-field]
│   │   │   ├── NumberFieldIncrement.vue  32  [ui/number-field]
│   │   │   └── NumberFieldInput.vue  24  [ui/number-field]
│   │   ├── pagination/  (9)
│   │   │   ├── index.ts  9  [ui/pagination]
│   │   │   ├── Pagination.vue  29  [ui/pagination]
│   │   │   ├── PaginationContent.vue  23  [ui/pagination]
│   │   │   ├── PaginationEllipsis.vue  29  [ui/pagination]
│   │   │   ├── PaginationFirst.vue  38  [ui/pagination]
│   │   │   ├── PaginationItem.vue  45  [ui/pagination]
│   │   │   ├── PaginationLast.vue  39  [ui/pagination]
│   │   │   ├── PaginationNext.vue  39  [ui/pagination]
│   │   │   └── PaginationPrevious.vue  39  [ui/pagination]
│   │   ├── popover/  (6)
│   │   │   ├── index.ts  6  [ui/popover]
│   │   │   ├── Popover.vue  53  [ui/popover]
│   │   │   ├── PopoverAnchor.vue  13  [ui/popover]
│   │   │   ├── PopoverContent.vue  55  [ui/popover]
│   │   │   ├── PopoverRoot.vue  16  [ui/popover]
│   │   │   └── PopoverTrigger.vue  13  [ui/popover]
│   │   ├── radio-group/  (3)
│   │   │   ├── index.ts  3  [ui/radio-group]
│   │   │   ├── RadioGroup.vue  26  [ui/radio-group]
│   │   │   └── RadioGroupItem.vue  38  [ui/radio-group]
│   │   ├── skeleton/  (2)
│   │   │   ├── index.ts  2  [ui/skeleton]
│   │   │   └── Skeleton.vue  15  [ui/skeleton]
│   │   ├── sonner/  (3)
│   │   │   ├── CustomToast.vue  74  [ui/sonner]
│   │   │   ├── index.ts  3  [ui/sonner]
│   │   │   └── Sonner.vue  33  [ui/sonner]
│   │   ├── switch/  (2)
│   │   │   ├── index.ts  2  [ui/switch]
│   │   │   └── Switch.vue  83  [ui/switch]
│   │   ├── table/  (11)
│   │   │   ├── index.ts  10  [ui/table]
│   │   │   ├── Table.vue  32  [ui/table]
│   │   │   ├── TableBody.vue  15  [ui/table]
│   │   │   ├── TableCaption.vue  15  [ui/table]
│   │   │   ├── TableCell.vue  23  [ui/table]
│   │   │   ├── TableEmpty.vue  34  [ui/table]
│   │   │   ├── TableFooter.vue  18  [ui/table]
│   │   │   ├── TableHead.vue  23  [ui/table]
│   │   │   ├── TableHeader.vue  15  [ui/table]
│   │   │   ├── TableRow.vue  18  [ui/table]
│   │   │   └── utils.ts  9  [ui/table]
│   │   ├── tags-input/  (6)
│   │   │   ├── index.ts  6  [ui/tags-input]
│   │   │   ├── TagsInput.vue  33  [ui/tags-input]
│   │   │   ├── TagsInputInput.vue  26  [ui/tags-input]
│   │   │   ├── TagsInputItem.vue  29  [ui/tags-input]
│   │   │   ├── TagsInputItemDelete.vue  31  [ui/tags-input]
│   │   │   └── TagsInputItemText.vue  23  [ui/tags-input]
│   │   ├── textarea/  (2)
│   │   │   ├── index.ts  2  [ui/textarea]
│   │   │   └── Textarea.vue  36  [ui/textarea]
│   │   └── tooltip/  (5)
│   │       ├── index.ts  5  [ui/tooltip]
│   │       ├── Tooltip.vue  16  [ui/tooltip]
│   │       ├── TooltipContent.vue  46  [ui/tooltip]
│   │       ├── TooltipProvider.vue  15  [ui/tooltip]
│   │       └── TooltipTrigger.vue  13  [ui/tooltip]
│   ├── CopyText.vue  49  [CopyText]
│   ├── EntityAvatar.vue  42  [EntityAvatar]
│   ├── ErrorBoundary.vue  99  [ErrorBoundary]
│   ├── PageWrapper.vue  31  [PageWrapper]
│   ├── StatusBadge.vue  24  [StatusBadge]
│   └── Tabs.vue  64  [Tabs]
├── composables/  (14)
│   ├── mediaValue.ts  121  [composables/mediaValue]
│   ├── multiStepFormPersistence.ts  167  [composables/multiStepFormPersistence]
│   ├── types.ts  127  [composables/types]
│   ├── useDarkTheme.ts  49  [composables/useDarkTheme]
│   ├── useDataInfiniteScroll.ts  97  [composables/useDataInfiniteScroll]
│   ├── useDataTable.ts  64  [composables/useDataTable]
│   ├── useDialog.ts  25  [composables/useDialog]
│   ├── useFormMedia.ts  114  [composables/useFormMedia]
│   ├── useMultiStepForm.ts  260  [composables/useMultiStepForm]
│   ├── useNetwork.ts  44  [composables/useNetwork]
│   ├── useTableController.ts  94  [composables/useTableController]
│   ├── useTableState.ts  118  [composables/useTableState]
│   ├── useUploadImage.ts  20  [composables/useUploadImage]
│   └── useVirtualScroll.ts  133  [composables/useVirtualScroll]
├── constants/  (1)
│   └── theme.ts  4  [constants/theme]
├── css/  (5)
│   ├── colors.css  147  [css/colors]
│   ├── index.css  143  [css/index]
│   ├── token.css  139  [css/token]
│   ├── typography.css  47  [css/typography]
│   └── utilities.css  34  [css/utilities]
├── lib/  (22)
│   ├── api/  (2)
│   │   ├── client.ts  14  [lib/api] *
│   │   └── table.ts  29  [lib/api] *
│   ├── errors/  (1)
│   │   └── flattenErrors.ts  52  [lib/errors]
│   ├── table/  (6)
│   │   ├── config.ts  37  [lib/table]
│   │   ├── derive.ts  42  [lib/table]
│   │   ├── envelopeContract.ts  103  [lib/table]
│   │   ├── index.ts  20  [lib/table]
│   │   ├── mappingContract.ts  185  [lib/table]
│   │   └── types.ts  77  [lib/table]
│   ├── upload/  (3)
│   │   ├── config.ts  22  [lib/upload]
│   │   ├── index.ts  3  [lib/upload]
│   │   └── types.ts  28  [lib/upload]
│   ├── yup/  (5)
│   │   ├── index.ts  11  [lib/yup]
│   │   ├── locale.ts  169  [lib/yup]
│   │   ├── messages.ts  98  [lib/yup]
│   │   ├── methods.ts  94  [lib/yup]
│   │   └── translate.ts  46  [lib/yup]
│   ├── defineEnv.ts  33  [lib/defineEnv]
│   ├── labels.ts  22  [lib/labels]
│   ├── navigation.ts  32  [lib/navigation]
│   ├── query-client.ts  27  [lib/query-client]
│   └── test-ids.ts  45  [lib/test-ids]
├── types/  (3)
│   ├── api.ts  47  [types/api]
│   ├── global.d.ts  24  [types/global] A
│   └── media.ts  20  [types/media]
└── utils/  (20)
    ├── format/  (11)
    │   ├── currency.ts  39  [utils/format]
    │   ├── date.ts  189  [utils/format]
    │   ├── decimal.ts  124  [utils/format]
    │   ├── duration.ts  68  [utils/format]
    │   ├── fileSize.ts  64  [utils/format]
    │   ├── index.ts  10  [utils/format]
    │   ├── list.ts  28  [utils/format]
    │   ├── number.ts  68  [utils/format]
    │   ├── pattern.ts  90  [utils/format]
    │   ├── shared.ts  103  [utils/format]
    │   └── text.ts  64  [utils/format]
    ├── apiError.ts  88  [utils/apiError]
    ├── clipboard.ts  11  [utils/clipboard]
    ├── countries.ts  37  [utils/countries]
    ├── device.ts  24  [utils/device]
    ├── extractUrlDetails.ts  35  [utils/extractUrlDetails]
    ├── index.ts  7  [utils/index]
    ├── openExternalLink.ts  44  [utils/openExternalLink]
    ├── sonnerNotifier.ts  82  [utils/sonnerNotifier]
    └── toast.ts  44  [utils/toast]
```

### Barrel files

Not copied as files: the installer adds only the lines for what a project installs. These are all the lines, if everything is installed.

`components/index.ts` (27 lines)

```ts
export { default as Icon } from './icon/Icon.vue';
export { default as Image } from './image/Image.vue';
export { default as InfiniteScroll } from './infinite-scroll/InfiniteScroll.vue';
export { default as ConfirmDialog } from './confirm-dialog/ConfirmDialog.vue';
export { default as FormDialog } from './form-dialog/FormDialog.vue';
export { default as Table } from './data-table/Table.vue';
export { default as InfiniteScrollTable } from './data-table/InfiniteScrollTable.vue';
export { default as Tooltip } from './tooltip/Tooltip.vue';
export { default as CopyText } from './CopyText.vue';
export { default as EntityAvatar } from './EntityAvatar.vue';
export { default as ErrorBoundary } from './ErrorBoundary.vue';
export { default as PageWrapper } from './PageWrapper.vue';
export { default as StatusBadge } from './StatusBadge.vue';
export { default as Tabs } from './Tabs.vue';
export { default as EmptyPlaceholder } from './placeholders/EmptyPlaceholder.vue';
export { default as ComingSoonPlaceholder } from './placeholders/ComingSoonPlaceholder.vue';
export { default as ErrorPlaceholder } from './placeholders/ErrorPlaceholder.vue';
export * from './ui/accordion';
export * from './ui/avatar';
export * from './ui/button';
export * from './ui/dialog';
export * from './ui/dropdown-menu';
export * from './ui/pagination';
export * from './ui/popover';
export * from './ui/skeleton';
export * from './ui/sonner';
export * from './ui/chart';
```

## 2. Already flagged

Found by a simple scan; a hint for where to look, not a verdict.

| File | Flags |
|---|---|
| `composables/useDataInfiniteScroll.ts` | 1 eslint-disable |
| `composables/useFormMedia.ts` | 2 eslint-disable; 2 `any` |
| `composables/useMultiStepForm.ts` | 1 eslint-disable |
| `composables/useTableState.ts` | 1 eslint-disable |
| `components/ErrorBoundary.vue` | 2 eslint-disable |
| `components/form/file-upload/BaseFileUpload.vue` | 1 TODO/FIXME |
| `components/form/input-color/useInPageEyeDropper.ts` | 1 eslint-disable |
| `lib/defineEnv.ts` | 2 eslint-disable |
| `lib/upload/types.ts` | 1 eslint-disable |
| `types/global.d.ts` | 1 eslint-disable |
| `components/ui/calendar/Calendar.vue` | 2 `any` |
| `components/ui/chart/ChartTooltipContent.vue` | 1 TODO/FIXME |
| `utils/extractUrlDetails.ts` | 1 eslint-disable |
| `utils/toast.ts` | 1 eslint-disable |

Starter bindings (they import app code on purpose, and each project edits them):

- `lib/api`: the Axios client reads its base url from the app env

## 3. Items

### composable (14)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `composables/mediaValue` | 1 | 121 | - | `types/media` |  |
| [ ] | `composables/multiStepFormPersistence` | 1 | 167 | vee-validate, vue | `composables/mediaValue`, `form/multi-step-form` |  |
| [ ] | `composables/types` | 1 | 127 | @tanstack/vue-query, vue | `lib/table`, `types/api` |  |
| [ ] | `composables/useDarkTheme` | 1 | 49 | @vueuse/core, vue | `constants/theme` |  |
| [ ] | `composables/useDataInfiniteScroll` | 1 | 97 | @tanstack/vue-query, vue | `composables/types`, `composables/useTableController`, `composables/useTableState`, `lib/table`, `types/api` |  |
| [ ] | `composables/useDataTable` | 1 | 64 | @tanstack/vue-query, vue | `composables/types`, `composables/useTableController`, `composables/useTableState`, `lib/table`, `types/api` |  |
| [ ] | `composables/useDialog` | 1 | 25 | vue | - |  |
| [ ] | `composables/useFormMedia` | 1 | 114 | vue | `composables/mediaValue`, `composables/useUploadImage`, `types/media` |  |
| [ ] | `composables/useMultiStepForm` | 1 | 260 | @vee-validate/yup, vee-validate, vue, yup | `composables/multiStepFormPersistence`, `form/multi-step-form`, `utils/apiError` |  |
| [ ] | `composables/useNetwork` | 1 | 44 | vue | - |  |
| [ ] | `composables/useTableController` | 1 | 94 | vue | `composables/types`, `lib/table` |  |
| [ ] | `composables/useTableState` | 1 | 118 | @vueuse/core, vue | `composables/types`, `lib/table` |  |
| [ ] | `composables/useUploadImage` | 1 | 20 | @tanstack/vue-query | `lib/upload`, `utils/apiError`, `utils/toast` |  |
| [ ] | `composables/useVirtualScroll` | 1 | 133 | vue | - |  |

### component (66)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `confirm-dialog` | 1 | 140 | vue | `icon`, `ui/button`, `ui/dialog`, `utils/index` |  |
| [ ] | `CopyText` | 1 | 49 | vue | `icon`, `utils/clipboard` |  |
| [ ] | `data-table` | 8 | 665 | @tanstack/vue-table, @vueuse/core, vue | `icon`, `lib/labels`, `lib/table`, `lib/test-ids`, `placeholders`, `types/api`, `ui/button`, `ui/dropdown-menu`, `ui/pagination`, `ui/skeleton`, `ui/table`, `utils/index` |  |
| [ ] | `EntityAvatar` | 1 | 42 | - | `ui/avatar` |  |
| [ ] | `ErrorBoundary` | 1 | 99 | vue | `placeholders` |  |
| [ ] | `form-dialog` | 1 | 117 | vue | `ui/button`, `ui/dialog`, `utils/index` |  |
| [ ] | `form/checkbox` | 3 | 165 | @vueuse/core, class-variance-authority, vue | `form/shared`, `form/types`, `ui/checkbox`, `utils/index` |  |
| [ ] | `form/checkbox-group` | 4 | 177 | @vueuse/core, class-variance-authority, vue | `form/checkbox`, `form/shared`, `form/types` |  |
| [ ] | `form/date-picker` | 3 | 187 | @internationalized/date, @vueuse/core, dayjs, vue | `form/shared`, `form/types`, `icon`, `ui/button`, `ui/calendar`, `ui/input`, `ui/popover`, `utils/index` |  |
| [ ] | `form/editor` | 9 | 725 | @tiptap/extension-link, @tiptap/extension-placeholder, @tiptap/extension-underline, @tiptap/starter-kit, @tiptap/vue-3, vue | `form/shared`, `form/types`, `icon`, `lib/labels`, `tooltip`, `ui/button`, `ui/input`, `ui/popover`, `ui/skeleton`, `utils/index` |  |
| [ ] | `form/file-upload` | 6 | 465 | vue | `composables/mediaValue`, `form/shared`, `form/types`, `icon`, `lib/labels`, `types/media`, `ui/button`, `ui/skeleton`, `utils/format`, `utils/index`, `utils/toast` |  |
| [ ] | `form/image-upload` | 8 | 737 | vue, vue-advanced-cropper | `composables/mediaValue`, `form/shared`, `form/types`, `icon`, `lib/labels`, `lib/test-ids`, `types/media`, `ui/button`, `ui/dialog`, `ui/skeleton`, `utils/index`, `utils/toast` |  |
| [ ] | `form/infinite-scroll-select` | 4 | 338 | @tanstack/vue-query, reka-ui, vue | `composables/useDataInfiniteScroll`, `form/shared`, `form/types`, `icon`, `infinite-scroll`, `ui/combobox`, `ui/skeleton` |  |
| [ ] | `form/input-color` | 16 | 1795 | @vueuse/core, vue | `form/shared`, `form/types`, `icon`, `lib/labels`, `ui/input`, `ui/popover`, `utils/clipboard`, `utils/index` |  |
| [ ] | `form/input-number` | 3 | 240 | @vueuse/core, vue | `form/shared`, `form/types`, `icon`, `ui/number-field`, `utils/index` |  |
| [ ] | `form/input-otp` | 3 | 137 | @vueuse/core, vue, vue-input-otp | `form/shared`, `form/types`, `ui/input-otp` |  |
| [ ] | `form/input-password` | 3 | 116 | @vueuse/core, vue | `form/input-text`, `form/shared`, `form/types`, `icon` |  |
| [ ] | `form/input-text` | 3 | 161 | @vueuse/core, vue | `form/shared`, `form/types`, `icon`, `ui/input`, `utils/index` |  |
| [ ] | `form/multi-step-form` | 4 | 389 | vee-validate, vue, yup | `composables/useMultiStepForm`, `icon`, `lib/labels`, `ui/button`, `utils/index` |  |
| [ ] | `form/phone` | 4 | 333 | libphonenumber-js, vue | `form/shared`, `form/types`, `icon`, `lib/labels`, `ui/input`, `ui/popover`, `utils/countries`, `utils/index` |  |
| [ ] | `form/radio` | 3 | 127 | @vueuse/core, vue | `form/shared`, `form/types`, `ui/radio-group`, `utils/index` |  |
| [ ] | `form/radio-group` | 4 | 185 | @vueuse/core, class-variance-authority, vue | `form/shared`, `form/types`, `ui/radio-group`, `utils/index` |  |
| [ ] | `form/select` | 2 | 133 | reka-ui, vue | `form/shared`, `form/types`, `ui/combobox` |  |
| [ ] | `form/shared` | 11 | 377 | @vueuse/core, vue | `form/types`, `lib/labels`, `types/media`, `ui/form`, `ui/label`, `utils/index` |  |
| [ ] | `form/switch` | 3 | 152 | @vueuse/core, class-variance-authority, vue | `form/shared`, `form/types`, `ui/switch`, `utils/index` |  |
| [ ] | `form/tags-input` | 3 | 120 | @vueuse/core, vue | `form/shared`, `form/types`, `ui/tags-input` |  |
| [ ] | `form/textarea` | 3 | 351 | vee-validate, vue | `composables/mediaValue`, `form/file-upload`, `form/shared`, `form/types`, `icon`, `lib/labels`, `tooltip`, `types/media`, `ui/button`, `ui/textarea`, `utils/format`, `utils/index`, `utils/toast` |  |
| [ ] | `form/types` | 1 | 34 | vue | - |  |
| [ ] | `icon` | 2 | 49 | class-variance-authority, vue | `utils/index` |  |
| [ ] | `image` | 2 | 72 | vue | `composables/useDarkTheme` |  |
| [ ] | `infinite-scroll` | 1 | 135 | @vueuse/core, vue | `composables/useVirtualScroll`, `icon`, `utils/index` |  |
| [ ] | `PageWrapper` | 1 | 31 | - | - |  |
| [ ] | `placeholders` | 3 | 161 | vue | `icon`, `image`, `lib/test-ids`, `ui/button`, `utils/index` |  |
| [ ] | `StatusBadge` | 1 | 24 | - | - |  |
| [ ] | `Tabs` | 1 | 64 | vue, vue-router | - |  |
| [ ] | `tooltip` | 1 | 23 | - | `ui/tooltip` |  |
| [ ] | `ui/accordion` | 5 | 109 | @vueuse/core, reka-ui, vue | `icon`, `utils/index` |  |
| [ ] | `ui/avatar` | 4 | 60 | @vueuse/core, reka-ui, vue | `utils/index` |  |
| [ ] | `ui/button` | 2 | 146 | class-variance-authority, reka-ui, vue | `icon`, `utils/index` |  |
| [ ] | `ui/calendar` | 13 | 523 | @internationalized/date, @vueuse/core, reka-ui, vue | `icon`, `ui/button`, `ui/native-select`, `utils/index` |  |
| [ ] | `ui/card` | 8 | 132 | vue | `utils/index` |  |
| [ ] | `ui/chart` | 11 | 739 | @unovis/ts, @unovis/vue, @vueuse/core, reka-ui, vue | `ui/button`, `utils/index` |  |
| [ ] | `ui/chart-area` | 2 | 219 | @unovis/ts, @unovis/vue, @vueuse/core, reka-ui, vue | `ui/chart`, `utils/index` |  |
| [ ] | `ui/chart-bar` | 2 | 185 | @unovis/ts, @unovis/vue, @vueuse/core, vue | `ui/chart`, `utils/index` |  |
| [ ] | `ui/chart-donut` | 2 | 247 | @unovis/ts, @unovis/vue, @vueuse/core, vue | `ui/chart`, `utils/index` |  |
| [ ] | `ui/chart-line` | 2 | 161 | @unovis/ts, @unovis/vue, @vueuse/core, vue | `ui/chart`, `utils/index` |  |
| [ ] | `ui/checkbox` | 2 | 94 | @vueuse/core, class-variance-authority, reka-ui, vue | `icon`, `utils/index` |  |
| [ ] | `ui/combobox` | 15 | 662 | @vueuse/core, reka-ui, vue | `icon`, `lib/labels`, `utils/index` |  |
| [ ] | `ui/dialog` | 12 | 420 | @vueuse/core, reka-ui, vue | `icon`, `ui/button`, `utils/index` |  |
| [ ] | `ui/dropdown-menu` | 15 | 408 | @vueuse/core, reka-ui, vue | `icon`, `utils/index` |  |
| [ ] | `ui/form` | 8 | 155 | reka-ui, vee-validate, vue | `ui/label`, `utils/index` |  |
| [ ] | `ui/input` | 2 | 46 | @vueuse/core, class-variance-authority, vue | `utils/index` |  |
| [ ] | `ui/input-otp` | 5 | 114 | @vueuse/core, reka-ui, vue, vue-input-otp | `icon`, `utils/index` |  |
| [ ] | `ui/label` | 2 | 29 | @vueuse/core, reka-ui, vue | `utils/index` |  |
| [ ] | `ui/native-select` | 4 | 93 | @vueuse/core, reka-ui, vue | `icon`, `utils/index` |  |
| [ ] | `ui/number-field` | 6 | 137 | @vueuse/core, reka-ui, vue | `icon`, `ui/input`, `utils/index` |  |
| [ ] | `ui/pagination` | 9 | 290 | @vueuse/core, reka-ui, vue | `icon`, `ui/button`, `utils/index` |  |
| [ ] | `ui/popover` | 6 | 156 | @vueuse/core, reka-ui, vue | `utils/index` |  |
| [ ] | `ui/radio-group` | 3 | 67 | @vueuse/core, reka-ui, vue | `utils/index` |  |
| [ ] | `ui/skeleton` | 2 | 17 | vue | `utils/index` |  |
| [ ] | `ui/sonner` | 3 | 110 | vue, vue-sonner | `icon`, `lib/test-ids` |  |
| [ ] | `ui/switch` | 2 | 85 | @vueuse/core, class-variance-authority, reka-ui, vue | `utils/index` |  |
| [ ] | `ui/table` | 11 | 212 | @tanstack/vue-table, @vueuse/core, vue | `utils/index` |  |
| [ ] | `ui/tags-input` | 6 | 148 | @vueuse/core, reka-ui, vue | `icon`, `ui/input`, `utils/index` |  |
| [ ] | `ui/textarea` | 2 | 38 | @vueuse/core, vue | `ui/input`, `utils/index` |  |
| [ ] | `ui/tooltip` | 5 | 95 | @vueuse/core, reka-ui, vue | `utils/index` |  |

### constants (1)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `constants/theme` | 1 | 4 | - | - |  |

### tokens (5)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `css/colors` | 1 | 147 | - | - |  |
| [ ] | `css/index` | 1 | 143 | tailwindcss, tw-animate-css | `css/colors`, `css/token`, `css/typography`, `css/utilities` |  |
| [ ] | `css/token` | 1 | 139 | - | - |  |
| [ ] | `css/typography` | 1 | 47 | - | - |  |
| [ ] | `css/utilities` | 1 | 34 | - | - |  |

### lib (10)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `lib/api` * | 2 | 43 | axios | `lib/table` |  |
| [ ] | `lib/defineEnv` | 1 | 33 | yup | - |  |
| [ ] | `lib/errors` | 1 | 52 | - | - |  |
| [ ] | `lib/labels` | 1 | 22 | - | - |  |
| [ ] | `lib/navigation` | 1 | 32 | - | - |  |
| [ ] | `lib/query-client` | 1 | 27 | @tanstack/vue-query | - |  |
| [ ] | `lib/table` | 6 | 464 | - | - |  |
| [ ] | `lib/test-ids` | 1 | 45 | - | - |  |
| [ ] | `lib/upload` | 3 | 53 | - | - |  |
| [ ] | `lib/yup` | 5 | 418 | libphonenumber-js, yup | `types/media` |  |

### types (2)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `types/api` | 1 | 47 | - | - |  |
| [ ] | `types/media` | 1 | 20 | - | - |  |

### ambient (1)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `types/global` A | 1 | 24 | @tanstack/vue-table | - |  |

### util (10)

| Done | Item | Files | Lines | npm packages | Needs | Notes |
|:--:|---|--:|--:|---|---|---|
| [ ] | `utils/apiError` | 1 | 88 | - | `lib/errors`, `types/api` |  |
| [ ] | `utils/clipboard` | 1 | 11 | - | `utils/toast` |  |
| [ ] | `utils/countries` | 1 | 37 | libphonenumber-js | - |  |
| [ ] | `utils/device` | 1 | 24 | @vueuse/core | - |  |
| [ ] | `utils/extractUrlDetails` | 1 | 35 | - | `utils/format` |  |
| [ ] | `utils/format` | 11 | 847 | dayjs, vue | - |  |
| [ ] | `utils/index` | 1 | 7 | clsx, tailwind-merge | - |  |
| [ ] | `utils/openExternalLink` | 1 | 44 | - | - |  |
| [ ] | `utils/sonnerNotifier` | 1 | 82 | vue, vue-sonner | `icon`, `ui/sonner`, `utils/toast` |  |
| [ ] | `utils/toast` | 1 | 44 | - | - |  |

## 4. Files per item

Same items, with every file and its flags, for a closer pass.

<details><summary><code>composables/mediaValue</code> · composable · 1 file(s)</summary>

- [ ] `composables/mediaValue.ts` (121)

</details>

<details><summary><code>composables/multiStepFormPersistence</code> · composable · 1 file(s)</summary>

- [ ] `composables/multiStepFormPersistence.ts` (167)

</details>

<details><summary><code>composables/types</code> · composable · 1 file(s)</summary>

- [ ] `composables/types.ts` (127)

</details>

<details><summary><code>composables/useDarkTheme</code> · composable · 1 file(s)</summary>

- [ ] `composables/useDarkTheme.ts` (49)

</details>

<details><summary><code>composables/useDataInfiniteScroll</code> · composable · 1 file(s)</summary>

- [ ] `composables/useDataInfiniteScroll.ts` (97) — 1 eslint-disable

</details>

<details><summary><code>composables/useDataTable</code> · composable · 1 file(s)</summary>

- [ ] `composables/useDataTable.ts` (64)

</details>

<details><summary><code>composables/useDialog</code> · composable · 1 file(s)</summary>

- [ ] `composables/useDialog.ts` (25)

</details>

<details><summary><code>composables/useFormMedia</code> · composable · 1 file(s)</summary>

- [ ] `composables/useFormMedia.ts` (114) — 2 eslint-disable; 2 `any`

</details>

<details><summary><code>composables/useMultiStepForm</code> · composable · 1 file(s)</summary>

- [ ] `composables/useMultiStepForm.ts` (260) — 1 eslint-disable

</details>

<details><summary><code>composables/useNetwork</code> · composable · 1 file(s)</summary>

- [ ] `composables/useNetwork.ts` (44)

</details>

<details><summary><code>composables/useTableController</code> · composable · 1 file(s)</summary>

- [ ] `composables/useTableController.ts` (94)

</details>

<details><summary><code>composables/useTableState</code> · composable · 1 file(s)</summary>

- [ ] `composables/useTableState.ts` (118) — 1 eslint-disable

</details>

<details><summary><code>composables/useUploadImage</code> · composable · 1 file(s)</summary>

- [ ] `composables/useUploadImage.ts` (20)

</details>

<details><summary><code>composables/useVirtualScroll</code> · composable · 1 file(s)</summary>

- [ ] `composables/useVirtualScroll.ts` (133)

</details>

<details><summary><code>confirm-dialog</code> · component · 1 file(s)</summary>

- [ ] `components/confirm-dialog/ConfirmDialog.vue` (140)
- exports synced into `components/index.ts`

</details>

<details><summary><code>constants/theme</code> · constants · 1 file(s)</summary>

- [ ] `constants/theme.ts` (4)

</details>

<details><summary><code>CopyText</code> · component · 1 file(s)</summary>

- [ ] `components/CopyText.vue` (49)

</details>

<details><summary><code>css/colors</code> · tokens · 1 file(s)</summary>

- [ ] `css/colors.css` (147)

</details>

<details><summary><code>css/index</code> · tokens · 1 file(s)</summary>

- [ ] `css/index.css` (143)

</details>

<details><summary><code>css/token</code> · tokens · 1 file(s)</summary>

- [ ] `css/token.css` (139)

</details>

<details><summary><code>css/typography</code> · tokens · 1 file(s)</summary>

- [ ] `css/typography.css` (47)

</details>

<details><summary><code>css/utilities</code> · tokens · 1 file(s)</summary>

- [ ] `css/utilities.css` (34)

</details>

<details><summary><code>data-table</code> · component · 8 file(s)</summary>

- [ ] `components/data-table/InfiniteScrollTable.vue` (186)
- [ ] `components/data-table/Table.vue` (138)
- [ ] `components/data-table/TableHead.vue` (55)
- [ ] `components/data-table/TablePagination.vue` (151)
- [ ] `components/data-table/TableRow.vue` (27)
- [ ] `components/data-table/labels.ts` (36)
- [ ] `components/data-table/useDataTableState.ts` (49)
- [ ] `components/data-table/useTableRowClick.ts` (23)
- exports synced into `components/index.ts`

</details>

<details><summary><code>EntityAvatar</code> · component · 1 file(s)</summary>

- [ ] `components/EntityAvatar.vue` (42)

</details>

<details><summary><code>ErrorBoundary</code> · component · 1 file(s)</summary>

- [ ] `components/ErrorBoundary.vue` (99) — 2 eslint-disable
- exports synced into `components/index.ts`

</details>

<details><summary><code>form-dialog</code> · component · 1 file(s)</summary>

- [ ] `components/form-dialog/FormDialog.vue` (117)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/checkbox</code> · component · 3 file(s)</summary>

- [ ] `components/form/checkbox/BaseCheckbox.vue` (87)
- [ ] `components/form/checkbox/Checkbox.vue` (58)
- [ ] `components/form/checkbox/types.ts` (20)

</details>

<details><summary><code>form/checkbox-group</code> · component · 4 file(s)</summary>

- [ ] `components/form/checkbox-group/BaseCheckboxGroup.vue` (72)
- [ ] `components/form/checkbox-group/CheckboxGroup.vue` (59)
- [ ] `components/form/checkbox-group/index.ts` (22)
- [ ] `components/form/checkbox-group/types.ts` (24)

</details>

<details><summary><code>form/date-picker</code> · component · 3 file(s)</summary>

- [ ] `components/form/date-picker/BaseDatePicker.vue` (113)
- [ ] `components/form/date-picker/DatePicker.vue` (58)
- [ ] `components/form/date-picker/types.ts` (16)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/editor</code> · component · 9 file(s)</summary>

- [ ] `components/form/editor/BaseEditor.vue` (128)
- [ ] `components/form/editor/Editor.vue` (69)
- [ ] `components/form/editor/EditorSkeleton.vue` (22)
- [ ] `components/form/editor/EditorToolbar.vue` (192)
- [ ] `components/form/editor/editor.css` (113)
- [ ] `components/form/editor/index.ts` (3)
- [ ] `components/form/editor/labels.ts` (48)
- [ ] `components/form/editor/toolbar-items.ts` (130)
- [ ] `components/form/editor/types.ts` (20)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/file-upload</code> · component · 6 file(s)</summary>

- [ ] `components/form/file-upload/BaseFileUpload.vue` (265) — 1 TODO/FIXME
- [ ] `components/form/file-upload/FileUpload.vue` (69)
- [ ] `components/form/file-upload/FileUploadItem.vue` (64)
- [ ] `components/form/file-upload/FileUploadSkeleton.vue` (11)
- [ ] `components/form/file-upload/labels.ts` (32)
- [ ] `components/form/file-upload/types.ts` (24)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/image-upload</code> · component · 8 file(s)</summary>

- [ ] `components/form/image-upload/BaseImageUpload.vue` (295)
- [ ] `components/form/image-upload/ImageCropperDialog.vue` (116)
- [ ] `components/form/image-upload/ImageUpload.vue` (66)
- [ ] `components/form/image-upload/ImageUploadBlock.vue` (93)
- [ ] `components/form/image-upload/ImageUploadHorizontal.vue` (99)
- [ ] `components/form/image-upload/ImageUploadSkeleton.vue` (15)
- [ ] `components/form/image-upload/labels.ts` (31)
- [ ] `components/form/image-upload/types.ts` (22)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/infinite-scroll-select</code> · component · 4 file(s)</summary>

- [ ] `components/form/infinite-scroll-select/BaseInfiniteScrollSelect.vue` (174)
- [ ] `components/form/infinite-scroll-select/InfiniteScrollSelect.vue` (104)
- [ ] `components/form/infinite-scroll-select/InfiniteScrollSelectSkeleton.vue` (11)
- [ ] `components/form/infinite-scroll-select/types.ts` (49)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/input-color</code> · component · 16 file(s)</summary>

- [ ] `components/form/input-color/BaseInputColor.vue` (287)
- [ ] `components/form/input-color/ColorDefaultVariant.vue` (176)
- [ ] `components/form/input-color/ColorPalettePopover.vue` (48)
- [ ] `components/form/input-color/ColorPopoverContent.vue` (136)
- [ ] `components/form/input-color/ColorSwatchVariant.vue` (91)
- [ ] `components/form/input-color/ColorWheelVariant.vue` (115)
- [ ] `components/form/input-color/CustomColorPicker.vue` (288)
- [ ] `components/form/input-color/InputColor.vue` (96)
- [ ] `components/form/input-color/colorFieldContext.ts` (63)
- [ ] `components/form/input-color/colorUtils.ts` (120)
- [ ] `components/form/input-color/constants.ts` (22)
- [ ] `components/form/input-color/index.ts` (5)
- [ ] `components/form/input-color/labels.ts` (54)
- [ ] `components/form/input-color/types.ts` (35)
- [ ] `components/form/input-color/useColorField.ts` (122)
- [ ] `components/form/input-color/useInPageEyeDropper.ts` (137) — 1 eslint-disable
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/input-number</code> · component · 3 file(s)</summary>

- [ ] `components/form/input-number/BaseInputNumber.vue` (148)
- [ ] `components/form/input-number/InputNumber.vue` (73)
- [ ] `components/form/input-number/types.ts` (19)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/input-otp</code> · component · 3 file(s)</summary>

- [ ] `components/form/input-otp/BaseInputOtp.vue` (69)
- [ ] `components/form/input-otp/InputOtp.vue` (56)
- [ ] `components/form/input-otp/types.ts` (12)

</details>

<details><summary><code>form/input-password</code> · component · 3 file(s)</summary>

- [ ] `components/form/input-password/BaseInputPassword.vue` (51)
- [ ] `components/form/input-password/InputPassword.vue` (54)
- [ ] `components/form/input-password/types.ts` (11)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/input-text</code> · component · 3 file(s)</summary>

- [ ] `components/form/input-text/BaseInputText.vue` (87)
- [ ] `components/form/input-text/InputText.vue` (61)
- [ ] `components/form/input-text/types.ts` (13)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/multi-step-form</code> · component · 4 file(s)</summary>

- [ ] `components/form/multi-step-form/MultiStepForm.vue` (200)
- [ ] `components/form/multi-step-form/StepIndicator.vue` (111)
- [ ] `components/form/multi-step-form/index.ts` (10)
- [ ] `components/form/multi-step-form/types.ts` (68)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/phone</code> · component · 4 file(s)</summary>

- [ ] `components/form/phone/BasePhoneInput.vue` (246)
- [ ] `components/form/phone/PhoneInput.vue` (59)
- [ ] `components/form/phone/labels.ts` (12)
- [ ] `components/form/phone/types.ts` (16)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/radio</code> · component · 3 file(s)</summary>

- [ ] `components/form/radio/BaseRadio.vue` (65)
- [ ] `components/form/radio/Radio.vue` (49)
- [ ] `components/form/radio/types.ts` (13)

</details>

<details><summary><code>form/radio-group</code> · component · 4 file(s)</summary>

- [ ] `components/form/radio-group/BaseRadioGroup.vue` (88)
- [ ] `components/form/radio-group/RadioGroup.vue` (55)
- [ ] `components/form/radio-group/index.ts` (21)
- [ ] `components/form/radio-group/types.ts` (21)

</details>

<details><summary><code>form/select</code> · component · 2 file(s)</summary>

- [ ] `components/form/select/Select.vue` (98)
- [ ] `components/form/select/types.ts` (35)

</details>

<details><summary><code>form/shared</code> · component · 11 file(s)</summary>

- [ ] `components/form/shared/FieldShell.vue` (70)
- [ ] `components/form/shared/allowedTypesLabel.ts` (19)
- [ ] `components/form/shared/fileTypes.ts` (106)
- [ ] `components/form/shared/fileValidation.ts` (44)
- [ ] `components/form/shared/index.ts` (15)
- [ ] `components/form/shared/mediaDisplay.ts` (32)
- [ ] `components/form/shared/types.ts` (14)
- [ ] `components/form/shared/useBaseSlots.ts` (11)
- [ ] `components/form/shared/useFieldId.ts` (9)
- [ ] `components/form/shared/useFieldModel.ts` (19)
- [ ] `components/form/shared/useObjectUrls.ts` (38)

</details>

<details><summary><code>form/switch</code> · component · 3 file(s)</summary>

- [ ] `components/form/switch/BaseSwitch.vue` (78)
- [ ] `components/form/switch/Switch.vue` (56)
- [ ] `components/form/switch/types.ts` (18)

</details>

<details><summary><code>form/tags-input</code> · component · 3 file(s)</summary>

- [ ] `components/form/tags-input/BaseTagsInput.vue` (47)
- [ ] `components/form/tags-input/TagsInput.vue` (61)
- [ ] `components/form/tags-input/types.ts` (12)

</details>

<details><summary><code>form/textarea</code> · component · 3 file(s)</summary>

- [ ] `components/form/textarea/TextAreaWithMedia.vue` (275)
- [ ] `components/form/textarea/Textarea.vue` (50)
- [ ] `components/form/textarea/types.ts` (26)
- exports synced into `components/index.ts`

</details>

<details><summary><code>form/types</code> · component · 1 file(s)</summary>

- [ ] `components/form/types.ts` (34)

</details>

<details><summary><code>icon</code> · component · 2 file(s)</summary>

- [ ] `components/icon/Icon.vue` (17)
- [ ] `components/icon/index.ts` (32)

</details>

<details><summary><code>image</code> · component · 2 file(s)</summary>

- [ ] `components/image/Image.vue` (58)
- [ ] `components/image/placeholder.ts` (14)

</details>

<details><summary><code>infinite-scroll</code> · component · 1 file(s)</summary>

- [ ] `components/infinite-scroll/InfiniteScroll.vue` (135)
- exports synced into `components/index.ts`

</details>

<details><summary><code>lib/api</code> * · lib · 2 file(s)</summary>

- [ ] `lib/api/client.ts` (14)
- [ ] `lib/api/table.ts` (29)

</details>

<details><summary><code>lib/defineEnv</code> · lib · 1 file(s)</summary>

- [ ] `lib/defineEnv.ts` (33) — 2 eslint-disable

</details>

<details><summary><code>lib/errors</code> · lib · 1 file(s)</summary>

- [ ] `lib/errors/flattenErrors.ts` (52)

</details>

<details><summary><code>lib/labels</code> · lib · 1 file(s)</summary>

- [ ] `lib/labels.ts` (22)

</details>

<details><summary><code>lib/navigation</code> · lib · 1 file(s)</summary>

- [ ] `lib/navigation.ts` (32)

</details>

<details><summary><code>lib/query-client</code> · lib · 1 file(s)</summary>

- [ ] `lib/query-client.ts` (27)

</details>

<details><summary><code>lib/table</code> · lib · 6 file(s)</summary>

- [ ] `lib/table/config.ts` (37)
- [ ] `lib/table/derive.ts` (42)
- [ ] `lib/table/envelopeContract.ts` (103)
- [ ] `lib/table/index.ts` (20)
- [ ] `lib/table/mappingContract.ts` (185)
- [ ] `lib/table/types.ts` (77)

</details>

<details><summary><code>lib/test-ids</code> · lib · 1 file(s)</summary>

- [ ] `lib/test-ids.ts` (45)

</details>

<details><summary><code>lib/upload</code> · lib · 3 file(s)</summary>

- [ ] `lib/upload/config.ts` (22)
- [ ] `lib/upload/index.ts` (3)
- [ ] `lib/upload/types.ts` (28) — 1 eslint-disable

</details>

<details><summary><code>lib/yup</code> · lib · 5 file(s)</summary>

- [ ] `lib/yup/index.ts` (11)
- [ ] `lib/yup/locale.ts` (169)
- [ ] `lib/yup/messages.ts` (98)
- [ ] `lib/yup/methods.ts` (94)
- [ ] `lib/yup/translate.ts` (46)

</details>

<details><summary><code>PageWrapper</code> · component · 1 file(s)</summary>

- [ ] `components/PageWrapper.vue` (31)

</details>

<details><summary><code>placeholders</code> · component · 3 file(s)</summary>

- [ ] `components/placeholders/ComingSoonPlaceholder.vue` (18)
- [ ] `components/placeholders/EmptyPlaceholder.vue` (56)
- [ ] `components/placeholders/ErrorPlaceholder.vue` (87)
- exports synced into `components/index.ts`

</details>

<details><summary><code>StatusBadge</code> · component · 1 file(s)</summary>

- [ ] `components/StatusBadge.vue` (24)

</details>

<details><summary><code>Tabs</code> · component · 1 file(s)</summary>

- [ ] `components/Tabs.vue` (64)

</details>

<details><summary><code>tooltip</code> · component · 1 file(s)</summary>

- [ ] `components/tooltip/Tooltip.vue` (23)

</details>

<details><summary><code>types/api</code> · types · 1 file(s)</summary>

- [ ] `types/api.ts` (47)

</details>

<details><summary><code>types/global</code> A · ambient · 1 file(s)</summary>

- [ ] `types/global.d.ts` (24) — 1 eslint-disable

</details>

<details><summary><code>types/media</code> · types · 1 file(s)</summary>

- [ ] `types/media.ts` (20)

</details>

<details><summary><code>ui/accordion</code> · component · 5 file(s)</summary>

- [ ] `components/ui/accordion/Accordion.vue` (21)
- [ ] `components/ui/accordion/AccordionContent.vue` (24)
- [ ] `components/ui/accordion/AccordionItem.vue` (24)
- [ ] `components/ui/accordion/AccordionTrigger.vue` (35)
- [ ] `components/ui/accordion/index.ts` (5)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/avatar</code> · component · 4 file(s)</summary>

- [ ] `components/ui/avatar/Avatar.vue` (19)
- [ ] `components/ui/avatar/AvatarFallback.vue` (24)
- [ ] `components/ui/avatar/AvatarImage.vue` (13)
- [ ] `components/ui/avatar/index.ts` (4)

</details>

<details><summary><code>ui/button</code> · component · 2 file(s)</summary>

- [ ] `components/ui/button/Button.vue` (78)
- [ ] `components/ui/button/index.ts` (68)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/calendar</code> · component · 13 file(s)</summary>

- [ ] `components/ui/calendar/Calendar.vue` (211) — 2 `any`
- [ ] `components/ui/calendar/CalendarCell.vue` (29)
- [ ] `components/ui/calendar/CalendarCellTrigger.vue` (46)
- [ ] `components/ui/calendar/CalendarGrid.vue` (24)
- [ ] `components/ui/calendar/CalendarGridBody.vue` (13)
- [ ] `components/ui/calendar/CalendarGridHead.vue` (14)
- [ ] `components/ui/calendar/CalendarGridRow.vue` (24)
- [ ] `components/ui/calendar/CalendarHeadCell.vue` (24)
- [ ] `components/ui/calendar/CalendarHeader.vue` (24)
- [ ] `components/ui/calendar/CalendarHeading.vue` (31)
- [ ] `components/ui/calendar/CalendarNextButton.vue` (34)
- [ ] `components/ui/calendar/CalendarPrevButton.vue` (34)
- [ ] `components/ui/calendar/index.ts` (15)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/card</code> · component · 8 file(s)</summary>

- [ ] `components/ui/card/Card.vue` (23)
- [ ] `components/ui/card/CardAction.vue` (18)
- [ ] `components/ui/card/CardContent.vue` (15)
- [ ] `components/ui/card/CardDescription.vue` (15)
- [ ] `components/ui/card/CardFooter.vue` (15)
- [ ] `components/ui/card/CardHeader.vue` (23)
- [ ] `components/ui/card/CardTitle.vue` (15)
- [ ] `components/ui/card/index.ts` (8)

</details>

<details><summary><code>ui/chart</code> · component · 11 file(s)</summary>

- [ ] `components/ui/chart/ChartContainer.vue` (62)
- [ ] `components/ui/chart/ChartCrosshair.vue` (67)
- [ ] `components/ui/chart/ChartLegend.vue` (66)
- [ ] `components/ui/chart/ChartLegendContent.vue` (68)
- [ ] `components/ui/chart/ChartSingleTooltip.vue` (90)
- [ ] `components/ui/chart/ChartStyle.vue` (38)
- [ ] `components/ui/chart/ChartTooltip.vue` (37)
- [ ] `components/ui/chart/ChartTooltipContent.vue` (132) — 1 TODO/FIXME
- [ ] `components/ui/chart/index.ts` (50)
- [ ] `components/ui/chart/interface.ts` (84)
- [ ] `components/ui/chart/utils.ts` (45)

</details>

<details><summary><code>ui/chart-area</code> · component · 2 file(s)</summary>

- [ ] `components/ui/chart-area/AreaChart.vue` (216)
- [ ] `components/ui/chart-area/index.ts` (3)

</details>

<details><summary><code>ui/chart-bar</code> · component · 2 file(s)</summary>

- [ ] `components/ui/chart-bar/BarChart.vue` (182)
- [ ] `components/ui/chart-bar/index.ts` (3)

</details>

<details><summary><code>ui/chart-donut</code> · component · 2 file(s)</summary>

- [ ] `components/ui/chart-donut/DonutChart.vue` (244)
- [ ] `components/ui/chart-donut/index.ts` (3)

</details>

<details><summary><code>ui/chart-line</code> · component · 2 file(s)</summary>

- [ ] `components/ui/chart-line/LineChart.vue` (158)
- [ ] `components/ui/chart-line/index.ts` (3)

</details>

<details><summary><code>ui/checkbox</code> · component · 2 file(s)</summary>

- [ ] `components/ui/checkbox/Checkbox.vue` (92)
- [ ] `components/ui/checkbox/index.ts` (2)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/combobox</code> · component · 15 file(s)</summary>

- [ ] `components/ui/combobox/Combobox.vue` (304)
- [ ] `components/ui/combobox/ComboboxAnchor.vue` (21)
- [ ] `components/ui/combobox/ComboboxCancel.vue` (24)
- [ ] `components/ui/combobox/ComboboxContent.vue` (30)
- [ ] `components/ui/combobox/ComboboxEmpty.vue` (24)
- [ ] `components/ui/combobox/ComboboxInput.vue` (30)
- [ ] `components/ui/combobox/ComboboxItem.vue` (30)
- [ ] `components/ui/combobox/ComboboxItemIndicator.vue` (21)
- [ ] `components/ui/combobox/ComboboxPortal.vue` (15)
- [ ] `components/ui/combobox/ComboboxRoot.vue` (16)
- [ ] `components/ui/combobox/ComboboxTrigger.vue` (29)
- [ ] `components/ui/combobox/ComboboxViewport.vue` (21)
- [ ] `components/ui/combobox/comboboxStyles.ts` (11)
- [ ] `components/ui/combobox/index.ts` (13)
- [ ] `components/ui/combobox/useComboboxSelection.ts` (73)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/dialog</code> · component · 12 file(s)</summary>

- [ ] `components/ui/dialog/Dialog.vue` (102)
- [ ] `components/ui/dialog/DialogClose.vue` (21)
- [ ] `components/ui/dialog/DialogContent.vue` (64)
- [ ] `components/ui/dialog/DialogDescription.vue` (23)
- [ ] `components/ui/dialog/DialogFooter.vue` (28)
- [ ] `components/ui/dialog/DialogHeader.vue` (23)
- [ ] `components/ui/dialog/DialogOverlay.vue` (27)
- [ ] `components/ui/dialog/DialogRoot.vue` (16)
- [ ] `components/ui/dialog/DialogScrollContent.vue` (68)
- [ ] `components/ui/dialog/DialogTitle.vue` (24)
- [ ] `components/ui/dialog/DialogTrigger.vue` (14)
- [ ] `components/ui/dialog/index.ts` (10)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/dropdown-menu</code> · component · 15 file(s)</summary>

- [ ] `components/ui/dropdown-menu/DropdownMenu.vue` (16)
- [ ] `components/ui/dropdown-menu/DropdownMenuCheckboxItem.vue` (40)
- [ ] `components/ui/dropdown-menu/DropdownMenuContent.vue` (42)
- [ ] `components/ui/dropdown-menu/DropdownMenuGroup.vue` (13)
- [ ] `components/ui/dropdown-menu/DropdownMenuItem.vue` (61)
- [ ] `components/ui/dropdown-menu/DropdownMenuLabel.vue` (26)
- [ ] `components/ui/dropdown-menu/DropdownMenuRadioGroup.vue` (16)
- [ ] `components/ui/dropdown-menu/DropdownMenuRadioItem.vue` (41)
- [ ] `components/ui/dropdown-menu/DropdownMenuSeparator.vue` (24)
- [ ] `components/ui/dropdown-menu/DropdownMenuShortcut.vue` (18)
- [ ] `components/ui/dropdown-menu/DropdownMenuSub.vue` (16)
- [ ] `components/ui/dropdown-menu/DropdownMenuSubContent.vue` (30)
- [ ] `components/ui/dropdown-menu/DropdownMenuSubTrigger.vue` (33)
- [ ] `components/ui/dropdown-menu/DropdownMenuTrigger.vue` (15)
- [ ] `components/ui/dropdown-menu/index.ts` (17)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/form</code> · component · 8 file(s)</summary>

- [ ] `components/ui/form/FormControl.vue` (18)
- [ ] `components/ui/form/FormDescription.vue` (22)
- [ ] `components/ui/form/FormItem.vue` (21)
- [ ] `components/ui/form/FormLabel.vue` (28)
- [ ] `components/ui/form/FormMessage.vue` (24)
- [ ] `components/ui/form/index.ts` (8)
- [ ] `components/ui/form/injectionKeys.ts` (4)
- [ ] `components/ui/form/useFormField.ts` (30)

</details>

<details><summary><code>ui/input</code> · component · 2 file(s)</summary>

- [ ] `components/ui/input/Input.vue` (36)
- [ ] `components/ui/input/index.ts` (10)

</details>

<details><summary><code>ui/input-otp</code> · component · 5 file(s)</summary>

- [ ] `components/ui/input-otp/InputOTP.vue` (29)
- [ ] `components/ui/input-otp/InputOTPGroup.vue` (19)
- [ ] `components/ui/input-otp/InputOTPSeparator.vue` (18)
- [ ] `components/ui/input-otp/InputOTPSlot.vue` (43)
- [ ] `components/ui/input-otp/index.ts` (5)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/label</code> · component · 2 file(s)</summary>

- [ ] `components/ui/label/Label.vue` (27)
- [ ] `components/ui/label/index.ts` (2)

</details>

<details><summary><code>ui/native-select</code> · component · 4 file(s)</summary>

- [ ] `components/ui/native-select/NativeSelect.vue` (57)
- [ ] `components/ui/native-select/NativeSelectOptGroup.vue` (16)
- [ ] `components/ui/native-select/NativeSelectOption.vue` (16)
- [ ] `components/ui/native-select/index.ts` (4)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/number-field</code> · component · 6 file(s)</summary>

- [ ] `components/ui/number-field/NumberField.vue` (21)
- [ ] `components/ui/number-field/NumberFieldContent.vue` (22)
- [ ] `components/ui/number-field/NumberFieldDecrement.vue` (32)
- [ ] `components/ui/number-field/NumberFieldIncrement.vue` (32)
- [ ] `components/ui/number-field/NumberFieldInput.vue` (24)
- [ ] `components/ui/number-field/index.ts` (6)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/pagination</code> · component · 9 file(s)</summary>

- [ ] `components/ui/pagination/Pagination.vue` (29)
- [ ] `components/ui/pagination/PaginationContent.vue` (23)
- [ ] `components/ui/pagination/PaginationEllipsis.vue` (29)
- [ ] `components/ui/pagination/PaginationFirst.vue` (38)
- [ ] `components/ui/pagination/PaginationItem.vue` (45)
- [ ] `components/ui/pagination/PaginationLast.vue` (39)
- [ ] `components/ui/pagination/PaginationNext.vue` (39)
- [ ] `components/ui/pagination/PaginationPrevious.vue` (39)
- [ ] `components/ui/pagination/index.ts` (9)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/popover</code> · component · 6 file(s)</summary>

- [ ] `components/ui/popover/Popover.vue` (53)
- [ ] `components/ui/popover/PopoverAnchor.vue` (13)
- [ ] `components/ui/popover/PopoverContent.vue` (55)
- [ ] `components/ui/popover/PopoverRoot.vue` (16)
- [ ] `components/ui/popover/PopoverTrigger.vue` (13)
- [ ] `components/ui/popover/index.ts` (6)

</details>

<details><summary><code>ui/radio-group</code> · component · 3 file(s)</summary>

- [ ] `components/ui/radio-group/RadioGroup.vue` (26)
- [ ] `components/ui/radio-group/RadioGroupItem.vue` (38)
- [ ] `components/ui/radio-group/index.ts` (3)

</details>

<details><summary><code>ui/skeleton</code> · component · 2 file(s)</summary>

- [ ] `components/ui/skeleton/Skeleton.vue` (15)
- [ ] `components/ui/skeleton/index.ts` (2)

</details>

<details><summary><code>ui/sonner</code> · component · 3 file(s)</summary>

- [ ] `components/ui/sonner/CustomToast.vue` (74)
- [ ] `components/ui/sonner/Sonner.vue` (33)
- [ ] `components/ui/sonner/index.ts` (3)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/switch</code> · component · 2 file(s)</summary>

- [ ] `components/ui/switch/Switch.vue` (83)
- [ ] `components/ui/switch/index.ts` (2)

</details>

<details><summary><code>ui/table</code> · component · 11 file(s)</summary>

- [ ] `components/ui/table/Table.vue` (32)
- [ ] `components/ui/table/TableBody.vue` (15)
- [ ] `components/ui/table/TableCaption.vue` (15)
- [ ] `components/ui/table/TableCell.vue` (23)
- [ ] `components/ui/table/TableEmpty.vue` (34)
- [ ] `components/ui/table/TableFooter.vue` (18)
- [ ] `components/ui/table/TableHead.vue` (23)
- [ ] `components/ui/table/TableHeader.vue` (15)
- [ ] `components/ui/table/TableRow.vue` (18)
- [ ] `components/ui/table/index.ts` (10)
- [ ] `components/ui/table/utils.ts` (9)

</details>

<details><summary><code>ui/tags-input</code> · component · 6 file(s)</summary>

- [ ] `components/ui/tags-input/TagsInput.vue` (33)
- [ ] `components/ui/tags-input/TagsInputInput.vue` (26)
- [ ] `components/ui/tags-input/TagsInputItem.vue` (29)
- [ ] `components/ui/tags-input/TagsInputItemDelete.vue` (31)
- [ ] `components/ui/tags-input/TagsInputItemText.vue` (23)
- [ ] `components/ui/tags-input/index.ts` (6)
- exports synced into `components/index.ts`

</details>

<details><summary><code>ui/textarea</code> · component · 2 file(s)</summary>

- [ ] `components/ui/textarea/Textarea.vue` (36)
- [ ] `components/ui/textarea/index.ts` (2)

</details>

<details><summary><code>ui/tooltip</code> · component · 5 file(s)</summary>

- [ ] `components/ui/tooltip/Tooltip.vue` (16)
- [ ] `components/ui/tooltip/TooltipContent.vue` (46)
- [ ] `components/ui/tooltip/TooltipProvider.vue` (15)
- [ ] `components/ui/tooltip/TooltipTrigger.vue` (13)
- [ ] `components/ui/tooltip/index.ts` (5)

</details>

<details><summary><code>utils/apiError</code> · util · 1 file(s)</summary>

- [ ] `utils/apiError.ts` (88)

</details>

<details><summary><code>utils/clipboard</code> · util · 1 file(s)</summary>

- [ ] `utils/clipboard.ts` (11)

</details>

<details><summary><code>utils/countries</code> · util · 1 file(s)</summary>

- [ ] `utils/countries.ts` (37)

</details>

<details><summary><code>utils/device</code> · util · 1 file(s)</summary>

- [ ] `utils/device.ts` (24)

</details>

<details><summary><code>utils/extractUrlDetails</code> · util · 1 file(s)</summary>

- [ ] `utils/extractUrlDetails.ts` (35) — 1 eslint-disable

</details>

<details><summary><code>utils/format</code> · util · 11 file(s)</summary>

- [ ] `utils/format/currency.ts` (39)
- [ ] `utils/format/date.ts` (189)
- [ ] `utils/format/decimal.ts` (124)
- [ ] `utils/format/duration.ts` (68)
- [ ] `utils/format/fileSize.ts` (64)
- [ ] `utils/format/index.ts` (10)
- [ ] `utils/format/list.ts` (28)
- [ ] `utils/format/number.ts` (68)
- [ ] `utils/format/pattern.ts` (90)
- [ ] `utils/format/shared.ts` (103)
- [ ] `utils/format/text.ts` (64)

</details>

<details><summary><code>utils/index</code> · util · 1 file(s)</summary>

- [ ] `utils/index.ts` (7)

</details>

<details><summary><code>utils/openExternalLink</code> · util · 1 file(s)</summary>

- [ ] `utils/openExternalLink.ts` (44)

</details>

<details><summary><code>utils/sonnerNotifier</code> · util · 1 file(s)</summary>

- [ ] `utils/sonnerNotifier.ts` (82)

</details>

<details><summary><code>utils/toast</code> · util · 1 file(s)</summary>

- [ ] `utils/toast.ts` (44) — 1 eslint-disable

</details>

