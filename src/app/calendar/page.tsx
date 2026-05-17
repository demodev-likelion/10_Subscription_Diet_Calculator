import { redirect } from 'next/navigation'
import { MdLogout } from 'react-icons/md'
import { createClient } from '@/lib/supabase/server'
import { CalendarView } from '@/components/CalendarView'
import { BottomNav } from '@/components/BottomNav'
import { AddSubscriptionModal } from '@/components/AddSubscriptionModal'
import { signOut } from '@/app/actions/auth'
import type { Subscription } from '@/lib/supabase/database.types'

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [subsRes, presetsRes] = await Promise.all([
    supabase.from('subscriptions').select('*').order('next_billing_date', { ascending: true }),
    supabase.from('subscription_presets').select('*').order('name'),
  ])

  const subscriptions: Subscription[] = subsRes.data ?? []
  const presets = presetsRes.data ?? []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white/80 backdrop-blur-xl dark:border-neutral-800/80 dark:bg-neutral-900/80">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-[11px] font-bold text-white shadow-sm">
              구
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white">
              결제 캘린더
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
        <CalendarView subscriptions={subscriptions} />
        <div className="h-16" />
      </main>

      <BottomNav />
    </div>
  )
}
