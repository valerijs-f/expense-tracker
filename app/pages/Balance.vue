<template>
  <div>
    <div class="flex items-start justify-between gap-4 mb-4">
      <div>
        <p class="text-xl font-medium">Balance</p>
      </div>
      <UButton
        size="sm"
        variant="ghost"
        :disabled="isLoading || !isReady"
        class="cursor-pointer shrink-0"
        @click="fetchBalance"
      >
        <UIcon
          name="i-material-symbols-refresh"
          :class="['size-5', isLoading ? 'animate-spin' : undefined]"
        />
      </UButton>
    </div>

    <UFormField label="Month" class="text-base mb-4" required>
      <USelect
        v-model="selectedMonth"
        :items="options"
        size="xl"
        class="w-full"
        placeholder="Select month"
      />
    </UFormField>

    <div v-if="isLoading && !balance" class="flex justify-center py-8">
      <UIcon name="i-material-symbols-progress-activity" class="size-8 animate-spin" />
    </div>

    <div v-else-if="balance" class="text-center">
      <p class="text-sm text-muted">{{ formattedMonth }}</p>
      <p
        class="text-3xl font-semibold"
        :class="balance.remaining < 0 ? 'text-error' : balance.remaining > 0 ? 'text-success' : undefined"
      >
        {{ formattedAmount }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BalanceResponse } from '~/types/balance'
import { formatCurrency } from '~/utils/formatCurrency'

const { initData, isReady } = useTelegram()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const { options, defaultMonth, labelForMonth, isValidMonth } = useMonthOptions()

const isLoading = ref(false)
const balance = ref<BalanceResponse | null>(null)

const selectedMonth = ref(
  typeof route.query.month === 'string' && isValidMonth(route.query.month)
    ? route.query.month
    : defaultMonth.value
)

watch(selectedMonth, (month) => {
  if (!month) return
  router.replace({ query: { month } })
})

const formattedMonth = computed(() => {
  if (!balance.value) return ''
  return `Remaining for ${labelForMonth(balance.value.month)}`
})

const formattedAmount = computed(() => {
  if (!balance.value) return ''
  return formatCurrency(balance.value.remaining)
})

async function fetchBalance() {
  if (!isReady.value || !selectedMonth.value) return

  try {
    isLoading.value = true

    balance.value = await $fetch<BalanceResponse>('/api/balance', {
      method: 'POST',
      body: {
        initData: initData.value,
        month: selectedMonth.value,
      },
    })
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : 'Something went wrong'
    toast.add({
      title: 'Could not load balance',
      description: message,
      color: 'error',
    })
  } finally {
    isLoading.value = false
  }
}

watch([isReady, selectedMonth], ([ready, month]) => {
  if (ready && month) fetchBalance()
}, { immediate: true })
</script>
