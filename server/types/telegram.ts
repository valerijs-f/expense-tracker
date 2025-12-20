export type TelegramUser = {
  id: number
  first_name: string
  last_name?: string
  username?: string
}

export type VerifiedTelegramInitData = {
  authDate: number
  user?: TelegramUser
  params: Record<string, string>
}