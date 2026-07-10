<template>
  <div>
    <UForm class="flex flex-col gap-2" @submit="fetchBalance">
      <UFormField label="Month" class="text-base" required>
        <USelect
          v-model="selectedMonth"
          :items="options"
          size="xl"
          class="w-full"
          placeholder="Select month"
        />
      </UFormField>
      <UButton
        size="xl"
        type="submit"
        :disabled="isLoading || !isReady || !selectedMonth"
        class="cursor-pointer justify-center"
      >
        <span v-if="!isLoading">Check Balance</span>
        <UIcon v-else name="i-material-symbols-progress-activity" class="size-6 animate-spin" />
      </UButton>
    </UForm>

    <div v-if="balance" class="mt-6 text-center">
      <p class="text-sm text-muted">{{ formattedMonth }}</p>
      <p
        class="text-3xl font-semibold"
        :class="balance.remaining < 0 ? 'text-error' : undefined"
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
  if (!selectedMonth.value) return

  try {
    isLoading.value = true
    balance.value = null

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
</script>
