export type BalanceRequest = {
  initData: string
  month: string
}

export type BalanceResponse = {
  month: string
  remaining: number
}
