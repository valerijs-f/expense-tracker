export type BalanceRequest = {
  initData: string
  month: string
}

export type BalanceTotals = {
  income: number
  expense: number
  saving: number
  withdrawal: number
}

export type BalanceResponse = {
  month: string
  remaining: number
  totals: BalanceTotals
}
