import { validateRecentTransactionsRequest } from '../../utils/validate'
import { getRecent } from '../../controllers/recent.controller'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const raw = await readBody<unknown>(event)
  const body = validateRecentTransactionsRequest(raw, {
    defaultLimit: config.recentTransactionsLimit,
  })
  return await getRecent(event, body)
})
