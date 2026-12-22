<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-3xl font-semibold">Dashboard</h1>

    <div class="flex flex-col gap-3">
      <NuxtLink
        v-for="item in links"
        :key="item.to"
        :to="item.to"
        class="group flex items-center gap-4 rounded-2xl border border-default bg-elevated px-4 py-5 transition-colors active:border-primary active:bg-primary active:text-white"
      >
        <UIcon :name="item.icon" class="size-8 shrink-0 text-primary group-active:text-white" />
        <div class="flex-1">
          <p class="text-lg font-semibold">{{ item.title }}</p>
          <p class="text-sm text-muted group-active:text-white/90">{{ item.description }}</p>
        </div>
        <UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-muted group-active:text-white" />
      </NuxtLink>
    </div>
  </div>
</template>
<script setup lang="ts">

const route = useRoute()
const router = useRouter()
const toast = useToast()

const links = [
  { to: '/add', icon: 'i-lucide-circle-plus', title: 'Add Transaction', description: 'Record an income or expense' },
  { to: '/recent', icon: 'i-lucide-history', title: 'View Transactions', description: 'See your latest activity' },
  { to: '/balance', icon: 'i-lucide-wallet', title: 'Check Balance', description: 'View your current balance' },
]

onMounted(() => {
  if (route.query.toast === 'success') {
    toast.add({
      title: 'Saved!',
      description: 'Transaction added successfully.',
      color: 'success',
    })
    router.replace({ query: {} })
  }
})
</script>