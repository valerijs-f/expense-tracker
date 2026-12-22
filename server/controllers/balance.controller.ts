import type { BalanceRequest } from '../types/balance'
import { verifyTelegramRequest } from '../services/telegram.service'
import { getMonthBalance, getMonthTotals } from '../services/sheets.service'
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

  const sheetsConfig = {
    googleEmail: config.google.serviceAccountEmail,
    googlePrivateKey: key,
    spreadsheetId: config.google.spreadsheetId,
  }

  const [remaining, totals] = await Promise.all([
    getMonthBalance({
      ...sheetsConfig,
      balanceCell: config.google.balanceCell,
      month: body.month,
    }),
    getMonthTotals({
      ...sheetsConfig,
      month: body.month,
      cells: {
        income: config.google.incomeCell,
        expense: config.google.expenseCell,
        saving: config.google.savingCell,
        withdrawal: config.google.withdrawalCell,
      },
    }),
  ])

  return {
    month: body.month,
    remaining,
    totals,
  }
}
