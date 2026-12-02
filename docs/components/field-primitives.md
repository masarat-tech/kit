---
title: Field primitives
---

# Field primitives

The bare controls the [form fields](/forms/overview) are built from, styled with the kit's tokens: no label, hint, error or form binding. Use them where a field would be too much (a table cell, a toolbar), or to build a field of your own.

<Example name="field-primitives/Demo" />

In a form, prefer the fields (`Field.Text`, `Field.Checkbox`…): they add the label, the error message and the binding to vee-validate.

## The pieces

Each is its own item, imported from `@/components/ui/<name>`:

| Item | Exports | Used by |
| --- | --- | --- |
| `ui/input` | `Input` | Text, password, phone, colour fields |
| `ui/textarea` | `Textarea` | Textarea field |
| `ui/label` | `Label` | Every field |
| `ui/checkbox` | `Checkbox` (`size`, `shape`) | Checkbox fields |
| `ui/switch` | `Switch` (`size`) | Switch field |
| `ui/radio-group` | `RadioGroup`, `RadioGroupItem` | Radio fields |
| `ui/native-select` | `NativeSelect`, `NativeSelectOption`, `NativeSelectOptGroup` | A plain `<select>` |
| `ui/number-field` | `NumberField`, `NumberFieldContent`, `NumberFieldInput`, `NumberFieldIncrement`, `NumberFieldDecrement` | Number field |
| `ui/input-otp` | `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator` | One-time code field |
| `ui/tags-input` | `TagsInput`, `TagsInputInput`, `TagsInputItem`, `TagsInputItemText`, `TagsInputItemDelete` | Tags field |
| `ui/form` | `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage` | The field shell: label, hint and error bound to vee-validate |
| `ui/tooltip` | `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` | The [tooltip](/components/tooltip) |

Install any of them the same way:

<Install item="ui/input ui/label ui/checkbox ui/switch" />

All take `v-model`. The reka-ui based ones (checkbox, switch, radio group, number field, tags input, tooltip) take the props of their [reka-ui component](https://reka-ui.com/docs/components/checkbox).

## Tooltip

For a tooltip with its own placement or delay:

```vue
<TooltipProvider :delay-duration="200">
  <Tooltip>
    <TooltipTrigger as-child><Button size="icon" icon="hugeicons--info-circle" aria-label="Help" test-id="help" /></TooltipTrigger>
    <TooltipContent side="right" :side-offset="8">What this setting changes</TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## API

### Checkbox

<Props file="ui/checkbox/Checkbox.vue" />

### Switch

<Props file="ui/switch/Switch.vue" />

### NumberField

<Props file="ui/number-field/NumberField.vue" />

### TagsInput

<Props file="ui/tags-input/TagsInput.vue" />
