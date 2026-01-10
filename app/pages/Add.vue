<template>
  <div>
    <UForm class="flex flex-col gap-2" @submit="onSubmit">
      <UFormField label="Is transaction an expense" class="text-base" required>
        <USwitch v-model="isExpense" size="xl" class="w-full"/>
      </UFormField>
      <UFormField label="Amount" class="text-base" required>
        <UInputNumber 
          v-model="amount" 
          size="xl" 
          :step="0.01" 
          :min="0"     
          :increment="false"
          :decrement="false"
          class="w-full"
        />
      </UFormField>
      <UFormField label="Category" class="text-base" required>
        <UInputMenu v-if="isExpense" v-model="selectedExpenseCategory" size="xl" :items="expenseCategories" class="w-full"/>
        <UInputMenu v-else v-model="selectedIncomeCategory" size="xl" :items="incomeCategories" class="w-full"/>
      </UFormField>
      <UFormField label="Date" class="text-base" required>
        <UInputDate v-model="expenseDate" size="xl" locale="en-GB" class="w-full"/>
      </UFormField>
      <UFormField label="Description" class="text-base">
        <UInput v-model="description" size="xl" class="w-full text-base"/> 
      </UFormField>
      <UButton size="xl" type="submit" :disabled="isLoading || !isReady || amount === 0" class="cursor-pointer justify-center">
        <span v-if="!isLoading">Submit</span>
        <UIcon v-else name="i-material-symbols-progress-activity" class="size-6 animate-spin" />
      </UButton>
    </UForm>
</div>
</template>
<script setup lang="ts">
import { today, getLocalTimeZone } from '@internationalized/date'

const { initData, isReady } = useTelegram()
const toast = useToast()
const router = useRouter()
const isLoading = ref(false)

const isExpense = ref(true)
const description = ref('')
const amount = ref(0)
const expenseDate = shallowRef(
  today(getLocalTimeZone())
)
const expenseCategories = ref(['Rent', 'Savings', 'Food', 'Household', 'Health',
  'Transport', 'Hobbies', 'Telecommunication', 'Selfcare', 'Clothing', 'Entertainment',
  'Traveling', 'Presents','Unexpected'])
const selectedExpenseCategory = ref('Food')
const incomeCategories = ref(['Salary', 'Vaults', 'Extra'])
const selectedIncomeCategory = ref('Salary')

const onSubmit = async () => {
  const payload = {
    initData: initData.value,
    form: {
      amount: amount.value,
      description: description.value,
      isExpense: isExpense.value,
      category: isExpense.value ? selectedExpenseCategory.value : selectedIncomeCategory.value,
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