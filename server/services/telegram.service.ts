import { unauthorized, forbidden, serverError } from '../utils/errors'
import type { VerifiedTelegramInitData } from '../types/telegram'
import { verifyTelegramInitDataThirdParty } from '../utils/verifyTelegramData'

export function verifyTelegramRequest(initData: string, config: {
  botId: string
  tgPublicKey: string
  whitelistIds: string[]
  allowDevBypass: boolean
}): VerifiedTelegramInitData {
  if (!config.botId) throw serverError('Missing TELEGRAM_BOT_ID')

  let verified: VerifiedTelegramInitData
  try {
    if (config.allowDevBypass) {
      return {
        user: {
          id: 123456789,
          username: 'local-dev',
          first_name: 'Local',
        },
        authDate: Math.floor(Date.now() / 1000),
      } as VerifiedTelegramInitData
    }

    verified = verifyTelegramInitDataThirdParty({
      initData,
      botId: config.botId,
      tgPublicKey: config.tgPublicKey,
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
