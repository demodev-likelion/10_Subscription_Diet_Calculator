import { redirect } from 'next/navigation'
import { MdLogout, MdCreditCard, MdCalendarToday, MdShowChart } from 'react-icons/md'
import { createClient } from '@/lib/supabase/server'
import { toMonthlyAmount } from '@/lib/billing'
import { AddSubscriptionModal } from '@/components/AddSubscriptionModal'
import { SubscriptionCard } from '@/components/SubscriptionCard'
import { BottomNav } from '@/components/BottomNav'
import { signOut } from '@/app/actions/auth'
import type { BillingCycle, Subscription } from '@/lib/supabase/database.types'

function formatKRW(n: number) {
  return '₩' + Math.round(n).toLocaleString('ko-KR')
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

function dday(dateStr: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000)
  if (diff === 0) return 'D-day'
  if (diff > 0) return `D-${diff}`
  return `D+${Math.abs(diff)}`
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [subsRes, presetsRes] = await Promise.all([
    supabase.from('subscriptions').select('*').order('next_billing_date', { ascending: true }),
    supabase.from('subscription_presets').select('*').order('name'),
  ])

  const subscriptions: Subscription[] = subsRes.data ?? []
  const presets = presetsRes.data ?? []

  const active = subscriptions.filter((s) => s.is_active)
  const monthly = active.reduce(
    (sum, s) => sum + toMonthlyAmount(s.amount, s.currency, s.billing_cycle as BillingCycle),
    0,
  )
  const yearly = monthly * 12
  const upcoming = subscriptions.filter(s => s.is_active).slice(0, 3)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white/80 backdrop-blur-xl dark:border-neutral-800/80 dark:bg-neutral-900/80">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-[11px] font-bold text-white shadow-sm">
              구
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white">
              구독료 다이어트
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <AddSubscriptionModal presets={presets} />
            <form action={signOut}>
              <button
                type="submit"
                title="로그아웃"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
              >
                <MdLogout size={18} />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-5 space-y-5">

        {/* Hero — 이번 달 예상 지출 */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-violet-700 px-6 py-5 text-white shadow-lg shadow-violet-500/20">
          <div className="relative z-10">
            <p className="text-sm font-medium text-violet-200">이번 달 예상 지출</p>
            <p className="mt-1.5 text-[42px] font-bold leading-none tracking-tight tabular-nums">
              {formatKRW(monthly)}
            </p>
            <div className="mt-3 flex items-center gap-4 border-t border-violet-500/40 pt-3">
              <div className="flex items-center gap-1.5">
                <MdShowChart size={14} className="text-violet-300" />
                <span className="text-xs text-violet-200">연간 {formatKRW(yearly)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MdCreditCard size={14} className="text-violet-300" />
                <span className="text-xs text-violet-200">활성 {active.length}건</span>
              </div>
            </div>
          </div>
          {/* 배경 장식 */}
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/5" />
          <div className="absolute -bottom-8 -right-2 h-24 w-24 rounded-full bg-white/5" />
        </section>

        {/* 통계 카드 */}
        {subscriptions.length > 0 && (
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white px-4 py-3.5 shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
              <p className="text-xs font-medium text-gray-400 dark:text-neutral-500">1건 평균 (월)</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900 dark:text-white">
                {active.length === 0 ? '₩0' : formatKRW(monthly / active.length)}
              </p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3.5 shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
              <p className="text-xs font-medium text-gray-400 dark:text-neutral-500">전체 구독</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900 dark:text-white">
                {subscriptions.length}
                <span className="ml-1 text-sm font-normal text-gray-400 dark:text-neutral-500">건</span>
              </p>
            </div>
          </section>
        )}

        {/* 빈 상태 */}
        {subscriptions.length === 0 && (
          <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-gray-200 py-14 text-center dark:border-neutral-800">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 dark:bg-violet-900/20">
              <MdCreditCard size={28} className="text-violet-400" />
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-700 dark:text-neutral-300">
              구독이 아직 없어요
            </p>
            <p className="mt-1 text-xs text-gray-400 dark:text-neutral-500">
              위의 "구독 추가" 버튼으로 시작하세요
            </p>
          </div>
        )}

        {/* 다음 결제 예정 */}
        {upcoming.length > 0 && (
          <section>
            <div className="mb-2.5 flex items-center gap-2">
              <MdCalendarToday size={14} className="text-gray-400 dark:text-neutral-500" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                다음 결제 예정
              </h2>
            </div>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
              {upcoming.map((sub, i) => (
                <div
                  key={sub.id}
                  className={`flex items-center gap-3 px-4 py-3 ${i < upcoming.length - 1 ? 'border-b border-gray-100 dark:border-neutral-700/60' : ''}`}
                >
                  <div
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: sub.color }}
                  />
                  <span className="flex-1 truncate text-sm font-medium text-gray-900 dark:text-white">
                    {sub.name}
                  </span>
                  <span className="shrink-0 text-xs text-gray-400 dark:text-neutral-500">
                    {formatDate(sub.next_billing_date)}
                  </span>
                  <span className="shrink-0 rounded-lg bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-600 dark:bg-violet-900/30 dark:text-violet-400">
                    {dday(sub.next_billing_date)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 전체 구독 */}
        {subscriptions.length > 0 && (
          <section>
            <div className="mb-2.5 flex items-center gap-2">
              <MdCreditCard size={14} className="text-gray-400 dark:text-neutral-500" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                전체 구독
              </h2>
            </div>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
              {subscriptions.map((sub, i) => (
                <div key={sub.id} className={i < subscriptions.length - 1 ? 'border-b border-gray-100 dark:border-neutral-700/60' : ''}>
                  <SubscriptionCard subscription={sub} />
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="h-16" />
      </main>

      <BottomNav />
    </div>
  )
}
