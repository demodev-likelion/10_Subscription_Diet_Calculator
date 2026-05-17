'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { NotificationMethod } from '@/lib/supabase/database.types'

export type NotificationSettingsInput = {
  is_enabled: boolean
  notify_days_before: number[]
  notification_method: NotificationMethod
  notification_hour: number
}

export async function upsertNotificationSettings(
  input: NotificationSettingsInput,
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: '로그인이 필요합니다.' }

  const { error } = await supabase
    .from('notification_settings')
    .upsert(
      { ...input, user_id: user.id },
      { onConflict: 'user_id' },
    )

  if (error) return { error: error.message }

  revalidatePath('/')
  return {}
}
