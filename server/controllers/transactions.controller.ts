import type { TransactionSubmitRequest } from '../types/transaction'
import { verifyTelegramRequest } from '../services/telegram.service'
import { appendTransactionRow } from '../services/sheets.service'
import type { H3Event } from 'h3'

export async function submitTransaction(event: H3Event, body: TransactionSubmitRequest) {
  const config = useRuntimeConfig(event)

  const verified = verifyTelegramRequest(body.initData, {
    botId: String(config.telegram.botId),
    tgPublicKey: config.telegram.publicKey,
    whitelistIds: String(config.telegram.whitelistIds || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean),
    allowDevBypass: config.telegram.allowDevBypass
  })

  const key = config.google.privateKey?.replace(/\\n/gm, '\n')

  const sheetResult = await appendTransactionRow({
    googleEmail: config.google.serviceAccountEmail,
    googlePrivateKey: key,
    spreadsheetId: config.google.spreadsheetId,
    sheetRangeColumns: config.google.spreadsheetRangeColumns,
    user: verified.user!,
    form: body.form,
  })

  return {
    ok: true,
    ...sheetResult,
  }
}
