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

    <div v-else-if="balance" class="flex flex-col gap-6">
     <div class="text-center">
      <p class="text-sm text-muted">{{ formattedMonth }}</p>
      <p
        class="text-3xl font-semibold"
        :class="balance.remaining < 0 ? 'text-error' : balance.remaining > 0 ? 'text-success' : undefined"
      >
        {{ formattedAmount }}
      </p>
     </div>

      <div class="grid grid-cols-2 gap-3">
        <div
          v-for="stat in stats"
          :key="stat.key"
          class="rounded-2xl border border-default bg-elevated p-4"
        >
          <div class="flex items-center gap-2 text-sm text-muted">
            <UIcon :name="stat.icon" class="size-4" :class="stat.color" />
            {{ stat.label }}
          </div>
          <p class="mt-1 text-xl font-semibold" :class="stat.color">
            {{ formatCurrency(balance.totals[stat.key]) }}
          </p>
        </div>
      </div>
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

const stats = [
  { key: 'income', label: 'Income', icon: 'i-lucide-trending-up', color: 'text-success' },
  { key: 'expense', label: 'Expenses', icon: 'i-lucide-trending-down', color: 'text-error' },
  { key: 'saving', label: 'Saved', icon: 'i-lucide-piggy-bank', color: 'text-info' },
  { key: 'withdrawal', label: 'Withdrawn', icon: 'i-lucide-hand-coins', color: 'text-success' },
] as const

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
