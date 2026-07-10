export type StoredTransaction = {
  amount: number
  user: string
  description: string
  type: 'expense' | 'income'
  category: string
  date: string
  submittedAt: string
}

export type RecentTransactionsResponse = {
  month: string
  transactions: StoredTransaction[]
}
