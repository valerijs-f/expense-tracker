import { google, sheets_v4 } from 'googleapis'
import { badRequest, serverError } from '../utils/errors'
import type { TransactionForm } from '../types/transaction'
import type { TelegramUser } from '../types/telegram'

type GoogleSheetsConfig = {
  googleEmail: string
  googlePrivateKey: string
  spreadsheetId: string
}

function createSheetsClient(opts: GoogleSheetsConfig): sheets_v4.Sheets {
  const { googleEmail, googlePrivateKey, spreadsheetId } = opts
  if (!googleEmail || !googlePrivateKey || !spreadsheetId) {
    throw serverError('Missing GOOGLE_* env vars')
  }

  const auth = new google.auth.JWT({
    email: googleEmail,
    key: googlePrivateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  return google.sheets({ version: 'v4', auth })
}

function parseBalanceValue(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw
  }

  if (typeof raw !== 'string' || !raw.trim()) {
    throw badRequest('Invalid balance value')
  }

  const cleaned = raw.trim().replace(/[€$£\s]/g, '').replace(',', '.')
  const value = Number(cleaned)

  if (!Number.isFinite(value)) {
    throw badRequest('Invalid balance value')
  }

  return value
}

function isH3Error(error: unknown): error is { statusCode: number } {
  return typeof error === 'object' && error !== null && 'statusCode' in error
}

export async function appendTransactionRow(opts: GoogleSheetsConfig & {
  sheetRangeColumns: string
  user: TelegramUser
  form: TransactionForm
}) {
  const { spreadsheetId, sheetRangeColumns } = opts
  if (!sheetRangeColumns) {
    throw serverError('Missing GOOGLE_* env vars')
  }

  const sheets = createSheetsClient(opts)

  const values = [[
    opts.form.amount,
    opts.user.first_name,
    opts.form.description ?? '',
    opts.form.isExpense ? 'expense' : 'income',
    opts.form.category,
    opts.form.date,
    new Date().toISOString().replace('T', ' ').slice(0, 19),
  ]]

  const monthSheet = getMonthName(opts.form.date)
  const sheetRange = `${monthSheet}!${sheetRangeColumns}`

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: sheetRange,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values },
  })

  return {
    updatedRange: res.data.updates?.updatedRange,
    updatedRows: res.data.updates?.updatedRows,
  }
}

export async function getMonthBalance(opts: GoogleSheetsConfig & {
  balanceCell: string
  month: string
}): Promise<number> {
  const { balanceCell, month, spreadsheetId } = opts

  if (!balanceCell) {
    throw serverError('Missing GOOGLE_BALANCE_CELL env var')
  }

  const sheets = createSheetsClient(opts)
  const range = `${month}!${balanceCell}`

  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    })

    const raw = res.data.values?.[0]?.[0]
    if (raw === undefined || raw === null || raw === '') {
      throw badRequest('No balance data for month')
    }

    return parseBalanceValue(raw)
  } catch (error: unknown) {
    if (isH3Error(error)) {
      throw error
    }

    throw badRequest('No balance data for month')
  }
}

function getMonthName(date: string | Date) {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString('en-US', { month: 'long' })
}
