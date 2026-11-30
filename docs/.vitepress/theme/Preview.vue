<script setup lang="ts">
  // A live example and its source, like shadcn's Preview / Code tabs. A page writes
  // `<Example name="button/Sizes" />`; the config expands it to this component with the source in
  // the `code` slot (included with `<<<`, so it is highlighted at build) and the example loaded here.
  import { defineAsyncComponent, ref, type Component } from 'vue';

  const examples = import.meta.glob<{ default: Component }>('../../examples/**/*.vue');
  const props = withDefaults(defineProps<{ name?: string; align?: 'center' | 'start' }>(), { name: undefined, align: 'center' });
  const loader = props.name ? examples[`../../examples/${props.name}.vue`] : undefined;
  const example = loader ? defineAsyncComponent(loader) : undefined;
  const tab = ref<'preview' | 'code'>('preview');
</script>

<template>
  <div class="kit-demo">
    <div class="kit-demo-tabs" role="tablist">
      <button type="button" role="tab" :aria-selected="tab === 'preview'" @click="tab = 'preview'">Preview</button>
      <button type="button" role="tab" :aria-selected="tab === 'code'" @click="tab = 'code'">Code</button>
    </div>
    <div v-show="tab === 'preview'" class="kit-preview" :class="`kit-preview-${align}`">
      <!-- The kit is for browser apps (no SSR), so examples render in the browser only. -->
      <ClientOnly v-if="example"><component :is="example" /></ClientOnly>
      <p v-else-if="name" class="kit-missing">No example at examples/{{ name }}.vue</p>
      <slot v-else />
    </div>
    <div v-show="tab === 'code'" class="kit-demo-code"><slot name="code" /></div>
  </div>
</template>
