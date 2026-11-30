---
title: Accordion
---

# Accordion

Sections that open and close, for FAQs and long settings pages. Built on reka-ui, so arrow keys, Home and End work.

<Example name="accordion/Demo" />

## Installation

<Install item="ui/accordion" />

## Usage

```vue
<Accordion type="single" collapsible>
  <AccordionItem value="shipping">
    <AccordionTrigger>Shipping</AccordionTrigger>
    <AccordionContent>Orders ship within two days.</AccordionContent>
  </AccordionItem>
</Accordion>
```

`type="single"` opens one section at a time (`collapsible` lets it close again); `type="multiple"` opens any number. `default-value` opens sections at first; `v-model` controls them. Props are [reka-ui's Accordion](https://reka-ui.com/docs/components/accordion).
