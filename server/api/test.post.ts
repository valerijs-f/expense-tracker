import { google } from 'googleapis'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  const email = config.google.serviceAccountEmail
  const key = config.google.privateKey.replace(/\\n/gm, "\n")
  const spreadsheetId = config.google.spreadsheetId

  if (!email || !key || !spreadsheetId) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Missing GOOGLE_* env vars'
    })
  }

  const auth = new google.auth.JWT({
    email,
    key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Sheet1!A:F',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[12.99 , 'description', 'is_expense', 'category', '12-12-2024', new Date() ]],
    },
  })

  return {
    ok: true,
    updatedRange: res.data.updates?.updatedRange,
    updatedRows: res.data.updates?.updatedRows,
  }
})
