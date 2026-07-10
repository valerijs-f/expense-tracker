<script setup lang="ts">
import Logo from './Logo.vue'
import { navigationItems } from '~/utils/navigation'
</script>

<template>
    <UHeader>
        <template #title>
            <Logo class="h-10 w-auto rounded-md" />
        </template>

        <UNavigationMenu :items="navigationItems" />

        <template #body>
            <!-- todo close menu on select-->
            <UNavigationMenu orientation="vertical" :items="navigationItems" />
        </template>

        <template #right>
            <UColorModeButton />
        </template>
    </UHeader>
</template>