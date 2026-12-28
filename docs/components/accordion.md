---
title: Accordion
---

# Accordion

Sections that open and close, for FAQs and long settings pages. Built on [[vue:reka-ui|react:Radix UI]], so arrow keys, Home and End work.

<Example name="accordion/Demo" />

## Installation

<Install item="ui/accordion" />

## Usage

<!--vue-->
```vue
<Accordion type="single" collapsible>
  <AccordionItem value="shipping">
    <AccordionTrigger>Shipping</AccordionTrigger>
    <AccordionContent>Orders ship within two days.</AccordionContent>
  </AccordionItem>
</Accordion>
```
<!--/vue-->
<!--react-->
```tsx
<Accordion type="single" collapsible>
  <AccordionItem value="shipping">
    <AccordionTrigger>Shipping</AccordionTrigger>
    <AccordionContent>Orders ship within two days.</AccordionContent>
  </AccordionItem>
</Accordion>
```
<!--/react-->

`type="single"` opens one section at a time (`collapsible` lets it close again); `type="multiple"` opens any number. <!--vue-->
`[[vue:default-value|react:defaultValue]]` opens sections at first; `[[vue:v-model|react:value]]` controls them. Props are [reka-ui's Accordion](https://reka-ui.com/docs/components/accordion).
<!--/vue-->
<!--react-->
`defaultValue` opens sections at first; `value` with `onValueChange` controls them. `AccordionTrigger` takes an `icon` to replace the chevron. Props are [Radix UI's Accordion](https://www.radix-ui.com/primitives/docs/components/accordion).
<!--/react-->
