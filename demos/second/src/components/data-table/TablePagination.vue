<script setup lang="ts">
  import type { CursorMeta, Meta } from '@/types/api';
  import { computed } from 'vue';
  import { Button, Icon } from '@/components';
  import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationFirst,
    PaginationItem,
    PaginationLast,
    PaginationNext,
    PaginationPrevious,
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
  } from '@/components';
  import { TEST_IDS } from '@/lib/test-ids';
  import { normalizeEnvelopeMeta, type TablePagination } from '@/lib/table';
  import { fillLabel, mergeLabels } from '@/lib/labels';
  import { defaultTableLabels, type TableLabels } from './labels';

  interface Props {
    /** Normalized pagination. Preferred: any backend contract can produce it. */
    pagination?: TablePagination | null;
    /** The starter's own `Meta` or `CursorMeta`. Used only when `pagination` is not given. */
    meta?: Meta | CursorMeta | null;
    limitOptions?: number[];
    /** Button text; defaults are English. */
    labels?: Partial<TableLabels>;
  }

  const props = withDefaults(defineProps<Props>(), {
    pagination: undefined,
    meta: undefined,
    limitOptions: () => [10, 20, 30],
    labels: undefined,
  });

  const text = computed(() => mergeLabels(defaultTableLabels, props.labels));

  const emit = defineEmits<{
    (e: 'pageChange', page: number): void;
    (e: 'limitChange', limit: number): void;
    (e: 'next'): void;
    (e: 'prev'): void;
  }>();

  const resolved = computed(() => props.pagination ?? normalizeEnvelopeMeta(props.meta));
  const paginationType = computed(() => resolved.value?.kind ?? 'offset');
  const hasNext = computed(() => resolved.value?.hasNext ?? false);
  const hasPrev = computed(() => resolved.value?.hasPrev ?? false);
  const showPagination = computed(() => hasNext.value || hasPrev.value);
  const isOffset = computed(() => paginationType.value === 'offset');
  const totalItems = computed(() => (isOffset.value ? (resolved.value?.total ?? 0) : 0));
  const limit = computed(() => resolved.value?.limit ?? 10);
  const currentPage = computed(() => (isOffset.value ? (resolved.value?.page ?? 1) : 1));
</script>

<template>
  <div v-if="showPagination" class="mt-4 flex w-full items-center justify-between p-3">
    <!-- Navigation controls -->
    <div v-if="paginationType === 'cursor'" class="flex items-center gap-2">
      <Button
        :test-id="TEST_IDS.table.pagination.previous"
        variant="ghost"
        size="sm"
        :disabled="!hasPrev"
        @click="emit('prev')"
      >
        <Icon icon="hugeicons--arrow-left-01" class="me-1 size-4 rtl:rotate-180" />
        {{ text.previous }}
      </Button>

      <Button
        :test-id="TEST_IDS.table.pagination.next"
        variant="ghost"
        size="sm"
        :disabled="!hasNext"
        @click="emit('next')"
      >
        {{ text.next }}
        <Icon icon="hugeicons--arrow-right-01" class="ms-1 size-4 rtl:rotate-180" />
      </Button>
    </div>

    <div v-else-if="paginationType === 'offset' && totalItems > 0">
      <Pagination
        v-slot="{ page }"
        :total="totalItems"
        :items-per-page="limit"
        :sibling-count="1"
        :show-edges="true"
        :page="currentPage"
        @update:page="emit('pageChange', $event)"
      >
        <PaginationContent v-slot="{ items }">
          <PaginationFirst :aria-label="text.firstPage" />
          <PaginationPrevious :aria-label="text.previousPage" />

          <template v-for="(item, index) in items">
            <PaginationItem
              v-if="item.type === 'page'"
              :key="index"
              :value="item.value"
              :is-active="item.value === page"
              :aria-label="fillLabel(text.page, { page: item.value })"
            >
              {{ item.value }}
            </PaginationItem>
            <PaginationEllipsis v-else :key="item.type" :index="index" />
          </template>

          <PaginationNext :aria-label="text.nextPage" />
          <PaginationLast :aria-label="text.lastPage" />
        </PaginationContent>
      </Pagination>
    </div>

    <!-- Limit Selector -->
    <div class="text-text-default flex items-center gap-2 text-sm">
      <span>{{ text.rowsPerPage }}</span>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button
            :test-id="TEST_IDS.table.pagination.limit"
            variant="ghost"
            size="sm"
            class="flex items-center gap-1"
          >
            <span>{{ limit }}</span>
            <Icon icon="hugeicons--arrow-down-01" class="size-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" class="min-w-0">
          <DropdownMenuItem
            v-for="option in limitOptions"
            :key="option"
            :test-id="`${TEST_IDS.table.pagination.limitOption}-${option}`"
            @click="emit('limitChange', option)"
          >
            {{ option }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>
</template>
