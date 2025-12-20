export type TransactionForm = {
  amount: number
  description?: string
  isExpense: boolean
  category: string
  date: string
}

export type TransactionSubmitRequest = {
  initData: string
  form: TransactionForm
}