import 'server-only'
import { cache } from 'react'
import { createClient } from './supabase/server'
import type {
  Subscription,
  SubscriptionPreset,
  NotificationSettings,
  SharedList,
} from './supabase/database.types'

// ─── 구독 ────────────────────────────────────────────────

export const getSubscriptions = cache(async (): Promise<Subscription[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .order('next_billing_date', { ascending: true })

  if (error) throw new Error(error.message)
  return data
})

export const getSubscription = cache(
  async (id: string): Promise<Subscription | null> => {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('id', id)
      .single()

    if (error) return null
    return data
  },
)

// ─── 프리셋 ─────────────────────────────────────────────

export const getPresets = cache(async (): Promise<SubscriptionPreset[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('subscription_presets')
    .select('*')
    .order('name')

  if (error) throw new Error(error.message)
  return data
})

// ─── 알림 설정 ──────────────────────────────────────────

export const getNotificationSettings = cache(
  async (): Promise<NotificationSettings | null> => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()

    return data
  },
)

// ─── 공유 목록 ──────────────────────────────────────────

export const getSharedLists = cache(async (): Promise<SharedList[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('shared_lists')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
})
