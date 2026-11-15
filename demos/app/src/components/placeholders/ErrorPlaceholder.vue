<script setup lang="ts">
  import { TEST_IDS } from '@/lib/test-ids';
  import { cn } from '@/utils';
  import type { HTMLAttributes } from 'vue';
  import { Icon, Image, Button } from '@/components';
  import type { ButtonVariants } from '@/components/ui/button';

  defineOptions({
    inheritAttrs: false,
  });

  withDefaults(
    defineProps<{
      title?: string;
      description?: string;
      /** Icon class, shown when there is no `image`. */
      icon?: string;
      iconClass?: HTMLAttributes['class'];
      /** Illustration URL. Wins over `icon`. */
      image?: string;
      imageAlt?: string;
      imageClass?: HTMLAttributes['class'];
      buttonLabel?: string;
      buttonVariant?: ButtonVariants['variant'];
      buttonSize?: ButtonVariants['size'];
      buttonAction?: () => void;
      testId?: string;
      darkMode?: boolean;
    }>(),
    {
      title: 'Failed to load data',
      description: 'An error occurred while fetching the data. Please try again.',
      icon: 'hugeicons--alert-02',
      iconClass: '',
      image: undefined,
      imageAlt: '',
      imageClass: '',
      buttonLabel: 'Retry',
      buttonVariant: 'default',
      buttonSize: 'lg',
      buttonAction: undefined,
      testId: TEST_IDS.table.retry,
      darkMode: false,
    }
  );
</script>

<template>
  <div
    :class="cn('flex flex-col items-center justify-center gap-6 py-8 text-center', $attrs.class)"
  >
    <slot name="image">
      <Image v-if="image" :src="image" :alt="imageAlt" :class="cn('size-36', imageClass)" />
      <Icon
        v-else-if="icon"
        :icon="icon"
        :class="cn('text-foreground-placeholder size-32', iconClass)"
      />
    </slot>

    <div class="space-y-2 text-center">
      <p class="text-foreground text-xl font-bold" :class="{ 'text-white': darkMode }">
        {{ title }}
      </p>

      <p
        class="text-foreground-caption text-sm font-medium"
        :class="{ 'text-neutral-400': darkMode }"
      >
        {{ description }}
      </p>
    </div>

    <slot name="action">
      <Button
        v-if="buttonLabel && buttonAction"
        :variant="buttonVariant"
        :size="buttonSize"
        :test-id="testId"
        @click="buttonAction"
      >
        {{ buttonLabel }}
      </Button>
    </slot>
  </div>
</template>
