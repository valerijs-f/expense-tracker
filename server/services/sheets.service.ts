import { google, sheets_v4 } from 'googleapis'
import { badRequest, serverError } from '../utils/errors'
import { TRANSACTION_TYPES } from '../types/transaction'
import type { StoredTransaction, TransactionForm, TransactionType } from '../types/transaction'
import type { BalanceTotals } from '../types/balance'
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

function parseAmountValue(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw
  }

  if (typeof raw !== 'string' || !raw.trim()) {
    return null
  }

  const cleaned = raw.trim().replace(/[€$£\s]/g, '').replace(',', '.')
  const value = Number(cleaned)

  if (!Number.isFinite(value)) {
    return null
  }

  return value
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

function parseTotalValue(raw: unknown): number {
  if (raw === undefined || raw === null || raw === '') {
    return 0
  }
  return parseBalanceValue(raw)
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
    opts.form.type,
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

export async function getMonthTotals(opts: GoogleSheetsConfig & {
  cells: Record<keyof BalanceTotals, string>
  month: string
}): Promise<BalanceTotals> {
  const { cells, month, spreadsheetId } = opts
  const keys = Object.keys(cells) as (keyof BalanceTotals)[]

  if (keys.some(key => !cells[key])) {
    throw serverError('Missing GOOGLE_*_CELL env vars')
  }

  const sheets = createSheetsClient(opts)

  try {
    const res = await sheets.spreadsheets.values.batchGet({
      spreadsheetId,
      ranges: keys.map(key => `${month}!${cells[key]}`),
    })

    const valueRanges = res.data.valueRanges ?? []
    const totals = {} as BalanceTotals
    keys.forEach((key, i) => {
      totals[key] = parseTotalValue(valueRanges[i]?.values?.[0]?.[0])
    })

    return totals
  } catch (error: unknown) {
    if (isH3Error(error)) {
      throw error
    }

    throw badRequest('Could not load totals for month')
  }
}

function getMonthName(date: string | Date) {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString('en-US', { month: 'long' })
}

function parseStoredTransactionRow(row: unknown[]): StoredTransaction | null {
  const [amountRaw, userRaw, descriptionRaw, typeRaw, categoryRaw, dateRaw, submittedAtRaw] = row

  const amount = parseAmountValue(amountRaw)
  const user = typeof userRaw === 'string' ? userRaw.trim() : ''
  const description = typeof descriptionRaw === 'string' ? descriptionRaw : ''
  const type = (TRANSACTION_TYPES as readonly unknown[]).includes(typeRaw) ? (typeRaw as TransactionType) : null
  const category = typeof categoryRaw === 'string' ? categoryRaw.trim() : ''
  const date = typeof dateRaw === 'string' ? dateRaw.trim() : ''
  const submittedAt = typeof submittedAtRaw === 'string' ? submittedAtRaw.trim() : ''

  if (amount === null || !user || !type || !category || !date || !submittedAt) {
    return null
  }

  return {
    amount,
    user,
    description,
    type,
    category,
    date,
    submittedAt,
  }
}

export async function getRecentTransactions(opts: GoogleSheetsConfig & {
  month: string
  limit: number
  userFilter?: string
}): Promise<{ month: string; transactions: StoredTransaction[] }> {
  const { month, limit } = opts
  const sheets = createSheetsClient(opts)
  const range = `${month}!A2:G`

  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: opts.spreadsheetId,
      range,
    })

    let transactions = (res.data.values ?? [])
      .map((row) => parseStoredTransactionRow(row))
      .filter((row): row is StoredTransaction => row !== null)

    if (opts.userFilter) {
      transactions = transactions.filter((row) => row.user === opts.userFilter)
    }

    transactions.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))

    return {
      month,
      transactions: transactions.slice(0, limit),
    }
  } catch (error: unknown) {
    if (isH3Error(error)) {
      throw error
    }

    throw badRequest('Could not load transactions for month')
  }
}
