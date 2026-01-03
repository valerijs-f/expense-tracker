<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import Logo from './Logo.vue';

const items = computed<NavigationMenuItem[]>(() => [
    {
        label: 'Home',
        to: '/',
    },
    {
        label: 'Add Transaction',
        to: '/add',
    },
    // {
    //     label: 'Check Balance',
    //     to: '/check',
    // }
])
</script>

<template>
    <UHeader>
        <template #title>
            <Logo class="h-10 w-auto rounded-md" />
        </template>

        <UNavigationMenu :items="items" />

        <template #body>
            <!-- todo close menu on select-->
            <UNavigationMenu orientation="vertical" :items="items" />
        </template>

        <template #right>
            <UColorModeButton />
        </template>
    </UHeader>
</template>