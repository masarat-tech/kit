<script setup lang="ts">
  // Props, events and slots of a component, read from its code by scripts/sync.mjs, so this table
  // cannot drift from the component.
  import api from '../generated/api.json';

  interface Entry {
    name: string;
    type: string;
    required?: boolean;
    default?: string;
    description: string;
  }
  interface Api {
    props: Entry[];
    events: Entry[];
    slots: Entry[];
  }

  const props = defineProps<{ file: string }>();
  const component = (api as Record<string, Api>)[props.file];
</script>

<template>
  <div v-if="component" class="kit-props">
    <table v-if="component.props.length">
      <thead>
        <tr><th>Prop</th><th>Type</th><th>Default</th></tr>
      </thead>
      <tbody>
        <tr v-for="prop in component.props" :key="prop.name">
          <td><code>{{ prop.name }}</code><span v-if="prop.required" class="kit-required" title="Required">*</span><div v-if="prop.description" class="kit-props-description">{{ prop.description }}</div></td>
          <td><code class="kit-type">{{ prop.type }}</code></td>
          <td><code v-if="prop.default">{{ prop.default }}</code><span v-else>—</span></td>
        </tr>
      </tbody>
    </table>
    <template v-for="group in (['events', 'slots'] as const)" :key="group">
      <table v-if="component[group].length">
        <thead>
          <tr><th>{{ group === 'events' ? 'Event' : 'Slot' }}</th><th>Payload</th></tr>
        </thead>
        <tbody>
          <tr v-for="entry in component[group]" :key="entry.name">
            <td><code>{{ entry.name }}</code></td>
            <td><code class="kit-type">{{ entry.type }}</code></td>
          </tr>
        </tbody>
      </table>
    </template>
  </div>
  <p v-else class="kit-missing">No component at {{ file }}.</p>
</template>
