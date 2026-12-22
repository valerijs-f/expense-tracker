<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-3xl font-semibold">Add Transaction</h1>
    <UTabs
      v-model="activeTab"
      :items="tabs"
      :content="false"
      size="xl"
      class="w-full"
      :ui="{
        list: 'overflow-x-auto overflow-y-hidden scrollbar-none [&::-webkit-scrollbar]:hidden',
        trigger: 'flex-1 shrink-0 min-w-max justify-center',
        label: 'whitespace-nowrap overflow-visible text-clip',
      }"
    />
    <UForm class="flex flex-col gap-2" @submit="onSubmit">
      <UToggleGroup
        v-if="activeTab === 'saving'"
        :model-value="savingMode"
        :items="savingModes"
        type="single"
        size="xl"
        class="w-full"
        :ui="{ root: 'w-full', item: 'flex-1 justify-center' }"
        @update:model-value="(v) => { if (v) savingMode = v as string }"
      />
      <UFormField label="Amount" class="text-base" required>
        <UInput
          :model-value="amountRaw"
          inputmode="decimal"
          size="xl"
          placeholder="0"
          class="w-full"
          @input="onAmountInput"
        />
      </UFormField>
      <UFormField label="Category" class="text-base" required>
        <UInputMenu v-if="activeTab === 'expense'" v-model="selectedExpenseCategory" size="xl" :items="expenseCategories" class="w-full"/>
        <UInputMenu v-else-if="activeTab === 'income'" v-model="selectedIncomeCategory" size="xl" :items="incomeCategories" class="w-full"/>
        <UInputMenu v-else v-model="selectedSavingCategory" size="xl" :items="savingCategories" class="w-full"/>
      </UFormField>
      <UFormField label="Date" class="text-base" required>
        <UInputDate v-model="expenseDate" size="xl" locale="en-GB" class="w-full"/>
      </UFormField>
      <UFormField label="Description" class="text-base">
        <UInput v-model="description" size="xl" class="w-full text-base"/> 
      </UFormField>
      <UButton size="xl" type="submit" :disabled="isLoading || !isReady || !amount" class="cursor-pointer justify-center">
        <span v-if="!isLoading">Submit</span>
        <UIcon v-else name="i-material-symbols-progress-activity" class="size-6 animate-spin" />
      </UButton>
    </UForm>
</div>
</template>
<script setup lang="ts">
import { today, getLocalTimeZone } from '@internationalized/date'
import type { TransactionType } from '~/types/transaction'

const { initData, isReady } = useTelegram()
const toast = useToast()
const router = useRouter()
const isLoading = ref(false)

const tabs = [
  { label: 'Expense', value: 'expense', icon: 'i-lucide-trending-down' },
  { label: 'Income', value: 'income', icon: 'i-lucide-trending-up' },
  { label: 'Saving', value: 'saving', icon: 'i-lucide-piggy-bank' },
]
const activeTab = ref('expense')
const description = ref('')
const amountRaw = ref('')
const expenseDate = shallowRef(
  today(getLocalTimeZone())
)
const expenseCategories = ref(['Rent','Food', 'Household', 'Health',
  'Transport', 'Hobbies', 'Telecommunication', 'Selfcare', 'Clothing', 'Entertainment',
  'Traveling', 'Presents','Unexpected'])
const selectedExpenseCategory = ref('Food')
const incomeCategories = ref(['Salary', 'Side Hustle', 'Refund', 'Extra'])
const selectedIncomeCategory = ref('Salary')
const savingModes = [
  { label: 'Saving', value: 'saving' },
  { label: 'Withdrawal', value: 'withdrawal' },
]
const savingMode = ref('saving')
const savingCategories = ref(['Investments', 'Travelling', 'Personal', 'Emergency'])
const selectedSavingCategory = ref('Investments')

function sanitize(next: string) {
  // Remove everything except digits, comma, dot
  let s = next.replace(/[^\d.,]/g, '')

  // Keep only the first decimal separator
  const sepIndex = s.search(/[.,]/)
  if (sepIndex !== -1) {
    const before = s.slice(0, sepIndex + 1)
    const after = s.slice(sepIndex + 1).replace(/[.,]/g, '')
    s = before + after
  }

  // Limit to 2 decimals
  const match = s.match(/^(\d+)([.,](\d{0,2}))?/)
  return match ? match[0] : ''
}

function onAmountInput(e: Event) {
  const el = e.target as HTMLInputElement
  const sanitized = sanitize(el.value)

  if (el.value !== sanitized) {
    el.value = sanitized
  }
  amountRaw.value = sanitized
}

const amount = computed<number | null>(() => {
  if (!amountRaw.value) return null
  const n = Number(amountRaw.value.replace(',', '.'))
  return Number.isFinite(n) ? n : null
})

const type = computed<TransactionType>(() => {
  if (activeTab.value === 'saving') return savingMode.value as 'saving' | 'withdrawal'
  return activeTab.value as 'expense' | 'income'
})
const category = computed(() => {
  if (activeTab.value === 'saving') return selectedSavingCategory.value
  return activeTab.value === 'expense' ? selectedExpenseCategory.value : selectedIncomeCategory.value
})

const onSubmit = async () => {
  const payload = {
    initData: initData.value,
    form: {
      amount: amount.value,
      description: description.value,
      type: type.value,
      category: category.value,
      date: expenseDate.value.toString(),
    }

  }

  try {
      isLoading.value = true
      await $fetch('/api/transactions', {
        method: 'POST',
        body: payload,
      })
      await router.push({ path: '/', query: { toast: 'success' } })
  } catch (e: unknown) {
      const message =
          e instanceof Error ? e.message : 'Something went wrong'
      toast.add({
        title: 'Could not add transaction',
        description: message,
        color: 'error',
      })
  } finally {
      isLoading.value = false
  }
}
</script>