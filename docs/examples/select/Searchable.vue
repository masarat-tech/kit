<script setup lang="ts">
  import { Field } from '@/components/form';
  import { allCountries } from '@masarat-tech/kit-core/utils/countries';
</script>

<template>
  <div class="w-full max-w-sm">
    <Field.Select label="Country" :options="allCountries" option-label="name" option-value="code" searchable show-clear search-placeholder="Search countries" test-id="country" />
  </div>
</template>
