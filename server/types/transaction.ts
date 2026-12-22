export const TRANSACTION_TYPES = ['expense', 'income', 'saving', 'withdrawal'] as const
export type TransactionType = typeof TRANSACTION_TYPES[number]

export type TransactionForm = {
  amount: number
  description?: string
  type: TransactionType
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
  type: TransactionType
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