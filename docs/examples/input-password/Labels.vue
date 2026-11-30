<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="w-full max-w-sm">
    <!-- The toggle's accessible names, for screen readers. Pass translations here. -->
    <Field.Password label="كلمة المرور" show-label="إظهار كلمة المرور" hide-label="إخفاء كلمة المرور" dir="rtl" test-id="password-ar" />
  </div>
</template>
