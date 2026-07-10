<template>
  <div>
    <Header />
    <div class="container mx-auto p-4">
        <Breadcrumbs />
        <slot />
    </div>
  </div>
</template>

<script setup>
import Header from '~/components/Header.vue'
import Breadcrumbs from '~/components/Breadcrumbs.vue'
</script>
