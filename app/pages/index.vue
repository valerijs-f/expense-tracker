<template>
  <div>
      <div class="text-xl text-center mb-4">
        <p>Hello {{ user?.first_name ?? '' }} !</p>
        <p>What would you like to do?</p>
      </div>
      <div class="flex flex-col gap-2 items-center">
        <ULink class="underline" to="/add">Add New Transaction</ULink>
        <ULink class="underline" to="/check">Check Balance</ULink>
      </div>

  </div>
</template>
<script setup lang="ts">

const { user } = useTelegram()
</script>