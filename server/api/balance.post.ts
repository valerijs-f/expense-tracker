import { validateBalanceRequest } from '../utils/validate'
import { getBalance } from '../controllers/balance.controller'

export default defineEventHandler(async (event) => {
  const raw = await readBody<unknown>(event)
  const body = validateBalanceRequest(raw)
  return await getBalance(event, body)
})
