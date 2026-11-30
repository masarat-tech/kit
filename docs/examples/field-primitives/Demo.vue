<script setup lang="ts">
  import { ref } from 'vue';
  import { Checkbox } from '@/components/ui/checkbox';
  import { Input } from '@/components/ui/input';
  import { Label } from '@/components/ui/label';
  import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
  import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
  import { Switch } from '@/components/ui/switch';
  import { Textarea } from '@/components/ui/textarea';

  const name = ref('');
  const notes = ref('');
  const agree = ref(false);
  const plan = ref('free');
  const alerts = ref(true);
  const size = ref('m');
</script>

<template>
  <div class="grid w-full max-w-xl gap-5 sm:grid-cols-2">
    <div class="flex flex-col gap-2">
      <Label for="p-name">Input</Label>
      <Input id="p-name" v-model="name" placeholder="Your name" />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="p-size">Native select</Label>
      <NativeSelect id="p-size" v-model="size">
        <NativeSelectOption value="s">Small</NativeSelectOption>
        <NativeSelectOption value="m">Medium</NativeSelectOption>
        <NativeSelectOption value="l">Large</NativeSelectOption>
      </NativeSelect>
    </div>
    <div class="flex flex-col gap-2 sm:col-span-2">
      <Label for="p-notes">Textarea</Label>
      <Textarea id="p-notes" v-model="notes" placeholder="Anything else?" />
    </div>
    <div class="flex items-center gap-2">
      <Checkbox id="p-agree" v-model="agree" />
      <Label for="p-agree">Checkbox</Label>
    </div>
    <div class="flex items-center gap-2">
      <Switch id="p-alerts" v-model="alerts" />
      <Label for="p-alerts">Switch</Label>
    </div>
    <RadioGroup v-model="plan" class="flex gap-4 sm:col-span-2">
      <div v-for="option in ['free', 'pro']" :key="option" class="flex items-center gap-2">
        <RadioGroupItem :id="`p-${option}`" :value="option" />
        <Label :for="`p-${option}`" class="capitalize">{{ option }}</Label>
      </div>
    </RadioGroup>
  </div>
</template>
