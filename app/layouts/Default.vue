<template>
  <div>
    <Header />
    <div class="container mx-auto p-4">
        <slot />
    </div>
  </div>
</template>

<script setup>
import Header from '~/components/Header.vue';
</script>
