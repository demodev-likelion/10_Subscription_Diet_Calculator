import type { Subscription, BillingCycle } from './supabase/database.types'
import { calcNextBillingDate } from './billing'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function getBillingDatesInMonth(
  subscriptions: Subscription[],
  year: number,
  month: number, // 1-indexed
): Map<number, Subscription[]> {
  const result = new Map<number, Subscription[]>()
  const daysInMonth = new Date(year, month, 0).getDate()
  const monthStart = `${year}-${pad(month)}-01`
  const monthEnd = `${year}-${pad(month)}-${pad(daysInMonth)}`

  for (const sub of subscriptions) {
    const nextDate = calcNextBillingDate(
      sub.billing_start_date,
      sub.billing_cycle as BillingCycle,
      monthStart,
    )
    if (nextDate >= monthStart && nextDate <= monthEnd) {
      const day = parseInt(nextDate.slice(8, 10), 10)
      const existing = result.get(day) ?? []
      result.set(day, [...existing, sub])
    }
  }

  return result
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay() // 0=Sun
}
