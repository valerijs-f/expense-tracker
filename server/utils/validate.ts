import { badRequest } from './errors'
import type { BalanceRequest } from '../types/balance'
import { TRANSACTION_TYPES } from '../types/transaction'
import type { RecentTransactionsRequest, TransactionSubmitRequest } from '../types/transaction'
import { isCalendarMonth } from './months'

export function validateBalanceRequest(body: unknown): BalanceRequest {
  if (!body || typeof body !== 'object') {
    throw badRequest('Invalid payload')
  }

  const data = body as Record<string, unknown>
  const initData = data.initData
  const month = data.month

  if (typeof initData !== 'string') {
    throw badRequest('Missing initData')
  }
  if (typeof month !== 'string' || !month.trim()) {
    throw badRequest('Invalid month')
  }
  if (!isCalendarMonth(month)) {
    throw badRequest('Invalid month')
  }

  return { initData, month }
}

export function validateTransactionSubmit(body: unknown): TransactionSubmitRequest {
  if (!body || typeof body !== 'object') {
    throw badRequest('Invalid payload')
  }

  const data = body as Record<string, unknown>
  const initData = data.initData
  const form = data.form

  if (typeof initData !== 'string') {
    throw badRequest('Missing initData')
  }
  if (!form || typeof form !== 'object') {
    throw badRequest('Missing form')
  }

  const f = form as Record<string, unknown>
  if (!f || typeof f !== 'object') throw badRequest('Missing form')
  if (typeof f.amount !== 'number') throw badRequest('Invalid amount')
  if (typeof f.type !== 'string' || !(TRANSACTION_TYPES as readonly string[]).includes(f.type)) {
    throw badRequest('Invalid type')
  }
  if (!f.category || typeof f.category !== 'string') throw badRequest('Invalid category')
  if (!f.date || typeof f.date !== 'string') throw badRequest('Invalid date')
  if (f.description != null && typeof f.description !== 'string') throw badRequest('Invalid description')

  return body as TransactionSubmitRequest
}

export function validateRecentTransactionsRequest(
  body: unknown,
  opts: { defaultLimit: number },
): RecentTransactionsRequest {
  if (!body || typeof body !== 'object') {
    throw badRequest('Invalid payload')
  }

  const data = body as Record<string, unknown>
  const initData = data.initData
  const month = data.month

  if (typeof initData !== 'string') {
    throw badRequest('Missing initData')
  }
  if (typeof month !== 'string' || !month.trim()) {
    throw badRequest('Invalid month')
  }
  if (!isCalendarMonth(month)) {
    throw badRequest('Invalid month')
  }

  let limit = opts.defaultLimit
  if (data.limit !== undefined) {
    if (typeof data.limit !== 'number' || !Number.isFinite(data.limit)) {
      throw badRequest('Invalid limit')
    }
    limit = Math.min(50, Math.max(1, Math.round(data.limit)))
  }

  const includeAll = data.includeAll === true

  return { initData, month, limit, includeAll }
}
