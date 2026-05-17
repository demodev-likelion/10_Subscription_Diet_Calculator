import type { BillingCycle } from './supabase/database.types'

/**
 * 시작일과 결제 주기를 기준으로, fromDate 이후의 첫 번째 결제일을 반환합니다.
 * 날짜는 모두 'YYYY-MM-DD' 문자열로 처리합니다.
 */
export function calcNextBillingDate(
  startDate: string,
  cycle: BillingCycle,
  fromDate: string = toDateString(new Date()),
): string {
  const start = parseDate(startDate)
  const from = parseDate(fromDate)

  if (start >= from) return startDate

  let next = new Date(start)

  while (next < from) {
    next = addCycle(next, cycle)
  }

  return toDateString(next)
}

/** 월 환산 금액 계산 (KRW 기준, USD는 고정 환율 1350 적용) */
export function toMonthlyAmount(
  amount: number,
  currency: string,
  cycle: BillingCycle,
): number {
  const krw = currency === 'USD' ? amount * 1350 : amount

  switch (cycle) {
    case 'weekly':
      return Math.round((krw * 52) / 12)
    case 'yearly':
      return Math.round(krw / 12)
    default:
      return krw
  }
}

function addCycle(date: Date, cycle: BillingCycle): Date {
  const d = new Date(date)
  switch (cycle) {
    case 'weekly':
      d.setDate(d.getDate() + 7)
      break
    case 'monthly':
      d.setMonth(d.getMonth() + 1)
      break
    case 'yearly':
      d.setFullYear(d.getFullYear() + 1)
      break
  }
  return d
}

function parseDate(s: string): Date {
  // 타임존 없이 로컬 날짜로 파싱
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function toDateString(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
