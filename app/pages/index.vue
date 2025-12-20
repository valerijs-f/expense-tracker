<template>
  <div>
    <UForm class="flex flex-col gap-2" @submit="onSubmit">
      <UFormField label="Is transaction an expense" class="text-base" required>
        <USwitch v-model="isExpense" size="xl" class="w-full"/>
      </UFormField>
      <UFormField label="Amount" class="text-base" required>
        <UInputNumber v-model="amount" size="xl" :step="0.01" class="w-full"/>
      </UFormField>
      <UFormField label="Category" class="text-base" required>
        <UInputMenu v-model="selectedCategory" size="xl" :items="allCategories" class="w-full"/>
      </UFormField>
      <UFormField label="Date" class="text-base" required>
        <UInputDate v-model="expenseDate" size="xl" locale="en-GB" class="w-full"/>
      </UFormField>
      <UFormField label="Description" class="text-base">
        <UInput v-model="description" size="xl" class="w-full text-base"/> 
      </UFormField>
      <UButton label="Submit" size="xl" type="submit" class="cursor-pointer justify-center" />
    </UForm>

    <div>
      {{ tgFirstName || '-' }} {{ tgId || '-' }}
    </div>
</div>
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