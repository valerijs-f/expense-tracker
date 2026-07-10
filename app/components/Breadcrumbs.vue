<script setup lang="ts">
import { breadcrumbsForPath } from '~/utils/navigation'

const route = useRoute()

const items = computed(() => breadcrumbsForPath(route.path))
</script>

<template>
  <UBreadcrumb v-if="items.length" :items="items" class="mb-4 lg:hidden" />
</template>
