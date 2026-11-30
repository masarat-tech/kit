<script setup lang="ts">
  // The install box: the CLI command for each package manager, and the manual way (the files the
  // CLI would copy, included by the page from the generated list).
  import { computed, ref } from 'vue';

  const props = defineProps<{ item: string }>();
  const managers = {
    pnpm: (args: string) => `pnpm dlx @masarat-tech/kit ${args}`,
    npm: (args: string) => `npx @masarat-tech/kit ${args}`,
    yarn: (args: string) => `yarn dlx @masarat-tech/kit ${args}`,
    bun: (args: string) => `bunx @masarat-tech/kit ${args}`,
  } as const;
  type Manager = keyof typeof managers;

  const mode = ref<'cli' | 'manual'>('cli');
  const manager = ref<Manager>('pnpm');
  const command = computed(() => managers[manager.value](`add ${props.item}`));
  const copied = ref(false);
  async function copy() {
    await navigator.clipboard.writeText(command.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  }
</script>

<template>
  <div class="kit-install">
    <div class="kit-demo-tabs" role="tablist">
      <button type="button" role="tab" :aria-selected="mode === 'cli'" @click="mode = 'cli'">CLI</button>
      <button v-if="$slots.manual" type="button" role="tab" :aria-selected="mode === 'manual'" @click="mode = 'manual'">Manual</button>
    </div>
    <div v-show="mode === 'cli'" class="kit-install-cli">
      <div class="kit-install-managers">
        <button v-for="(_, name) in managers" :key="name" type="button" :aria-pressed="manager === name" @click="manager = name">{{ name }}</button>
      </div>
      <div class="kit-install-command">
        <code>{{ command }}</code>
        <button type="button" class="kit-copy" :aria-label="copied ? 'Copied' : 'Copy the command'" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
      </div>
      <p class="kit-install-note">Copies the files into <code>src/</code>, adds what they need, and installs the packages.</p>
    </div>
    <div v-if="$slots.manual" v-show="mode === 'manual'" class="kit-install-manual">
      <p>Copy each file into the same path under your <code>src/</code>.</p>
      <slot name="manual" />
    </div>
  </div>
</template>
