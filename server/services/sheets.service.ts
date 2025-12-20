import { google } from 'googleapis'
import { serverError } from '../utils/errors'
import type { TransactionForm } from '../types/transaction'
import type { TelegramUser } from '../types/telegram'

export async function appendTransactionRow(opts: {
  googleEmail: string
  googlePrivateKey: string
  spreadsheetId: string
  sheetRange: string
  user: TelegramUser
  form: TransactionForm
}) {
  const { googleEmail, googlePrivateKey, spreadsheetId } = opts
  if (!googleEmail || !googlePrivateKey || !spreadsheetId) {
    throw serverError('Missing GOOGLE_* env vars')
  }

  const auth = new google.auth.JWT({
    email: googleEmail,
    key: googlePrivateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })

  const values = [[
    opts.form.amount,
    opts.user.first_name,
    opts.form.description ?? '',
    opts.form.isExpense ? 'expense' : 'income',
    opts.form.category,
    opts.form.date,
    new Date().toISOString().replace('T', ' ').slice(0, 19),
  ]]

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: opts.sheetRange,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values },
  })

  return {
    updatedRange: res.data.updates?.updatedRange,
    updatedRows: res.data.updates?.updatedRows,
  }
}
