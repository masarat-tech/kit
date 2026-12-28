---
title: Field primitives
---

# Field primitives

The bare controls the [form fields](/forms/overview) are built from, styled with the kit's tokens: no label, hint, error or form binding. Use them where a field would be too much (a table cell, a toolbar), or to build a field of your own.

<Example name="field-primitives/Demo" />

In a form, prefer the fields (`Field.Text`, `Field.Checkbox`…): they add the label, the error message and the binding to [[vue:vee-validate|react:react-hook-form]].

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
| `ui/number-field` | [[vue:`NumberField`, `NumberFieldContent`, `NumberFieldInput`, `NumberFieldIncrement`, `NumberFieldDecrement`|react:`NumberField`]] | Number field |
| `ui/input-otp` | `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator` | One-time code field |
| `ui/tags-input` | [[vue:`TagsInput`, `TagsInputInput`, `TagsInputItem`, `TagsInputItemText`, `TagsInputItemDelete`|react:`TagsInput`]] | Tags field |
| `ui/form` | [[vue:`FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`|react:`Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`]] | The field shell: label, hint and error bound to [[vue:vee-validate|react:react-hook-form]] |
| `ui/tooltip` | `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` | The [tooltip](/components/tooltip) |

Install any of them the same way:

<Install item="ui/input ui/label ui/checkbox ui/switch" />

<!--vue-->
All take `[[vue:v-model|react:value]]`. The reka-ui based ones (checkbox, switch, radio group, number field, tags input, tooltip) take the props of their [reka-ui component](https://reka-ui.com/docs/components/checkbox).
<!--/vue-->
<!--react-->
The text controls take the props of their HTML element (`value` and `onChange`). The Radix UI based ones (checkbox, switch, radio group, tooltip) take the props of their [Radix UI component](https://www.radix-ui.com/primitives/docs/components/checkbox): `checked` and `onCheckedChange`, `value` and `onValueChange`. `NumberField` and `TagsInput` take `value` and `onValueChange`.
<!--/react-->

## Tooltip

For a tooltip with its own placement or delay:

<!--vue-->
```vue
<TooltipProvider :delay-duration="200">
  <Tooltip>
    <TooltipTrigger as-child><Button size="icon" icon="hugeicons--info-circle" aria-label="Help" test-id="help" /></TooltipTrigger>
    <TooltipContent side="right" :side-offset="8">What this setting changes</TooltipContent>
  </Tooltip>
</TooltipProvider>
```
<!--/vue-->
<!--react-->
```tsx
<TooltipProvider delayDuration={200}>
  <Tooltip>
    <TooltipTrigger asChild><Button size="icon" icon="hugeicons--info-circle" aria-label="Help" testId="help" /></TooltipTrigger>
    <TooltipContent side="right" sideOffset={8}>What this setting changes</TooltipContent>
  </Tooltip>
</TooltipProvider>
```
<!--/react-->

## API

### Checkbox

<!--vue-->
<Props file="ui/checkbox/Checkbox.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/checkbox" />
<!--/react-->

### Switch

<!--vue-->
<Props file="ui/switch/Switch.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/switch" />
<!--/react-->

### NumberField

<!--vue-->
<Props file="ui/number-field/NumberField.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/number-field" />
<!--/react-->

### TagsInput

<!--vue-->
<Props file="ui/tags-input/TagsInput.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/tags-input" />
<!--/react-->
