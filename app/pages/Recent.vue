<template>
  <div>
    <div class="flex items-start justify-between gap-4 mb-4">
      <div>
        <p class="text-xl font-medium">Recent transactions</p>
      </div>
      <UButton
        size="sm"
        variant="ghost"
        :disabled="isLoading || !isReady"
        class="cursor-pointer shrink-0"
        @click="fetchRecent"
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

    <UFormField label="Include everyone's transactions" class="text-base mb-4">
      <USwitch v-model="includeAll" size="xl" class="w-full" />
    </UFormField>

    <div v-if="isLoading && !recent" class="flex justify-center py-8">
      <UIcon name="i-material-symbols-progress-activity" class="size-8 animate-spin" />
    </div>

    <p v-else-if="recent && recent.transactions.length === 0" class="text-center text-muted py-8">
      No transactions logged this month yet.
    </p>

    <ul v-else-if="recent" class="flex flex-col gap-2">
      <li
        v-for="(transaction, index) in recent.transactions"
        :key="`${transaction.submittedAt}-${index}`"
        class="rounded-lg border border-default p-3"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="font-medium truncate">
              {{ transaction.category }}
              <span v-if="includeAll" class="text-muted font-normal">
                · {{ transaction.user }}
              </span>
            </p>
            <p class="text-sm text-muted">{{ formatDate(transaction.date) }}</p>
            <p v-if="transaction.description" class="text-sm mt-1 truncate">
              {{ transaction.description }}
            </p>
          </div>
          <div class="text-right shrink-0">
            <p
              class="font-semibold"
              :class="amountClass(transaction.type)"
            >
              {{ formatAmount(transaction) }}
            </p>
            <p class="text-xs text-muted capitalize">{{ transaction.type }}</p>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { RecentTransactionsResponse, StoredTransaction } from '~/types/transaction'
import { formatCurrency } from '~/utils/formatCurrency'

const { initData, isReady } = useTelegram()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const { options, defaultMonth, isValidMonth } = useMonthOptions()

const isLoading = ref(false)
const includeAll = ref(false)
const recent = ref<RecentTransactionsResponse | null>(null)

const selectedMonth = ref(
  typeof route.query.month === 'string' && isValidMonth(route.query.month)
    ? route.query.month
    : defaultMonth.value
)

watch(selectedMonth, (month) => {
  if (!month) return
  router.replace({ query: { month } })
})


function amountClass(type: StoredTransaction['type']): string {
  if (type === 'expense') return 'text-error'
  if (type === 'saving') return 'text-info'
  return 'text-success'
}

function formatAmount(transaction: StoredTransaction): string {
  const prefix = transaction.type === 'expense' || transaction.type === 'saving' ? '-' : '+'
  return `${prefix}${formatCurrency(transaction.amount)}`
}

function formatDate(date: string): string {
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return date

  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

async function fetchRecent() {
  if (!isReady.value || !selectedMonth.value) return

  try {
    isLoading.value = true

    recent.value = await $fetch<RecentTransactionsResponse>('/api/transactions/recent', {
      method: 'POST',
      body: {
        initData: initData.value,
        month: selectedMonth.value,
        limit: config.public.recentTransactionsLimit,
        includeAll: includeAll.value,
      },
    })
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : 'Something went wrong'
    toast.add({
      title: 'Could not load transactions',
      description: message,
      color: 'error',
    })
  } finally {
    isLoading.value = false
  }
}

watch([isReady, selectedMonth, includeAll], ([ready, month]) => {
  if (ready && month) fetchRecent()
}, { immediate: true })
</script>
