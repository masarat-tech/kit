<script setup lang="ts">
  // The install box: the CLI command for each package manager, and the manual way (the files the
  // CLI would copy, included by the page from the generated list).
  import { computed, ref } from 'vue';

  // `core`: the item ships in the kit-core package, so nothing is copied: the box installs the package.
  const props = defineProps<{ item: string; core?: boolean }>();
  const managers = {
    pnpm: (args: string) => `pnpm dlx @masarat-tech/kit ${args}`,
    npm: (args: string) => `npx @masarat-tech/kit ${args}`,
    yarn: (args: string) => `yarn dlx @masarat-tech/kit ${args}`,
    bun: (args: string) => `bunx @masarat-tech/kit ${args}`,
  } as const;
  const corePackage = '@masarat-tech/kit-core';
  const coreManagers = {
    pnpm: `pnpm add ${corePackage}`,
    npm: `npm install ${corePackage}`,
    yarn: `yarn add ${corePackage}`,
    bun: `bun add ${corePackage}`,
  } as const;
  type Manager = keyof typeof managers;

  const mode = ref<'cli' | 'manual'>('cli');
  const manager = ref<Manager>('pnpm');
  const command = computed(() => (props.core ? coreManagers[manager.value] : managers[manager.value](`add ${props.item}`)));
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
      <button v-if="$slots.manual && !core" type="button" role="tab" :aria-selected="mode === 'manual'" @click="mode = 'manual'">Manual</button>
    </div>
    <div v-show="mode === 'cli'" class="kit-install-cli">
      <div class="kit-install-managers">
        <button v-for="(_, name) in managers" :key="name" type="button" :aria-pressed="manager === name" @click="manager = name">{{ name }}</button>
      </div>
      <div class="kit-install-command">
        <code>{{ command }}</code>
        <button type="button" class="kit-copy" :aria-label="copied ? 'Copied' : 'Copy the command'" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
      </div>
      <p v-if="core" class="kit-install-note">
        Nothing is copied into your project. Import it from the package: <code>{{ corePackage }}/{{ item }}</code>. <code>kit add</code> installs the package for you when another piece needs it.
      </p>
      <p v-else class="kit-install-note">Copies the files into <code>src/</code>, adds what they need, and installs the packages.</p>
    </div>
    <div v-if="$slots.manual && !core" v-show="mode === 'manual'" class="kit-install-manual">
      <p>Copy each file into the same path under your <code>src/</code>.</p>
      <slot name="manual" />
    </div>
  </div>
</template>
