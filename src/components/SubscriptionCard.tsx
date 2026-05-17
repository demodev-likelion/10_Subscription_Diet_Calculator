'use client'

import { useState, useTransition } from 'react'
import { MdPause, MdPlayArrow, MdEdit, MdDelete, MdClose, MdCheck } from 'react-icons/md'
import { deleteSubscription, toggleSubscription } from '@/app/actions/subscriptions'
import { EditSubscriptionModal } from './EditSubscriptionModal'
import { ServiceIconBadge } from '@/lib/serviceIcons'
import type { Subscription, Category } from '@/lib/supabase/database.types'

const CATEGORY_LABEL: Record<Category, string> = {
  ott: 'OTT',
  music: '음악',
  productivity: '생산성',
  cloud: '클라우드',
  news: '뉴스',
  fitness: '운동',
  other: '기타',
}

function formatKRW(n: number) {
  return '₩' + Math.round(n).toLocaleString('ko-KR')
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

type Props = {
  subscription: Subscription
  showDday?: boolean
}

export function SubscriptionCard({ subscription: sub, showDday = false }: Props) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    startTransition(async () => {
      await deleteSubscription(sub.id)
    })
  }

  function handleToggle() {
    startTransition(async () => {
      await toggleSubscription(sub.id)
    })
  }

  if (isConfirmingDelete) {
    return (
      <div className="flex items-center gap-3 px-4 py-3">
        <ServiceIconBadge
          name={sub.name}
          category={sub.category as Category}
          color={sub.color}
          size="sm"
        />
        <p className="flex-1 truncate text-sm text-gray-600 dark:text-neutral-300">
          <span className="font-medium text-gray-900 dark:text-white">{sub.name}</span>을(를) 삭제할까요?
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={() => setIsConfirmingDelete(false)}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
          >
            <MdClose size={16} />
          </button>
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="flex h-8 items-center gap-1.5 rounded-xl bg-red-500 px-3 text-xs font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
          >
            <MdCheck size={14} />
            삭제
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-gray-50/80 dark:hover:bg-neutral-800/60">
        <ServiceIconBadge
          name={sub.name}
          category={sub.category as Category}
          color={sub.is_active ? sub.color : '#9ca3af'}
          size="sm"
        />

        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-medium ${
            sub.is_active
              ? 'text-gray-900 dark:text-white'
              : 'text-gray-400 line-through dark:text-neutral-600'
          }`}>
            {sub.name}
          </p>
          <p className="mt-0.5 text-xs text-gray-400 dark:text-neutral-500">
            {CATEGORY_LABEL[sub.category as Category]}
            <span className="mx-1 opacity-40">·</span>
            {sub.billing_cycle === 'monthly' ? '월 결제' : sub.billing_cycle === 'yearly' ? '연 결제' : '주 결제'}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className={`tabular-nums text-sm font-semibold ${
            sub.is_active ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-neutral-600'
          }`}>
            {formatKRW(sub.amount)}
          </p>
          {showDday && (
            <p className="mt-0.5 text-xs font-medium text-violet-600 dark:text-violet-400">
              {dday(sub.next_billing_date)}
            </p>
          )}
          {!sub.is_active && !showDday && (
            <span className="mt-0.5 inline-block rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-400 dark:bg-neutral-700 dark:text-neutral-500">
              일시중단
            </span>
          )}
        </div>

        {/* 액션 버튼 — hover 시 표시 */}
        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={handleToggle}
            disabled={isPending}
            title={sub.is_active ? '일시 중단' : '재개'}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:opacity-40 dark:text-neutral-600 dark:hover:bg-neutral-700 dark:hover:text-neutral-300"
          >
            {sub.is_active ? <MdPause size={16} /> : <MdPlayArrow size={16} />}
          </button>
          <button
            onClick={() => setIsEditOpen(true)}
            title="수정"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-neutral-600 dark:hover:bg-neutral-700 dark:hover:text-neutral-300"
          >
            <MdEdit size={16} />
          </button>
          <button
            onClick={() => setIsConfirmingDelete(true)}
            title="삭제"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:text-neutral-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
          >
            <MdDelete size={16} />
          </button>
        </div>
      </div>

      <EditSubscriptionModal
        subscription={sub}
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
    </>
  )
}
