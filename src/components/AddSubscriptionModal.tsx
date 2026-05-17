'use client'

import { useState, useTransition, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { MdAdd, MdArrowBack, MdClose } from 'react-icons/md'
import { createSubscription } from '@/app/actions/subscriptions'
import { ServiceIconBadge } from '@/lib/serviceIcons'
import type { SubscriptionPreset, BillingCycle, Category, Currency } from '@/lib/supabase/database.types'

const CATEGORY_LABEL: Record<Category, string> = {
  ott: 'OTT',
  music: '음악',
  productivity: '생산성',
  cloud: '클라우드',
  news: '뉴스',
  fitness: '운동',
  other: '기타',
}

const CYCLE_LABEL: Record<BillingCycle, string> = {
  monthly: '월 결제',
  yearly: '연 결제',
  weekly: '주 결제',
}

const today = new Date().toISOString().slice(0, 10)

type Step = 'preset' | 'form'

export function AddSubscriptionModal({ presets }: { presets: SubscriptionPreset[] }) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('preset')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const [form, setForm] = useState({
    name: '',
    color: '#8B5CF6',
    amount: '',
    currency: 'KRW' as Currency,
    billing_cycle: 'monthly' as BillingCycle,
    billing_start_date: today,
    category: 'other' as Category,
    memo: '',
    preset_id: null as string | null,
  })

  function openModal() {
    setStep('preset')
    setError(null)
    setForm({ name: '', color: '#8B5CF6', amount: '', currency: 'KRW', billing_cycle: 'monthly', billing_start_date: today, category: 'other', memo: '', preset_id: null })
    setOpen(true)
  }

  function selectPreset(p: SubscriptionPreset) {
    setForm({
      name: p.name,
      color: p.color,
      amount: String(p.default_amount),
      currency: p.default_currency as Currency,
      billing_cycle: p.default_billing_cycle as BillingCycle,
      billing_start_date: today,
      category: p.category as Category,
      memo: '',
      preset_id: p.id,
    })
    setStep('form')
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!form.name || !form.amount) return
    setError(null)

    startTransition(async () => {
      const result = await createSubscription({
        name: form.name,
        color: form.color,
        amount: Number(form.amount),
        currency: form.currency,
        billing_cycle: form.billing_cycle,
        billing_start_date: form.billing_start_date,
        category: form.category,
        memo: form.memo || null,
        preset_id: form.preset_id,
      })

      if ('error' in result) {
        setError(result.error)
      } else {
        setOpen(false)
      }
    })
  }

  return (
    <>
      <button
        onClick={openModal}
        className="flex items-center gap-1.5 rounded-full bg-violet-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-violet-700 active:scale-95"
      >
        <MdAdd size={18} />
        구독 추가
      </button>

      {mounted && open && createPortal(
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[92dvh] overflow-y-auto rounded-t-3xl bg-white shadow-2xl dark:bg-neutral-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="h-1 w-10 rounded-full bg-gray-200 dark:bg-neutral-700" />
            </div>

            {step === 'preset' ? (
              <div className="px-5 pb-8">
                <div className="flex items-center justify-between py-3">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white">서비스 선택</h2>
                  <button
                    onClick={() => setOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
                  >
                    <MdClose size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {presets.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => selectPreset(p)}
                      className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 transition-colors hover:bg-gray-50 active:bg-gray-100 dark:hover:bg-neutral-800"
                    >
                      <ServiceIconBadge
                        name={p.name}
                        category={p.category as Category}
                        color={p.color}
                        size="md"
                      />
                      <span className="w-full truncate text-center text-[11px] font-medium text-gray-600 dark:text-neutral-400">{p.name}</span>
                    </button>
                  ))}

                  <button
                    onClick={() => setStep('form')}
                    className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 transition-colors hover:bg-gray-50 active:bg-gray-100 dark:hover:bg-neutral-800"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-neutral-700 dark:text-neutral-400">
                      <MdAdd size={22} />
                    </div>
                    <span className="text-[11px] font-medium text-gray-600 dark:text-neutral-400">직접 입력</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="px-5 pb-10">
                <div className="flex items-center gap-2 py-3">
                  <button
                    type="button"
                    onClick={() => setStep('preset')}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
                  >
                    <MdArrowBack size={20} />
                  </button>
                  <h2 className="flex-1 text-base font-semibold text-gray-900 dark:text-white">구독 정보 입력</h2>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
                  >
                    <MdClose size={20} />
                  </button>
                </div>

                {error && (
                  <div className="mb-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                    {error}
                  </div>
                )}

                <div className="space-y-2.5">
                  {/* 색상 + 이름 */}
                  <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 transition-colors focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus-within:border-violet-500 dark:focus-within:ring-violet-900/30">
                    <input
                      type="color"
                      value={form.color}
                      onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                      className="h-8 w-8 shrink-0 cursor-pointer rounded-xl border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      placeholder="서비스명"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      required
                      className="flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-gray-300 dark:text-white dark:placeholder:text-neutral-600"
                    />
                  </div>

                  {/* 금액 + 통화 */}
                  <div className="flex gap-2">
                    <div className="flex flex-1 items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 transition-colors focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus-within:border-violet-500 dark:focus-within:ring-violet-900/30">
                      <span className="text-sm font-medium text-gray-400 dark:text-neutral-500">
                        {form.currency === 'KRW' ? '₩' : '$'}
                      </span>
                      <input
                        type="number"
                        placeholder="금액"
                        value={form.amount}
                        onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                        required
                        min={0}
                        className="flex-1 bg-transparent text-sm tabular-nums outline-none placeholder:text-gray-300 dark:text-white dark:placeholder:text-neutral-600"
                      />
                    </div>
                    <select
                      value={form.currency}
                      onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as Currency }))}
                      className="rounded-2xl border border-gray-200 bg-white px-3 py-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:border-gray-300 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                    >
                      <option value="KRW">KRW</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>

                  {/* 결제주기 */}
                  <div className="flex gap-2">
                    {(['monthly', 'yearly', 'weekly'] as BillingCycle[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, billing_cycle: c }))}
                        className={`flex-1 rounded-2xl py-2.5 text-sm font-medium transition-all ${
                          form.billing_cycle === c
                            ? 'bg-violet-600 text-white shadow-sm'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-600'
                        }`}
                      >
                        {CYCLE_LABEL[c]}
                      </button>
                    ))}
                  </div>

                  {/* 결제 시작일 */}
                  <div className="rounded-2xl border border-gray-200 bg-white px-4 py-3 dark:border-neutral-700 dark:bg-neutral-800">
                    <label className="mb-1.5 block text-xs font-medium text-gray-400 dark:text-neutral-500">결제 시작일</label>
                    <input
                      type="date"
                      value={form.billing_start_date}
                      onChange={(e) => setForm((f) => ({ ...f, billing_start_date: e.target.value }))}
                      required
                      className="w-full bg-transparent text-sm text-gray-900 outline-none dark:text-white"
                    />
                  </div>

                  {/* 카테고리 */}
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category }))}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                  >
                    {(Object.entries(CATEGORY_LABEL) as [Category, string][]).map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </select>

                  {/* 메모 */}
                  <input
                    type="text"
                    placeholder="메모 (선택)"
                    value={form.memo}
                    onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none placeholder:text-gray-300 transition-colors focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="mt-5 w-full rounded-2xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-violet-700 active:scale-[0.98] disabled:opacity-50"
                >
                  {isPending ? '저장 중...' : '구독 추가'}
                </button>
              </form>
            )}
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
