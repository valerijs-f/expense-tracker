import type { BalanceRequest } from '../types/balance'
import { verifyTelegramRequest } from '../services/telegram.service'
import { getMonthBalance } from '../services/sheets.service'
import type { H3Event } from 'h3'

export async function getBalance(event: H3Event, body: BalanceRequest) {
  const config = useRuntimeConfig(event)

  await verifyTelegramRequest(body.initData, {
    botId: String(config.telegram.botId),
    tgPublicKey: config.telegram.publicKey,
    whitelistIds: String(config.telegram.whitelistIds || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean),
    allowDevBypass: config.telegram.allowDevBypass,
  })

  const key = config.google.privateKey?.replace(/\\n/gm, '\n')

  const remaining = await getMonthBalance({
    googleEmail: config.google.serviceAccountEmail,
    googlePrivateKey: key,
    spreadsheetId: config.google.spreadsheetId,
    balanceCell: config.google.balanceCell,
    month: body.month,
  })

  return {
    month: body.month,
    remaining,
  }
}
