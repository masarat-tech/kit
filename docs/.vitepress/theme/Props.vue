<script setup lang="ts">
  // Props (and, for Vue, events and slots) of a component, read from its code by scripts/sync.mjs, so
  // this table cannot drift from the component. `file` is a Vue component, `item` a React kit item.
  import api from '../generated/api.json';
  import reactApi from '../generated/api-react.json';

  interface Entry {
    name: string;
    type: string;
    required?: boolean;
    default?: string;
    description: string;
  }
  interface Group {
    name?: string;
    props: Entry[];
    events: Entry[];
    slots: Entry[];
    also?: string[];
  }

  // `type` picks one of the props types of a React item that exports several.
  const props = defineProps<{ file?: string; item?: string; type?: string }>();
  const vueApi = props.file ? (api as Record<string, Omit<Group, 'also'>>)[props.file] : undefined;
  const reactGroups = props.item ? (reactApi as Record<string, { props: { name: string; members: Entry[]; also: string[] }[] }>)[props.item]?.props : undefined;
  // One block per props type: a Vue component has one; a React item can export several.
  const groups: Group[] = vueApi ? [vueApi] : (reactGroups ?? []).filter((group) => !props.type || group.name === props.type).map((group) => ({ name: group.name, props: group.members, events: [], slots: [], also: group.also }));
</script>

<template>
  <p v-if="!groups.length" class="kit-missing">No component at {{ file ?? item }}.</p>
  <div v-for="group in groups" :key="group.name ?? 'props'" class="kit-props">
    <h4 v-if="groups.length > 1" class="kit-props-name">{{ group.name }}</h4>
    <table v-if="group.props.length">
      <thead>
        <tr><th>Prop</th><th>Type</th><th>Default</th></tr>
      </thead>
      <tbody>
        <tr v-for="prop in group.props" :key="prop.name">
          <td><code>{{ prop.name }}</code><span v-if="prop.required" class="kit-required" title="Required">*</span><div v-if="prop.description" class="kit-props-description">{{ prop.description }}</div></td>
          <td><code class="kit-type">{{ prop.type }}</code></td>
          <td><code v-if="prop.default">{{ prop.default }}</code><span v-else>—</span></td>
        </tr>
      </tbody>
    </table>
    <template v-for="kind in (['events', 'slots'] as const)" :key="kind">
      <table v-if="group[kind].length">
        <thead>
          <tr><th>{{ kind === 'events' ? 'Event' : 'Slot' }}</th><th>Payload</th></tr>
        </thead>
        <tbody>
          <tr v-for="entry in group[kind]" :key="entry.name">
            <td><code>{{ entry.name }}</code></td>
            <td><code class="kit-type">{{ entry.type }}</code></td>
          </tr>
        </tbody>
      </table>
    </template>
    <p v-if="group.also?.length" class="kit-props-also">Also accepts: <template v-for="(note, index) in group.also" :key="note"><code>{{ note }}</code><template v-if="index < group.also.length - 1">, </template></template>.</p>
  </div>
</template>
