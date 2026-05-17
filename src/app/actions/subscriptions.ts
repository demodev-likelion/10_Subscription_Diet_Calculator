'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { calcNextBillingDate } from '@/lib/billing'
import type { BillingCycle, Category, Currency } from '@/lib/supabase/database.types'

export type SubscriptionFormData = {
  name: string
  color: string
  amount: number
  currency: Currency
  billing_cycle: BillingCycle
  billing_start_date: string
  category: Category
  icon_url?: string | null
  memo?: string | null
  preset_id?: string | null
}

type ActionResult = { error: string } | { id: string }

export async function createSubscription(
  input: SubscriptionFormData,
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: '로그인이 필요합니다.' }

  const next_billing_date = calcNextBillingDate(
    input.billing_start_date,
    input.billing_cycle,
  )

  const { data, error } = await supabase
    .from('subscriptions')
    .insert({
      ...input,
      user_id: user.id,
      next_billing_date,
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/')
  return { id: data.id }
}

export async function updateSubscription(
  id: string,
  input: Partial<SubscriptionFormData>,
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: '로그인이 필요합니다.' }

  let next_billing_date: string | undefined

  // billing_start_date 또는 billing_cycle이 변경되면 next_billing_date 재계산
  if (input.billing_start_date || input.billing_cycle) {
    const { data: current } = await supabase
      .from('subscriptions')
      .select('billing_start_date, billing_cycle')
      .eq('id', id)
      .single()

    if (current) {
      const startDate = input.billing_start_date ?? current.billing_start_date
      const cycle = (input.billing_cycle ?? current.billing_cycle) as BillingCycle
      next_billing_date = calcNextBillingDate(startDate, cycle)
    }
  }

  const { error } = await supabase
    .from('subscriptions')
    .update({ ...input, ...(next_billing_date ? { next_billing_date } : {}) })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/')
  return {}
}

export async function deleteSubscription(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: '로그인이 필요합니다.' }

  const { error } = await supabase
    .from('subscriptions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/')
  return {}
}

export async function toggleSubscription(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: '로그인이 필요합니다.' }

  const { data: current, error: fetchError } = await supabase
    .from('subscriptions')
    .select('is_active')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (fetchError || !current) return { error: '구독을 찾을 수 없습니다.' }

  const { error } = await supabase
    .from('subscriptions')
    .update({ is_active: !current.is_active })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/')
  return {}
}
