<template>
  <UApp>
    <UForm class="flex flex-col gap-2 p-4 max-w-md" @submit="onSubmit">
      <UFormField label="Is transaction an expense" required>
        <USwitch v-model="isExpense" class="w-full"/>
      </UFormField>
      <UFormField label="Amount" required>
        <UInputNumber v-model="amount" :step="0.01" class="w-full"/>
      </UFormField>
      <UFormField label="Category" required>
        <UInputMenu v-model="selectedCategory" :items="allCategories" class="w-full"/>
      </UFormField>
      <UFormField label="Date" required>
        <UInputDate v-model="expenseDate" locale="en-GB" class="w-full"/>
      </UFormField>
      <UFormField label="Description">
        <UInput v-model="description" class="w-full"/> 
      </UFormField>
      <UButton label="Submit" type="submit" class="cursor-pointer justify-center" />
    </UForm>

    <div>
      {{ tgFirstName || '-' }} {{ tgId || '-' }}
    </div>
  </UApp>
</template>

<script setup lang="ts">
import { today, getLocalTimeZone } from '@internationalized/date'
const isExpense = ref(true)
const description = ref('')
const amount = ref(0)
const expenseDate = shallowRef(
  today(getLocalTimeZone())
)
const allCategories = ref(['Food', 'Health', 'Household', 'Attractions'])
const selectedCategory = ref('Food')

const tgFirstName = ref('') 
const tgId = ref(null) 

const onSubmit = async () => {
  const payload = {
    initData: window.Telegram.WebApp.initData,
    form: {
      amount: amount.value,
      description: description.value,
      isExpense: isExpense.value,
      category: selectedCategory.value,
      date: expenseDate.value.toString(),
    }

  }

  await $fetch('/api/transactions', {
    method: 'POST',
    body: payload,
  })
}

onMounted(() => {
  const tg = window.Telegram?.WebApp
  if (!tg) return

  tg.ready()
  
  const user = tg.initDataUnsafe?.user
  if (!user) return

  tgFirstName.value = user.first_name
  tgId.value = user.id
})
</script>
