import { unauthorized, forbidden, serverError } from '../utils/errors'
import type { VerifiedTelegramInitData } from '../types/telegram'
import { verifyTelegramInitDataThirdParty } from '../utils/verifyTelegramData'

export function verifyTelegramRequest(initData: string, config: {
  botId: string
  tgPublicKey: string
  maxAgeSeconds: number
  whitelistIds: string[]
}): VerifiedTelegramInitData {
  if (!config.botId) throw serverError('Missing TELEGRAM_BOT_ID')

  let verified: VerifiedTelegramInitData
  try {
    verified = verifyTelegramInitDataThirdParty({
      initData,
      botId: config.botId,
      tgPublicKey: config.tgPublicKey,
      maxAgeSeconds: config.maxAgeSeconds,
    }) as VerifiedTelegramInitData
  } catch (e: unknown) {
    const message =
    e instanceof Error ? e.message : 'Unknown error'
    throw unauthorized(message)
  }

  const userId = verified.user?.id
  if (!userId) throw unauthorized('No Telegram user in initData')

  if (config.whitelistIds?.length) {
    const ok = config.whitelistIds.includes(String(userId))
    if (!ok) throw forbidden('Not allowed')
  }

  return verified
}
