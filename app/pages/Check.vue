<template>
    <div class="flex flex-col gap-2 items-center">
        <p>This is a check page (will be added later)</p>
        <ULink class="underline" @click="goBack">Go back</ULink>
    </div>
</template>

<script setup lang="ts">
    const router = useRouter()

function goBack() {
  router.back()
}
</script>
