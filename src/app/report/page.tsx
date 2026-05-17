import { redirect } from 'next/navigation'
import { MdBarChart, MdTrendingUp, MdStar } from 'react-icons/md'
import { createClient } from '@/lib/supabase/server'
import { getSubscriptions } from '@/lib/dal'
import { toMonthlyAmount } from '@/lib/billing'
import { BottomNav } from '@/components/BottomNav'
import { ReportCharts } from '@/components/ReportCharts'
import type { BillingCycle, Category } from '@/lib/supabase/database.types'
import type { TrendPoint, CategorySlice } from '@/components/ReportCharts'

function formatKRW(n: number) {
  return '₩' + Math.round(n).toLocaleString('ko-KR')
}

const CATEGORY_LABELS: Record<Category, string> = {
  ott: 'OTT',
  music: '음악',
  productivity: '생산성',
  cloud: '클라우드',
  news: '뉴스',
  fitness: '운동',
  other: '기타',
}

const CATEGORY_COLORS: Record<Category, string> = {
  ott: '#8b5cf6',
  music: '#ec4899',
  productivity: '#3b82f6',
  cloud: '#06b6d4',
  news: '#f59e0b',
  fitness: '#10b981',
  other: '#6b7280',
}

function lastDayOfMonth(year: number, month: number): string {
  // month: 1-12
  const d = new Date(year, month, 0) // day 0 of next month = last day of this month
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default async function ReportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const subscriptions = await getSubscriptions()
  const active = subscriptions.filter((s) => s.is_active)

  // ── 요약 통계 ────────────────────────────────────────────
  const monthlyTotal = active.reduce(
    (sum, s) => sum + toMonthlyAmount(s.amount, s.currency, s.billing_cycle as BillingCycle),
    0,
  )
  const yearlyTotal = monthlyTotal * 12
  const avgPerSub = active.length > 0 ? monthlyTotal / active.length : 0

  // ── Top 3 ─────────────────────────────────────────────────
  const top3 = [...active]
    .map((s) => ({
      ...s,
      monthly: toMonthlyAmount(s.amount, s.currency, s.billing_cycle as BillingCycle),
    }))
    .sort((a, b) => b.monthly - a.monthly)
    .slice(0, 3)

  // ── 카테고리 분류 ─────────────────────────────────────────
  const catMap = new Map<Category, number>()
  for (const s of active) {
    const cat = s.category as Category
    const amt = toMonthlyAmount(s.amount, s.currency, s.billing_cycle as BillingCycle)
    catMap.set(cat, (catMap.get(cat) ?? 0) + amt)
  }
  const categoryBreakdown: CategorySlice[] = [...catMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([cat, total]) => ({
      category: cat,
      label: CATEGORY_LABELS[cat],
      color: CATEGORY_COLORS[cat],
      total,
      pct: monthlyTotal > 0 ? (total / monthlyTotal) * 100 : 0,
    }))

  // ── 최근 6개월 추이 ──────────────────────────────────────
  const today = new Date()
  const trendData: TrendPoint[] = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1)
    const year = d.getFullYear()
    const month = d.getMonth() + 1
    const lastDay = lastDayOfMonth(year, month)
    const label = `${month}월`

    const total = active.reduce((sum, s) => {
      if (s.billing_start_date > lastDay) return sum
      return sum + toMonthlyAmount(s.amount, s.currency, s.billing_cycle as BillingCycle)
    }, 0)

    return { label, total }
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
      {/* 헤더 */}
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white/80 backdrop-blur-xl dark:border-neutral-800/80 dark:bg-neutral-900/80">
        <div className="mx-auto flex max-w-xl items-center gap-2 px-4 py-3">
          <MdBarChart size={20} className="text-violet-500" />
          <span className="text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white">
            월간 리포트
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-5 space-y-4">

        {/* 빈 상태 */}
        {active.length === 0 && (
          <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-gray-200 py-16 text-center dark:border-neutral-800">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 dark:bg-violet-900/20">
              <MdBarChart size={28} className="text-violet-400" />
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-700 dark:text-neutral-300">
              구독이 아직 없어요
            </p>
            <p className="mt-1 text-xs text-gray-400 dark:text-neutral-500">
              홈에서 구독을 추가하면 리포트가 표시됩니다
            </p>
          </div>
        )}

        {active.length > 0 && (
          <>
            {/* 요약 카드 3종 */}
            <section className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white px-3 py-3.5 shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
                <p className="text-[10px] font-medium text-gray-400 dark:text-neutral-500">이번 달</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-gray-900 dark:text-white leading-tight">
                  {formatKRW(monthlyTotal)}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-3 py-3.5 shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
                <p className="text-[10px] font-medium text-gray-400 dark:text-neutral-500">연간 환산</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-gray-900 dark:text-white leading-tight">
                  {formatKRW(yearlyTotal)}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-3 py-3.5 shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
                <p className="text-[10px] font-medium text-gray-400 dark:text-neutral-500">1건 평균</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-gray-900 dark:text-white leading-tight">
                  {formatKRW(avgPerSub)}
                </p>
              </div>
            </section>

            {/* Top 3 */}
            <section>
              <div className="mb-2.5 flex items-center gap-2">
                <MdStar size={14} className="text-amber-400" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                  가장 비싼 구독 Top 3
                </h2>
              </div>
              <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
                {top3.map((sub, i) => (
                  <div
                    key={sub.id}
                    className={`flex items-center gap-3 px-4 py-3 ${i < top3.length - 1 ? 'border-b border-gray-100 dark:border-neutral-700/60' : ''}`}
                  >
                    <span className="w-4 shrink-0 text-center text-xs font-bold text-gray-300 dark:text-neutral-600">
                      {i + 1}
                    </span>
                    <div
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: sub.color }}
                    />
                    <span className="flex-1 truncate text-sm font-medium text-gray-900 dark:text-white">
                      {sub.name}
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-gray-900 dark:text-white">
                      {formatKRW(sub.monthly)}
                    </span>
                    <span className="shrink-0 text-xs text-gray-400 dark:text-neutral-500">/월</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 라인 차트 + 도넛 차트 (클라이언트 컴포넌트) */}
            <section>
              <div className="mb-2.5 flex items-center gap-2">
                <MdTrendingUp size={14} className="text-gray-400 dark:text-neutral-500" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                  분석
                </h2>
              </div>
              <ReportCharts
                trend={trendData}
                categories={categoryBreakdown}
                monthlyTotal={monthlyTotal}
              />
            </section>
          </>
        )}

        <div className="h-16" />
      </main>

      <BottomNav />
    </div>
  )
}
