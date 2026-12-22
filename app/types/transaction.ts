export type TransactionType = 'expense' | 'income' | 'saving' | 'withdrawal'

export type StoredTransaction = {
  amount: number
  user: string
  description: string
  type: TransactionType
  category: string
  date: string
  submittedAt: string
}

export type RecentTransactionsResponse = {
  month: string
  transactions: StoredTransaction[]
}
