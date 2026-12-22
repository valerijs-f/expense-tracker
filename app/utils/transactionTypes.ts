import type { TransactionType } from '~/types/transaction'

type TransactionTypeMeta = {
  label: string
  /** Label used for month totals, e.g. on the balance page */
  totalLabel: string
  icon: string
  /** Semantic Nuxt UI text colour class, adapts to light/dark theme */
  color: string
  /** Whether the amount reduces (-) or increases (+) the balance */
  sign: '-' | '+'
}

export const TRANSACTION_TYPE_META: Record<TransactionType, TransactionTypeMeta> = {
  income: { label: 'Income', totalLabel: 'Income', icon: 'i-lucide-trending-up', color: 'text-success', sign: '+' },
  expense: { label: 'Expense', totalLabel: 'Expenses', icon: 'i-lucide-trending-down', color: 'text-error', sign: '-' },
  saving: { label: 'Saving', totalLabel: 'Saved', icon: 'i-lucide-piggy-bank', color: 'text-info', sign: '-' },
  withdrawal: { label: 'Withdrawal', totalLabel: 'Withdrawn', icon: 'i-lucide-hand-coins', color: 'text-warning', sign: '+' },
}

export const TRANSACTION_TYPES: TransactionType[] = ['income', 'expense', 'saving', 'withdrawal']
