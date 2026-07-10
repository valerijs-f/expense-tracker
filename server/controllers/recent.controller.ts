import type { RecentTransactionsRequest } from '../types/transaction'
import { verifyTelegramRequest } from '../services/telegram.service'
import { getRecentTransactions } from '../services/sheets.service'
import type { H3Event } from 'h3'

export async function getRecent(event: H3Event, body: RecentTransactionsRequest) {
  const config = useRuntimeConfig(event)

  const verified = verifyTelegramRequest(body.initData, {
    botId: String(config.telegram.botId),
    tgPublicKey: config.telegram.publicKey,
    whitelistIds: String(config.telegram.whitelistIds || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean),
    allowDevBypass: config.telegram.allowDevBypass,
  })

  const key = config.google.privateKey?.replace(/\\n/gm, '\n')

  const result = await getRecentTransactions({
    googleEmail: config.google.serviceAccountEmail,
    googlePrivateKey: key,
    spreadsheetId: config.google.spreadsheetId,
    month: body.month,
    userFilter: body.includeAll ? undefined : verified.user?.first_name,
    limit: body.limit,
  })

  return result
}
