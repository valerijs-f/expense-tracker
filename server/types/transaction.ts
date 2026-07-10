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

export type StoredTransaction = {
  amount: number
  user: string
  description: string
  type: 'expense' | 'income'
  category: string
  date: string
  submittedAt: string
}

export type RecentTransactionsRequest = {
  initData: string
  month: string
  limit?: number
  includeAll?: boolean
}

export type RecentTransactionsResponse = {
  month: string
  transactions: StoredTransaction[]
}