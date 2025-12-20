import { validateTransactionSubmit } from '../utils/validate'
import { submitTransaction } from '../controllers/transactions.controller'

export default defineEventHandler(async (event) => {
  const raw = await readBody<unknown>(event)
  const body = validateTransactionSubmit(raw)
  return await submitTransaction(event, body)
})
