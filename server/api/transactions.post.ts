import { google } from 'googleapis'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  const email = config.google.serviceAccountEmail
  const key = config.google.privateKey?.replace(/\\n/gm, '\n')
  const spreadsheetId = config.google.spreadsheetId

  if (!email || !key || !spreadsheetId) {
    throw createError({ statusCode: 500, statusMessage: 'Missing GOOGLE_* env vars' })
  }

  const body = await readBody<{
    amount: number
    description?: string
    isExpense: boolean
    category: string
    date: string
  }>(event)

  if (typeof body?.amount !== 'number' || !body?.category || !body?.date) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid payload' })
  }

  const auth = new google.auth.JWT({
    email,
    key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })

  const values = [[
    body.amount,
    body.description ?? '',
    body.isExpense ? 'expense' : 'income',
    body.category,
    body.date,
    new Date().toISOString()
  ]]

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Sheet1!A:F',
    valueInputOption: 'USER_ENTERED',
    requestBody: { values },
  })

  return {
    ok: true,
    updatedRange: res.data.updates?.updatedRange,
    updatedRows: res.data.updates?.updatedRows,
  }
})
