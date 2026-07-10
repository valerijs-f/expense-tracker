<template>
  <div>
      <div class="text-xl text-center mb-4">
        <p>Hello {{ user?.first_name ?? '' }} !</p>
        <p>What would you like to do?</p>
      </div>
      <div class="flex flex-col gap-2 items-center">
        <ULink class="underline" to="/add">Add New Transaction</ULink>
        <ULink class="underline" to="/recent">View Recent Transactions</ULink>
        <ULink class="underline" to="/balance">Check Balance</ULink>
      </div>

  </div>
</template>
<script setup lang="ts">

const { user } = useTelegram()
const route = useRoute()
const router = useRouter()
const toast = useToast()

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